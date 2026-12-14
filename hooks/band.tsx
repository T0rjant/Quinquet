import type { RenderChildren, ResolveInput } from 'claude-code'

import type { Alerts, Blocks, GaugeStyle, Prefs, ShortcutId, StatParts, TextSize, ThemeChoice } from '../types'
import { closePanel, compact, copyLastAnswer, fillPrompt, nextTheme, setTextSize, setTheme, useProfile } from './actions'
import { bar, clockTime, GAUGE_LABELS, kilo, levelWord, limitName, limitRank, money, short, span, tone, until } from './format'
import {
  changePrefs,
  DEFAULT_PREFS,
  defaultProfileName,
  deleteProfile,
  matches,
  MAX_FAVORITES,
  MAX_PROFILES,
  readProfiles,
  readStartup,
  saveProfile,
  setStartupProfile,
  readGit,
  readNow,
  readPanel,
  readPrefs,
  readUsage,
  SHORTCUT_ORDER,
  SHORTCUTS,
  togglePanel,
  type $,
} from './state'
import { ORDER, THEMES } from './themes'
import { applyTheme } from './look'
import { mascotState, mascotSvg } from './mascot'

/** The context fill at which the Compact button shows. */
export const COMPACT_AT = 70

const themeLabel = (choice: ThemeChoice) => (choice === 'aucun' ? "Celui de l'app" : THEMES[choice].label)

const BLOCK_LABELS: Record<keyof Blocks, string> = { mascotte: 'Mascotte', stats: 'Chiffres', raccourcis: 'Raccourcis', git: 'Git', favoris: 'Favoris' }
const STAT_LABELS: Record<keyof StatParts, string> = { contexte: 'Contexte', limites: 'Limites 5 h et hebdo', cout: 'Coût', cache: 'Cache', duree: 'Durée' }
const ALERT_LABELS: Record<keyof Alerts, string> = { contexte: 'Contexte presque plein', limites: 'Limite bientôt atteinte', cache: 'Cache qui expire' }
/** What each alert says when it fires, shown as an example from the settings. */
export const ALERT_EXAMPLES: Record<keyof Alerts, string> = {
  contexte: 'Contexte rempli à 80 %. Le bouton Compacter de la bande libère de la place.',
  limites: 'Limite 5 h utilisée à 90 %.',
  cache: 'Le cache expire dans 1 minute : un message maintenant coûte moins cher.',
}
const SIZE_LABELS: Record<TextSize, string> = { petit: 'Petit', normal: 'Normal', grand: 'Grand' }

/** Everything the band draws, from what the state holds now. */
export async function drawBand($: $, e: ResolveInput<'AbovePrompt'>) {
  const ui = $.ui.resolve(e)
  const surface = e.surface
  const prefs = await readPrefs($)
  const u = await readUsage($)
  const git = await readGit($)
  const panel = await readPanel($)
  const tick = await readNow($)
  const ownProfiles = await readProfiles($)
  const startup = await readStartup($)
  const now = tick > 0 ? tick : await $.clock.now()
  const { Box, Button, Input, Link, Progress, Text } = ui
  const Svg = 'Svg' in ui ? ui.Svg : undefined
  const isGraphic = surface !== 'terminal'
  const ctx = u?.ctxPercent ?? null

  // ---------- small parts ----------

  /** A pill: a short title over one value, with its detail shown on hover. */
  const pill = (id: string, title: string, value: RenderChildren) => (
    <Box
      key={`pill-${id}`}
      flexDirection="column"
      paddingX="sm"
      {...(isGraphic ? { borderStyle: 'round', borderDimColor: true } : {})}
      hover={{ scope: `quinquet-${id}`, borderDimColor: false }}
    >
      <Text size="caption" dimColor>
        {title.toUpperCase()}
      </Text>
      {value}
    </Box>
  )

  /** The detail of a pill, hidden until the pointer is on that pill. */
  const detail = (id: string, text: string) => (
    <Box
      key={`detail-${id}`}
      display="none"
      position="absolute"
      top={0}
      left={0}
      right={0}
      hover={{ scope: `quinquet-${id}`, display: 'flex' }}
    >
      <Text dimColor wrap="wrap" size="caption">
        {text}
      </Text>
    </Box>
  )

  const gauge = (percent: number, style: GaugeStyle, label: string) => {
    if (style === 'natif') {
      return (
        <Box minWidth={18}>
          <Progress label={label} value={percent} max={100} valueText={`${percent} %`} color={tone(percent)} />
        </Box>
      )
    }
    const { full, empty } = bar(style, percent)

    return (
      <Text>
        <Text color={tone(percent)}>{full}</Text>
        <Text dimColor>{empty}</Text>
      </Text>
    )
  }

  /** An option among several: the chosen one stands out and says so. */
  const option = (key: string, label: string, isOn: boolean, onPress: () => Promise<unknown>) => (
    <Button key={key} label={isOn ? `✓ ${label}` : label} variant={isOn ? 'primary' : 'secondary'} dimColor={!isOn} onPress={onPress} />
  )

  const section = (title: string, children: RenderChildren) => (
    <Box key={`section-${title}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="md" rowGap="sm">
      <Box minWidth={16}>
        <Text bold>{title}</Text>
      </Box>
      {children}
    </Box>
  )

  const toggle = <K extends 'blocks' | 'stats' | 'alerts'>(group: K, name: keyof Prefs[K] & string) => async () => {
    await changePrefs($, p => ({ ...p, [group]: { ...p[group], [name]: !(p[group] as Record<string, boolean>)[name] } }))
  }

  // ---------- the band itself ----------

  const toolbar = (
    <Box key="toolbar" flexDirection="row" gap="md" alignItems="center">
      <Button key="tb-theme" label={`Thème : ${themeLabel(prefs.theme)} ›`} hotkey="t" plain dimColor onPress={() => nextTheme($, prefs.theme)} />
      <Button
        key="tb-settings"
        label={panel === 'reglages' ? 'Fermer les réglages' : 'Réglages'}
        hotkey="r"
        plain
        dimColor={panel !== 'reglages'}
        onPress={() => togglePanel($)}
      />
      <Button
        key="tb-mode"
        label={prefs.band === 'complet' ? 'Réduire' : 'Agrandir'}
        plain
        dimColor
        onPress={() => changePrefs($, p => ({ ...p, band: p.band === 'complet' ? 'compact' : 'complet' }))}
      />
    </Box>
  )

  if (prefs.band === 'compact' && panel !== 'reglages') {
    const bits = [
      ...(prefs.stats.limites
        ? [...(u?.limits ?? [])]
            .sort((x, y) => limitRank(x.kind) - limitRank(y.kind))
            .map(l => {
              const at = clockTime(l.resetsAt, now)

              return `${limitName(l.kind)} ${Math.round(l.percentUsed)} %${at !== null ? ` (réinit. ${at})` : ''}`
            })
        : []),
      prefs.stats.contexte && ctx !== null ? `Contexte ${ctx} %` : null,
      prefs.stats.cout && u?.usd != null ? money(u.usd) : null,
      git !== null && prefs.blocks.git ? `${git.branch}${git.changed > 0 ? ` · ${git.changed} modifiés` : ''}` : null,
    ].filter((bit): bit is string => typeof bit === 'string')

    return (
      <Box flexDirection="row" alignItems="center" justifyContent="space-between" gap="sm">
        <Text dimColor wrap="truncate-end">
          {bits.length > 0 ? bits.join('   ·   ') : 'Quinquet · en attente des premiers chiffres'}
        </Text>
        {toolbar}
      </Box>
    )
  }

  const rows: RenderChildren[] = []

  // Stats: the big gauges get their own row, the small figures go up beside Quinquet.
  let topSmall: RenderChildren[] = []
  let topDetails: RenderChildren[] = []

  if (prefs.blocks.stats) {
    // Big gauges on top (limits, context), small figures under them.
    const big: RenderChildren[] = []
    const small: RenderChildren[] = []
    const details: RenderChildren[] = []

    // The plan's limits come first: they are what stops the work.
    if (prefs.stats.limites && (u?.limits ?? []).length === 0) {
      big.push(pill('lim', 'Limites', <Text dimColor>pas encore de chiffre</Text>))
      details.push(
        detail(
          'lim',
          "Ta limite de 5 heures et ta limite hebdomadaire arrivent avec une réponse de Claude. Sans abonnement, il n'y en a pas.",
        ),
      )
    }

    if (prefs.stats.limites) {
      const limits = [...(u?.limits ?? [])].sort((x, y) => limitRank(x.kind) - limitRank(y.kind))

      for (const l of limits) {
        const id = `lim-${l.kind}`
        const name = limitName(l.kind)
        const used = Math.round(l.percentUsed)
        const left = until(l.resetsAt, now)
        const at = clockTime(l.resetsAt, now)
        big.push(
          pill(
            id,
            name,
            <Box flexDirection="row" gap="sm" alignItems="center">
              {gauge(used, prefs.gauge, `${name} utilisée`)}
              <Text bold color={tone(used)}>{`${used} %`}</Text>
              {at !== null && <Text dimColor>{`réinit. ${at}`}</Text>}
            </Box>,
          ),
        )
        details.push(
          detail(
            id,
            `${l.kind === 'five_hour' ? 'Part de ton forfait utilisée sur les 5 dernières heures.' : l.kind === 'seven_day' ? 'Part de ton forfait utilisée cette semaine, tous modèles.' : "Part de ta limite déjà utilisée."}${at !== null ? ` Réinitialisation ${at.includes('.') ? 'le ' : 'à '}${at}${left !== null ? ` (dans ${left})` : ''}.` : ''}`,
          ),
        )
      }
    }

    if (prefs.stats.contexte) {
      big.push(
        pill(
          'ctx',
          'Contexte',
          ctx === null ? (
            <Text dimColor>en attente</Text>
          ) : (
            <Box flexDirection="row" gap="sm" alignItems="center">
              {gauge(ctx, prefs.gauge, 'Contexte utilisé')}
              <Text bold color={tone(ctx)}>{`${ctx} %`}</Text>
              <Text dimColor>{levelWord(ctx)}</Text>
            </Box>
          ),
        ),
      )
      details.push(
        detail(
          'ctx',
          ctx === null || u === null
            ? "La mémoire de la conversation. Le chiffre arrive avec la prochaine réponse."
            : `Mémoire de la conversation : ${u.ctxTokens === null ? `${ctx} %` : `${kilo(u.ctxTokens)} sur ${kilo(u.ctxWindow)}`} utilisés. Dès ${COMPACT_AT} %, un bouton Compacter apparaît pour faire de la place.`,
        ),
      )
    }

    if (prefs.stats.cout) {
      small.push(pill('cost', 'Coût', u?.usd != null ? <Text bold>{money(u.usd)}</Text> : <Text dimColor>en attente</Text>))
      details.push(
        detail(
          'cost',
          "Estimation calculée sur ton ordinateur avec les prix publics, pas ta facture. Avec un abonnement, ce qui est compris dans le forfait n'est pas facturé en plus.",
        ),
      )
    }

    if (prefs.stats.cache) {
      const warm = u?.cacheWarm ?? null
      const left = u?.cacheExpiresAt == null ? null : span(u.cacheExpiresAt - now)
      small.push(
        pill(
          'cache',
          'Cache',
          warm === null ? (
            <Text dimColor>en attente</Text>
          ) : (
            <Text bold color={warm && left !== null ? 'success' : 'subtle'}>
              {warm && left !== null ? `actif · ${left}` : 'expiré'}
            </Text>
          ),
        ),
      )
      details.push(detail('cache', 'Le cache rend la réponse suivante plus rapide et moins chère. Il expire après quelques minutes sans message.'))
    }

    if (prefs.stats.duree) {
      const elapsed = u?.startedAt == null ? 'en attente' : (span(now - u.startedAt) ?? '1 min')
      small.push(pill('time', 'Session', <Text bold>{elapsed}</Text>))
      details.push(detail('time', 'Temps écoulé depuis le début de cette session.'))
    }

    if (big.length > 0) {
      rows.push(
        <Box key="stats-big" flexDirection="row" flexWrap="wrap" gap="md">
          {big}
        </Box>,
      )
    }

    topSmall = small
    topDetails = details
  }

  // The top row: Quinquet and its line, then cost, cache and session beside it,
  // and the explanation of whatever the pointer is on at the right.
  const mascot = prefs.blocks.mascotte ? mascotState(u, now) : null

  if (mascot !== null || topSmall.length > 0) {
    rows.unshift(
      <Box key="top" flexDirection="row" flexWrap={isGraphic ? 'nowrap' : 'wrap'} alignItems="center" gap="md">
        {mascot !== null && (
          <Box key="mascot" flexDirection="row" alignItems="center" gap="sm" flexShrink={1}>
            {Svg !== undefined && isGraphic && (
              <Svg source={mascotSvg(mascot.mood)} alt={`Quinquet, la mascotte : ${mascot.line}`} width={44} height={50} />
            )}
            <Box {...(isGraphic ? { borderStyle: 'round', borderDimColor: true } : {})} paddingX="sm" flexShrink={1}>
              <Text dimColor wrap="wrap">
                {isGraphic ? mascot.line : `Quinquet · ${mascot.line}`}
              </Text>
            </Box>
          </Box>
        )}
        {topSmall.length > 0 && (
          <Box flexDirection="row" gap="md">
            {topSmall}
          </Box>
        )}
        {isGraphic && (
          <Box flexGrow={1} width={0} position="relative" minHeight={3}>
            {topDetails}
          </Box>
        )}
      </Box>,
    )
  }

  // Shortcuts, favourites and the buttons that show when they help
  const buttons: RenderChildren[] = []
  let hotkey = 1
  const nextHotkey = () => (hotkey <= 9 ? String(hotkey++) : undefined)

  if (ctx !== null && ctx >= COMPACT_AT) {
    buttons.push(<Button key="act-compact" label="Compacter" variant="primary" hotkey="c" onPress={() => compact($)} />)
  }

  if (prefs.blocks.raccourcis) {
    for (const id of prefs.shortcuts) {
      const key = nextHotkey()
      buttons.push(
        <Button key={`sc-${id}`} label={SHORTCUTS[id].label} {...(key === undefined ? {} : { hotkey: key })} onPress={() => fillPrompt($, SHORTCUTS[id].text)} />,
      )
    }
    buttons.push(<Button key="act-copy" label="Copier la réponse" hotkey="y" onPress={press => copyLastAnswer($, press.surface)} />)
  }

  if (prefs.blocks.favoris) {
    prefs.favorites.forEach((text, index) => {
      const key = nextHotkey()
      buttons.push(
        <Button key={`fav-${index}`} label={`★ ${short(text)}`} {...(key === undefined ? {} : { hotkey: key })} onPress={() => fillPrompt($, text)} />,
      )
    })
  }

  // Shortcuts on the left, Theme, Settings and Reduce at the right of the same row.
  rows.push(
    <Box key="shortcuts" flexDirection="row" alignItems="flex-start" justifyContent="space-between" gap="md">
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm" rowGap="sm" flexShrink={1}>
        {buttons}
      </Box>
      {toolbar}
    </Box>,
  )

  if (prefs.blocks.git && git !== null) {
    rows.push(
      <Box key="git" flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
        <Text size="caption" dimColor>
          GIT
        </Text>
        <Text bold>{git.branch}</Text>
        <Text dimColor>
          {git.changed === 0 ? 'rien à valider' : `${git.changed} fichier${git.changed > 1 ? 's' : ''} modifié${git.changed > 1 ? 's' : ''}`}
          {git.ahead > 0 ? ` · ${git.ahead} commit${git.ahead > 1 ? 's' : ''} à pousser` : ''}
        </Text>
        {git.changed > 0 && (
          <Button key="git-commit" label="Faire un commit" plain dimColor onPress={() => fillPrompt($, 'Fais un commit de mes changements avec un message clair.')} />
        )}
        {git.ahead > 0 && (
          <Button key="git-push" label="Pousser" plain dimColor onPress={() => fillPrompt($, 'Pousse mes commits sur le dépôt distant.')} />
        )}
      </Box>,
    )
  }

  // Settings
  if (panel === 'reglages') {
    rows.push(
      <Box key="settings" flexDirection="column" gap="sm" paddingY="sm" {...(isGraphic ? { borderStyle: 'round', borderDimColor: true, paddingX: 'sm' } : {})}>
        <Box flexDirection="row" justifyContent="space-between" alignItems="center">
          <Box flexDirection="row" alignItems="center" gap="sm">
            <Text bold>Réglages de Quinquet</Text>
            <Text dimColor>
              · réalisé par <Link href="https://github.com/T0rjant" label="T0rjant" />
            </Text>
          </Box>
          <Box flexDirection="row" gap="sm">
            <Button
              key="set-reset"
              label="Tout remettre par défaut"
              plain
              dimColor
              onPress={async () => {
                const prefs = await changePrefs($, () => DEFAULT_PREFS)
                await applyTheme($, prefs)
              }}
            />
            <Button key="set-close" label="Fermer" onPress={() => closePanel($)} />
          </Box>
        </Box>
        <Box
          key="profiles"
          flexDirection="column"
          gap="sm"
          {...(isGraphic ? { borderStyle: 'round', borderColor: 'claude', paddingX: 'sm', paddingY: 'xs' } : {})}
        >
          <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm">
            <Text bold>Mes profils</Text>
            <Text dimColor>tes configurations sur mesure, retrouvées dans toutes tes sessions</Text>
          </Box>
          {ownProfiles.length < MAX_PROFILES ? (
            <Box flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
              <Input
                key="set-prof-save"
                label="Nouveau profil :"
                placeholder={`${defaultProfileName(ownProfiles)} (ou écris un nom)`}
                submitLabel="Enregistrer"
                onSubmit={async value => {
                  $.ui.toast(await saveProfile($, value))
                }}
              />
            </Box>
          ) : (
            <Text dimColor>{`${MAX_PROFILES} profils au maximum : supprimes-en un pour en ajouter.`}</Text>
          )}
          {ownProfiles.length > 0 && (
            <Text dimColor>
              {startup === null
                ? 'Au démarrage : tes derniers réglages. Clique sur ☆ par défaut pour toujours démarrer avec un profil.'
                : `Au démarrage de chaque session : ${startup}.`}
            </Text>
          )}
          {ownProfiles.length === 0 ? (
            <Text dimColor>Aucun profil pour l'instant. Règle tout comme tu aimes ci-dessous, puis enregistre.</Text>
          ) : (
            <Box flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
              {ownProfiles.map(profile => (
                <Box key={`prof-${profile.name}`} flexDirection="row" alignItems="center">
                  {option(`set-prof-${profile.name}`, profile.name, matches(prefs, profile), async () => {
                    $.ui.toast(await useProfile($, profile.name))
                  })}
                  <Button
                    key={`set-prof-start-${profile.name}`}
                    label={
                      startup === profile.name
                        ? `${profile.name} est le profil de départ, cliquer pour l'enlever`
                        : `Démarrer toutes les sessions avec ${profile.name}`
                    }
                    plain
                    dimColor={startup !== profile.name}
                    onPress={async () => {
                      const isOn = startup === profile.name
                      await setStartupProfile($, isOn ? null : profile.name)

                      // Chosen as the start profile: put it in place now, which every open session follows.
                      if (!isOn) {
                        await useProfile($, profile.name)
                      }
                      $.ui.toast(
                        isOn
                          ? 'Les sessions démarrent avec tes derniers réglages.'
                          : `Toutes tes sessions démarreront avec « ${profile.name} ».`,
                      )
                    }}
                  >
                    {startup === profile.name ? '★ par défaut' : '☆ par défaut'}
                  </Button>
                  <Button
                    key={`set-prof-del-${profile.name}`}
                    label={`Supprimer ${profile.name}`}
                    plain
                    dimColor
                    onPress={async () => {
                      $.ui.toast(await deleteProfile($, profile.name))
                    }}
                  >
                    ✕
                  </Button>
                </Box>
              ))}
            </Box>
          )}
        </Box>
        {section(
          'Thème',
          [...ORDER, 'aucun' as const].map(id =>
            option(`set-theme-${id}`, themeLabel(id), prefs.theme === id, () => setTheme($, id)),
          ),
        )}
        {section(
          'Taille du texte',
          (Object.keys(SIZE_LABELS) as TextSize[]).map(size =>
            option(`set-size-${size}`, SIZE_LABELS[size], prefs.textSize === size, () => setTextSize($, size)),
          ),
        )}
        {section(
          'Jauge',
          (Object.keys(GAUGE_LABELS) as GaugeStyle[]).map(style =>
            option(`set-gauge-${style}`, GAUGE_LABELS[style], prefs.gauge === style, () => changePrefs($, p => ({ ...p, gauge: style }))),
          ),
        )}
        {section(
          'Afficher',
          (Object.keys(BLOCK_LABELS) as (keyof Blocks)[]).map(name =>
            option(`set-block-${name}`, BLOCK_LABELS[name], prefs.blocks[name], toggle('blocks', name)),
          ),
        )}
        {section(
          'Chiffres',
          (Object.keys(STAT_LABELS) as (keyof StatParts)[]).map(name =>
            option(`set-stat-${name}`, STAT_LABELS[name], prefs.stats[name], toggle('stats', name)),
          ),
        )}
        {section(
          'Raccourcis',
          SHORTCUT_ORDER.map((id: ShortcutId) =>
            option(`set-sc-${id}`, SHORTCUTS[id].label, prefs.shortcuts.includes(id), () =>
              changePrefs($, p => ({
                ...p,
                shortcuts: p.shortcuts.includes(id) ? p.shortcuts.filter(one => one !== id) : SHORTCUT_ORDER.filter(one => one === id || p.shortcuts.includes(one)),
              })),
            ),
          ),
        )}
        {section(
          'Alertes',
          [
            ...(Object.keys(ALERT_LABELS) as (keyof Alerts)[]).map(name =>
              option(`set-alert-${name}`, ALERT_LABELS[name], prefs.alerts[name], toggle('alerts', name)),
            ),
            <Button
              key="set-alert-demo"
              label="Voir un exemple"
              plain
              dimColor
              onPress={() => {
                for (const name of Object.keys(ALERT_EXAMPLES) as (keyof Alerts)[]) {
                  $.ui.toast(`Exemple : ${ALERT_EXAMPLES[name]}`, { timeoutMs: 7000 })
                }
              }}
            />,
          ],
        )}
        <Text key="alerts-help" dimColor size="caption">
          Une petite notification s'affiche une seule fois quand le contexte atteint 80 %, quand une limite d'usage atteint
          90 %, ou 1 minute avant que le cache expire.
        </Text>
        {section('Favoris', [
          ...prefs.favorites.map((text, index) => (
            <Button
              key={`set-fav-del-${index}`}
              label={`✕ ${short(text)}`}
              dimColor
              onPress={() => changePrefs($, p => ({ ...p, favorites: p.favorites.filter((_, at) => at !== index) }))}
            />
          )),
          prefs.favorites.length < MAX_FAVORITES ? (
            <Input
              key="set-fav-add"
              placeholder="Écris un prompt que tu utilises souvent, puis Entrée"
              submitLabel="ajouter"
              onSubmit={async value => {
                const text = value.trim()

                if (text !== '') {
                  await changePrefs($, p => ({ ...p, favorites: [...p.favorites, text].slice(0, MAX_FAVORITES) }))
                  $.ui.toast('Favori ajouté.')
                }
              }}
            />
          ) : (
            <Text key="set-fav-full" dimColor>{`${MAX_FAVORITES} favoris au maximum.`}</Text>
          ),
        ])}
        <Text dimColor size="caption">
          Astuce : clique sur la bande, puis appuie sur 1 à 9 pour un raccourci, t pour changer de thème, r pour les réglages.
        </Text>
      </Box>,
    )
  }

  return (
    <Box flexDirection="column" gap="sm">
      {rows}
    </Box>
  )
}
