import type { Register, SessionMeasureInput, Timer } from 'claude-code'

import type { BandMode, GaugeStyle, Prefs, TextSize } from '../types'
import { fillPrompt, nextTheme, setTextSize, setTheme, useProfile } from './actions'
import { drawBand } from './band'
import { drawBeside } from './beside'
import { limitName, plain, snapshot } from './format'
import { hasModule } from './layout'
import { applyTheme } from './look'
import {
  allProfiles,
  changePrefs,
  DEFAULT_PREFS,
  deleteProfile,
  loadPrefs,
  loadProfiles,
  loadStartup,
  setStartupProfile,
  syncFromStore,
  saveProfile,
  MAX_FAVORITES,
  readPanel,
  readPrefs,
  readUsage,
  setGit,
  setNow,
  setPanel,
  setPrefs,
  setUsage,
  type $,
} from './state'
import { NEON_SCENE, ORDER, THEMES } from './themes'

/** Background work that fails (the session closing, a reload) has nothing to tell anyone. */
const quiet = () => undefined

// ---------- git ----------

/** Known once git has answered: false outside a repository, so the timer stops asking. */
let isRepo: boolean | undefined

/** Reads the branch and what is left to commit; `isTick` is the timer's call, which skips idle cases. */
async function refreshGit($: $, isTick = false) {
  const prefs = await readPrefs($)

  if (!hasModule(prefs.layout, 'git') || prefs.band === 'masque' || (isTick && isRepo === false)) {
    return
  }

  try {
    const head = await $.process.run(['git', 'rev-parse', '--abbrev-ref', 'HEAD'], { timeoutMs: 5000 })
    isRepo = head.exitCode === 0

    if (!isRepo) {
      await setGit($, null)

      return
    }
    const [status, ahead] = await Promise.all([
      $.process.run(['git', 'status', '--porcelain'], { timeoutMs: 5000 }),
      $.process.run(['git', 'rev-list', '--count', '@{u}..HEAD'], { timeoutMs: 5000 }),
    ])
    const changed = status.stdout.split('\n').filter(line => line.trim() !== '').length
    const snap = {
      branch: head.stdout.trim() || '?',
      changed,
      ahead: ahead.exitCode === 0 ? Number(ahead.stdout.trim()) || 0 : 0,
    }
    await setGit($, snap)
  } catch {
    await setGit($, null)
  }
}

/** Reads every figure again after a reply, in case a measurement left one out. */
/**
 * Reads the figures with a summary breakdown of the context: estimated on this
 * computer, no request sent. It is what tells the compaction window the app's
 * own meter counts against.
 */
async function readFigures($: $) {
  const known = (await readUsage($))?.compactWindow ?? null

  try {
    return snapshot(await $.session.usage({ breakdown: 'summary' }), known)
  } catch {
    return snapshot(await $.session.usage(), known)
  }
}

async function refreshUsage($: $) {
  await setUsage($, await readFigures($))
}

/** Every 30 s: the clock the band reads, and the settings another open session changed. */
async function tick($: $) {
  await setNow($, Date.now())
  // Profiles and the start profile saved in another open session show up here too.
  await loadProfiles($)
  await loadStartup($)
  const synced = await syncFromStore($)

  if (synced?.isLookChanged === true) {
    await applyTheme($, synced.prefs)
  }
}

// ---------- alerts ----------

let isContextWarned = false
const warnedLimits = new Set<string>()
let cacheTimer: Timer | undefined

async function checkAlerts($: $, e: SessionMeasureInput, ctx: number | null) {
  const { alerts } = await readPrefs($)

  if (ctx !== null) {
    if (alerts.contexte && ctx >= 80 && !isContextWarned) {
      isContextWarned = true
      $.ui.toast(`Contexte rempli à ${ctx} %. Le bouton Compacter de la bande libère de la place.`, { timeoutMs: 9000 })
    }

    if (ctx < 60) {
      isContextWarned = false
    }
  }

  for (const limit of e.rateLimits) {
    if (alerts.limites && limit.percentUsed >= 90 && !warnedLimits.has(limit.kind)) {
      warnedLimits.add(limit.kind)
      $.ui.toast(`${limitName(limit.kind)} utilisée à ${Math.round(limit.percentUsed)} %.`, { timeoutMs: 9000 })
    }

    if (limit.percentUsed < 50) {
      warnedLimits.delete(limit.kind)
    }
  }

  if (e.changed.includes('promptCache')) {
    cacheTimer?.cancel()
    cacheTimer = undefined
    const expiresAt = e.promptCache?.expiresAt

    if (alerts.cache && e.promptCache?.isWarm === true && expiresAt !== undefined) {
      const left = expiresAt - (await $.clock.now())

      if (left > 60_000) {
        cacheTimer = $.clock.after(left - 60_000, () => {
          $.ui.toast('Le cache expire dans 1 minute : un message maintenant coûte moins cher.', { timeoutMs: 8000 })
        })
      }
    }
  }
}

// ---------- the /quinquet command ----------

async function helpText($: $): Promise<string> {
  const prefs = await readPrefs($)
  const themes = ORDER.map(id => `${id === prefs.theme ? '>' : ' '} ${id.padEnd(8)} ${THEMES[id].blurb}`)

  return [
    'Les réglages sont ouverts dans la bande, sous la conversation : tout se fait en cliquant.',
    '',
    'Thèmes :',
    ...themes,
    `${prefs.theme === 'aucun' ? '>' : ' '} aucun    le thème d'origine de l'app`,
    '',
    'Commandes, pour qui préfère taper :',
    '  /quinquet <thème>                    ex. /quinquet glacier',
    '  /quinquet suivant | aucun',
    '  /quinquet taille petit|normal|grand',
    '  /quinquet jauge natif|blocs|fin|points|carres',
    '  /quinquet on | masquer                 affiche ou masque la bande',
    '  /quinquet bande complet|compact|masque',
    '  /quinquet favori <texte>             ajoute un prompt favori',
    '  /quinquet profil <nom>               charge un de tes profils',
    '  /quinquet profil sauver <nom>        enregistre tes réglages pour toutes tes sessions',
    '  /quinquet profil defaut <nom>        chaque session démarre avec ce profil',
    '  /quinquet reset                      tout remettre par défaut',
  ].join('\n')
}

async function runCommand($: $, args: string): Promise<string> {
  const words = plain(args).split(/\s+/).filter(Boolean)
  const [first, second] = words

  if (first === undefined || first === 'reglages' || first === 'aide' || first === 'help') {
    await setPanel($, 'reglages')
    await loadProfiles($)
    await loadStartup($)

    return helpText($)
  }

  if (first === 'suivant' || first === 'next') {
    return nextTheme($, (await readPrefs($)).theme)
  }

  if (first === 'on' || first === 'afficher' || first === 'montrer') {
    await changePrefs($, p => ({ ...p, band: 'complet' }))

    return 'Bande affichée.'
  }

  if (first === 'masquer' || first === 'cacher') {
    await changePrefs($, p => ({ ...p, band: 'masque' }))

    return 'Bande masquée. Le petit bouton « Quinquet › afficher » la remet, ou /quinquet on.'
  }

  if (first === 'aucun' || first === 'off' || first === 'defaut') {
    return setTheme($, 'aucun')
  }

  if ((ORDER as readonly string[]).includes(first)) {
    return setTheme($, first as Prefs['theme'])
  }

  if (first === 'taille' && (second === 'petit' || second === 'normal' || second === 'grand')) {
    return setTextSize($, second as TextSize)
  }

  if (first === 'jauge' && second !== undefined && ['natif', 'blocs', 'fin', 'points', 'carres'].includes(second)) {
    await changePrefs($, p => ({ ...p, gauge: second as GaugeStyle }))

    return `Jauge : ${second}.`
  }

  if (first === 'bande' || first === 'stats') {
    const mode: BandMode | undefined =
      second === 'on' ? 'complet' : second === 'off' ? 'masque' : (['complet', 'compact', 'masque'] as const).find(m => m === second)

    if (mode !== undefined) {
      await changePrefs($, p => ({ ...p, band: mode }))

      return mode === 'masque' ? 'Bande masquée. Le petit bouton « Quinquet › afficher » la remet, ou /quinquet on.' : `Bande : ${mode}.`
    }

    return 'Usage : /quinquet bande complet|compact|masque'
  }

  if (first === 'favori') {
    // Keep the person's own spelling: take the text after the first word as typed.
    const text = args.trim().replace(/^\S+\s*/, '')

    if (text === '') {
      return 'Usage : /quinquet favori <le prompt à garder>'
    }
    const prefs = await changePrefs($, p => ({ ...p, favorites: [...p.favorites, text].slice(0, MAX_FAVORITES) }))

    return `Favori ajouté (${prefs.favorites.length}/${MAX_FAVORITES}).`
  }

  if (first === 'profils' || (first === 'profil' && second === undefined)) {
    const names = (await allProfiles($)).map(p => p.name)

    if (names.length === 0) {
      return 'Aucun profil enregistré. /quinquet profil sauver <nom> enregistre tes réglages actuels.'
    }

    return [
      `Profils : ${names.join(', ')}`,
      '',
      '/quinquet profil <nom>                 charge un profil',
      '/quinquet profil sauver <nom>          enregistre tes réglages actuels',
      '/quinquet profil supprimer <nom>       supprime un de tes profils',
      '/quinquet profil defaut <nom>          toutes les sessions démarrent avec ce profil',
      '/quinquet profil defaut aucun          elles reprennent tes derniers réglages',
    ].join('\n')
  }

  if (first === 'profil') {
    // Names keep the person's spelling: take them from the text as typed.
    const rest = args.trim().replace(/^\S+\s*/, '')

    if (second === 'sauver' || second === 'enregistrer' || second === 'save') {
      return saveProfile($, rest.replace(/^\S+\s*/, ''))
    }

    if (second === 'defaut' || second === 'demarrage') {
      const name = rest.replace(/^\S+\s*/, '').trim()

      if (name === '' || plain(name) === 'aucun') {
        await setStartupProfile($, null)

        return 'Les sessions démarrent avec tes derniers réglages.'
      }
      const profile = (await allProfiles($)).find(p => p.name.toLowerCase() === name.toLowerCase())

      if (profile === undefined) {
        return `Aucun profil ne s'appelle « ${name} ».`
      }
      await setStartupProfile($, profile.name)

      return `Toutes tes sessions démarreront avec le profil « ${profile.name} ».`
    }

    if (second === 'supprimer' || second === 'effacer') {
      return deleteProfile($, rest.replace(/^\S+\s*/, ''))
    }

    return useProfile($, rest)
  }

  if (first === 'reset') {
    const prefs = await changePrefs($, () => DEFAULT_PREFS)
    await applyTheme($, prefs)

    return 'Tout est revenu aux réglages par défaut.'
  }

  return `Je ne connais pas « ${args.trim()} ».\n\n${await helpText($)}`
}

// ---------- hooks ----------

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    const saved = await loadPrefs($)
    const profiles = await loadProfiles($)
    const startup = await loadStartup($)
    const chosen = startup === null ? undefined : profiles.find(p => p.name.toLowerCase() === startup.toLowerCase())
    let prefs = saved
    await setPrefs($, saved)

    // A profile picked for every start wins over the last settings used.
    if (chosen !== undefined) {
      prefs = await changePrefs($, p => ({ ...chosen.prefs, favorites: p.favorites }))
    }
    await $.command.register({
      name: 'quinquet',
      description: 'Thèmes, raccourcis et réglages de la bande : /quinquet pour tout ouvrir',
    })

    if (prefs.theme !== 'aucun') {
      await applyTheme($, prefs)
    }

    try {
      await setUsage($, null)
      await setUsage($, await readFigures($))
    } catch (error) {
      $.ui.log(`quinquet: ${String(error)}`)
    }

    // A clock for the "in 2 h 10" and session times, and a light git refresh.
    await setNow($, Date.now())
    $.clock.every(30_000, () => void tick($).catch(quiet))
    void refreshGit($).catch(quiet)
    $.clock.every(20_000, () => void refreshGit($, true).catch(quiet))

    return started
  })

  on('session.measure', async ($, e: SessionMeasureInput, next) => {
    const before = await readUsage($)
    const startedAt = before?.startedAt ?? undefined
    const figures = snapshot({ ...e, ...(startedAt === undefined ? {} : { startedAt }) }, before?.compactWindow ?? null)
    await setUsage($, figures)
    await checkAlerts($, e, figures.ctxPercent)

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    void refreshGit($).catch(quiet)
    void refreshUsage($).catch(quiet)

    return done
  })

  on('command.run', { command: 'quinquet' }, async ($, e) => ({ text: await runCommand($, e.args) }))

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'quinquet-neon') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={NEON_SCENE} alt="Un horizon néon violet, une grille qui avance lentement" />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }
    const prefs = await readPrefs($)
    const panel = await readPanel($)

    if (prefs.band === 'masque' && panel !== 'reglages') {
      // Hidden, but never out of reach: one quiet button brings the band back.
      const { Box, Button } = $.ui.resolve(e)

      return (
        <Box flexDirection="row" justifyContent="flex-end">
          <Button
            key="show-band"
            label="Quinquet › afficher"
            plain
            dimColor
            onPress={() => changePrefs($, p => ({ ...p, band: 'complet' }))}
          />
        </Box>
      )
    }

    return drawBand($, e)
  }).catch(($, e, next) => next(e))

  // Quinquet in its own small frame, right of the band and outside it.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const prefs = await readPrefs($)

    if (prefs.mascotte !== 'cote' || prefs.band === 'masque') {
      return next(e)
    }

    return drawBeside($, e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    const selected = e.props.selection?.text?.trim()
    const code = e.props.code

    if ((selected === undefined || selected === '') && code === undefined) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const quoted = (text: string) => text.replace(/^/gm, '> ')

    return (
      <Box flexDirection="column">
        {code !== undefined && (
          <Button key="ctx-code" onPress={() => fillPrompt($, `Explique-moi ce code pas à pas :\n\n\`\`\`\n${code.text}\n\`\`\``)}>
            Expliquer ce code <Text dimColor>Quinquet</Text>
          </Button>
        )}
        {selected !== undefined && selected !== '' && (
          <Button key="ctx-explain" onPress={() => fillPrompt($, `${quoted(selected)}\n\nExplique-moi ce passage simplement.`)}>
            Expliquer la sélection <Text dimColor>Quinquet</Text>
          </Button>
        )}
        {selected !== undefined && selected !== '' && (
          <Button key="ctx-translate" onPress={() => fillPrompt($, `${quoted(selected)}\n\nTraduis ce passage en français.`)}>
            Traduire en français <Text dimColor>Quinquet</Text>
          </Button>
        )}
        {selected !== undefined && selected !== '' && (
          <Button key="ctx-quote" onPress={() => fillPrompt($, `${quoted(selected)}\n`)}>
            Citer dans ma question <Text dimColor>Quinquet</Text>
          </Button>
        )}
      </Box>
    )
  })
}
