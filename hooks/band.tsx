import type { RenderChildren, ResolveInput } from 'claude-code'

import type { Alerts, GaugeStyle, MascotPlace, ModuleId, ShortcutId, TextSize, ThemeChoice } from '../types'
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
  readSelected,
  readUsage,
  setSelected,
  SHORTCUT_ORDER,
  SHORTCUTS,
  togglePanel,
  type $,
} from './state'
import { ORDER, THEMES } from './themes'
import { applyTheme } from './look'
import { addModule, DEFAULT_LAYOUT, FIXED, hasModule, moveModule, MODULES, removedModules, removeModule, type Direction } from './layout'
import { mascotState, mascotSvg } from './mascot'

/** The context fill at which the Compact button shows. */
export const COMPACT_AT = 70

const themeLabel = (choice: ThemeChoice) => (choice === 'aucun' ? "Celui de l'app" : THEMES[choice].label)

/** How much of a row each figure takes: a gauge, or a small figure. */
const FIGURES: Partial<Record<ModuleId, number>> = { limite5h: 3, limiteHebdo: 3, contexte: 3, cout: 1, cache: 1, session: 1 }
const MASCOT_PLACES: { id: MascotPlace; label: string }[] = [
  { id: 'cote', label: 'À droite, hors de la bande' },
  { id: 'bande', label: 'Dans la bande, en haut à droite' },
  { id: 'aucune', label: 'Masquée' },
]
const MOVES: { direction: Direction; label: string }[] = [
  { direction: 'gauche', label: '◀ Avant' },
  { direction: 'droite', label: 'Après ▶' },
  { direction: 'haut', label: '▲ Ligne du dessus' },
  { direction: 'bas', label: '▼ Ligne du dessous' },
]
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

  // ---------- the band itself ----------

  const layout = prefs.layout
  const shows = (id: ModuleId) => hasModule(layout, id)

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

  const limits = [...(u?.limits ?? [])].sort((x, y) => limitRank(x.kind) - limitRank(y.kind))
  const limitsOf = (id: 'limite5h' | 'limiteHebdo') => limits.filter(l => (limitRank(l.kind) === 0) === (id === 'limite5h'))

  if (prefs.band === 'compact' && panel !== 'reglages') {
    // One line, in the order of the layout.
    const bitsOf = (id: ModuleId): string[] => {
      if (id === 'limite5h' || id === 'limiteHebdo') {
        return limitsOf(id).map(l => {
          const at = clockTime(l.resetsAt, now)

          return `${limitName(l.kind)} ${Math.round(l.percentUsed)} %${at !== null ? ` (réinit. ${at})` : ''}`
        })
      }

      if (id === 'contexte') {
        return ctx !== null ? [`Contexte ${ctx} %`] : []
      }

      if (id === 'cout') {
        return u?.usd != null ? [money(u.usd)] : []
      }

      if (id === 'git') {
        return git !== null ? [`${git.branch}${git.changed > 0 ? ` · ${git.changed} modifiés` : ''}`] : []
      }

      return []
    }
    const bits = layout.flat().flatMap(bitsOf)

    return (
      <Box flexDirection="row" alignItems="center" justifyContent="space-between" gap="sm" paddingTop="sm">
        <Text dimColor wrap="truncate-end">
          {bits.length > 0 ? bits.join('   ·   ') : 'Quinquet · en attente des premiers chiffres'}
        </Text>
        {toolbar}
      </Box>
    )
  }

  // While the Layout settings move a module, it stands out in the band too.
  const picked = panel === 'reglages' ? await readSelected($) : null

  /** A pill: a short title over one value, with its detail shown on hover. */
  const pill = (module: ModuleId, id: string, title: string, value: RenderChildren) => (
    <Box
      key={`pill-${id}`}
      flexDirection="column"
      paddingX="sm"
      {...(isGraphic ? { borderStyle: 'round', ...(picked === module ? { borderColor: 'claude' as const } : { borderDimColor: true }) } : {})}
      hover={{ scope: `quinquet-${id}`, borderDimColor: false }}
    >
      <Text size="caption" dimColor>
        {title.toUpperCase()}
      </Text>
      {value}
    </Box>
  )

  /** What each module draws, and the details its pills show on hover. */
  const parts: Partial<Record<ModuleId, RenderChildren[]>> = {}
  const details: RenderChildren[] = []

  for (const id of ['limite5h', 'limiteHebdo'] as const) {
    if (!shows(id)) {
      continue
    }
    const own = limitsOf(id)

    if (own.length === 0) {
      const name = id === 'limite5h' ? 'Limite 5 h' : 'Limite hebdo'
      parts[id] = [pill(id, id, name, <Text dimColor>pas encore de chiffre</Text>)]
      details.push(
        detail(
          id,
          `Ta ${id === 'limite5h' ? 'limite de 5 heures' : 'limite hebdomadaire'} arrive avec une réponse de Claude. Sans abonnement, il n'y en a pas.`,
        ),
      )
      continue
    }
    parts[id] = own.map(l => {
      const key = `lim-${l.kind}`
      const name = limitName(l.kind)
      const used = Math.round(l.percentUsed)
      const left = until(l.resetsAt, now)
      const at = clockTime(l.resetsAt, now)
      details.push(
        detail(
          key,
          `${l.kind === 'five_hour' ? 'Part de ton forfait utilisée sur les 5 dernières heures.' : l.kind === 'seven_day' ? 'Part de ton forfait utilisée cette semaine, tous modèles.' : 'Part de ta limite déjà utilisée.'}${at !== null ? ` Réinitialisation ${at.includes('.') ? 'le ' : 'à '}${at}${left !== null ? ` (dans ${left})` : ''}.` : ''}`,
        ),
      )

      return pill(
        id,
        key,
        name,
        <Box flexDirection="row" gap="sm" alignItems="center">
          {gauge(used, prefs.gauge, `${name} utilisée`)}
          <Text bold color={tone(used)}>{`${used} %`}</Text>
          {at !== null && <Text dimColor>{`réinit. ${at}`}</Text>}
        </Box>,
      )
    })
  }

  const compactButton =
    ctx !== null && ctx >= COMPACT_AT ? <Button key="act-compact" label="Compacter" variant="primary" hotkey="c" onPress={() => compact($)} /> : null

  if (shows('contexte')) {
    parts.contexte = [
      pill(
        'contexte',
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
      ...(compactButton === null ? [] : [compactButton]),
    ]
    details.push(
      detail(
        'ctx',
        ctx === null || u === null
          ? 'La mémoire de la conversation. Le chiffre arrive avec la prochaine réponse.'
          : `Mémoire de la conversation : ${u.ctxTokens === null ? `${ctx} %` : `${kilo(u.ctxTokens)} sur ${kilo(u.ctxWindow)}`} utilisés. Dès ${COMPACT_AT} %, un bouton Compacter apparaît pour faire de la place.`,
      ),
    )
  }

  if (shows('cout')) {
    parts.cout = [pill('cout', 'cost', 'Coût', u?.usd != null ? <Text bold>{money(u.usd)}</Text> : <Text dimColor>en attente</Text>)]
    details.push(
      detail(
        'cost',
        "Estimation calculée sur ton ordinateur avec les prix publics, pas ta facture. Avec un abonnement, ce qui est compris dans le forfait n'est pas facturé en plus.",
      ),
    )
  }

  if (shows('cache')) {
    const warm = u?.cacheWarm ?? null
    const left = u?.cacheExpiresAt == null ? null : span(u.cacheExpiresAt - now)
    parts.cache = [
      pill(
        'cache',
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
    ]
    details.push(detail('cache', 'Le cache rend la réponse suivante plus rapide et moins chère. Il expire après quelques minutes sans message.'))
  }

  if (shows('session')) {
    const elapsed = u?.startedAt == null ? 'en attente' : (span(now - u.startedAt) ?? '1 min')
    parts.session = [pill('session', 'time', 'Session', <Text bold>{elapsed}</Text>)]
    details.push(detail('time', 'Temps écoulé depuis le début de cette session.'))
  }

  // Shortcuts and favourites: hotkeys 1 to 9, shortcuts first.
  let hotkey = 1
  const nextHotkey = () => (hotkey <= 9 ? String(hotkey++) : undefined)

  if (shows('raccourcis')) {
    parts.raccourcis = [
      ...prefs.shortcuts.map(id => {
        const key = nextHotkey()

        return (
          <Button key={`sc-${id}`} label={SHORTCUTS[id].label} {...(key === undefined ? {} : { hotkey: key })} onPress={() => fillPrompt($, SHORTCUTS[id].text)} />
        )
      }),
      <Button key="act-copy" label="Copier la réponse" hotkey="y" onPress={press => copyLastAnswer($, press.surface)} />,
    ]
  }

  if (shows('favoris') && prefs.favorites.length > 0) {
    parts.favoris = prefs.favorites.map((text, index) => {
      const key = nextHotkey()

      return <Button key={`fav-${index}`} label={`★ ${short(text)}`} {...(key === undefined ? {} : { hotkey: key })} onPress={() => fillPrompt($, text)} />
    })
  }

  if (shows('git') && git !== null) {
    parts.git = [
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
    ]
  }

  // Taken off with the context gauge, Compact still shows when it helps, beside the settings.
  parts.outils = [...(compactButton !== null && !shows('contexte') ? [compactButton] : []), toolbar]

  // Quinquet has a column of its own, at the right or the left, apart from the
  // figures; the hover details show under it, where they have room.
  const mascot = prefs.mascotte === 'bande' ? mascotState(u, now) : null

  // The rows, as the person laid them out; the settings' buttons keep to the right.
  // Without Quinquet's column, the details take the end of the row of figures that
  // leaves the most room, a gauge counting for three small figures.
  const drawn = layout.map(ids => ids.filter(id => (parts[id]?.length ?? 0) > 0))
  const weights = drawn.map(ids =>
    ids.some(id => FIGURES[id] !== undefined) ? ids.reduce((n, id) => n + (FIGURES[id] ?? 2) * (parts[id]?.length ?? 0), 0) : Infinity,
  )
  const lightest = weights.indexOf(Math.min(...weights))
  const detailsRow = isGraphic && details.length > 0 && mascot === null ? (lightest >= 0 && weights[lightest] !== Infinity ? lightest : 0) : -1
  const rows: RenderChildren[] = []

  drawn.forEach((ids, index) => {
    if (ids.length === 0) {
      return
    }
    const items: RenderChildren[] = []
    const isHost = index === detailsRow
    const room = (key: string, withDetails: boolean) => (
      <Box key={key} flexGrow={1} width={0} {...(withDetails ? { position: 'relative' as const, minHeight: 3, minWidth: 34 } : {})}>
        {withDetails ? details : null}
      </Box>
    )
    let isHosted = false

    for (const id of ids) {
      if (id === FIXED) {
        items.push(room(`room-${index}`, isHost))
        isHosted = isHost
      }
      items.push(...(parts[id] ?? []))
    }

    if (isHost && !isHosted) {
      items.push(room(`room-${index}`, true))
    }
    rows.push(
      <Box key={`row-${index}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="md" rowGap="sm">
        {items}
      </Box>,
    )
  })

  const bandRows = rows.length

  // Settings
  const chosen = picked !== null && hasModule(layout, picked) ? picked : null
  const removed = removedModules(layout)
  const layoutBlock = (
    <Box
      key="layout"
      flexDirection="column"
      gap="sm"
      {...(isGraphic ? { borderStyle: 'round', borderColor: 'claude', paddingX: 'sm', paddingY: 'xs' } : {})}
    >
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" columnGap="sm">
        <Text bold>Disposition</Text>
        <Text dimColor>clique sur un module, puis déplace-le avec les flèches : la bande change en direct</Text>
      </Box>
      {layout.map((ids, index) => (
        <Box key={`lay-row-${index}`} flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
          <Box minWidth={9}>
            <Text dimColor>{`Ligne ${index + 1}`}</Text>
          </Box>
          {ids.map(id => option(`lay-pick-${id}`, MODULES[id], chosen === id, () => setSelected($, chosen === id ? null : id)))}
        </Box>
      ))}
      {chosen !== null && (
        <Box key="lay-tools" flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
          <Text bold>{`${MODULES[chosen]} :`}</Text>
          {MOVES.filter(m => moveModule(layout, chosen, m.direction) !== layout).map(m => (
            <Button
              key={`lay-${m.direction}`}
              label={m.label}
              onPress={() => changePrefs($, p => ({ ...p, layout: moveModule(p.layout, chosen, m.direction) }))}
            />
          ))}
          {chosen === FIXED ? (
            <Text dimColor>toujours affiché : c'est là que sont les réglages</Text>
          ) : (
            <Button
              key="lay-remove"
              label="Retirer de la bande"
              onPress={async () => {
                await changePrefs($, p => ({ ...p, layout: removeModule(p.layout, chosen) }))
                await setSelected($, null)
                $.ui.toast(`${MODULES[chosen]} retiré. Il t'attend dans « Retirés » pour revenir.`)
              }}
            />
          )}
          <Button key="lay-done" label="Terminé" plain dimColor onPress={() => setSelected($, null)} />
        </Box>
      )}
      <Box flexDirection="row" flexWrap="wrap" alignItems="center" gap="sm">
        <Box minWidth={9}>
          <Text dimColor>Retirés</Text>
        </Box>
        {removed.length === 0 ? (
          <Text dimColor>aucun, tout est affiché</Text>
        ) : (
          removed.map(id => (
            <Button
              key={`lay-add-${id}`}
              label={`+ ${MODULES[id]}`}
              dimColor
              onPress={async () => {
                await changePrefs($, p => ({ ...p, layout: addModule(p.layout, id) }))
                await setSelected($, id)
              }}
            />
          ))
        )}
        <Button key="lay-reset" label="Disposition d'origine" plain dimColor onPress={() => changePrefs($, p => ({ ...p, layout: DEFAULT_LAYOUT }))} />
      </Box>
    </Box>
  )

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
        {layoutBlock}
        {section(
          'Mascotte',
          MASCOT_PLACES.map(place =>
            option(`set-mascot-${place.id}`, place.label, prefs.mascotte === place.id, () => changePrefs($, p => ({ ...p, mascotte: place.id }))),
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
              option(`set-alert-${name}`, ALERT_LABELS[name], prefs.alerts[name], () => changePrefs($, p => ({ ...p, alerts: { ...p.alerts, [name]: !p.alerts[name] } }))),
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

  if (mascot !== null) {
    const column = (
      <Box key="mascot" flexDirection="column" gap="sm" width={isGraphic ? 34 : 26}>
        <Box flexDirection="row" alignItems="center" gap="sm">
          {Svg !== undefined && isGraphic && (
            <Svg source={mascotSvg(mascot.mood)} alt={`Quinquet, la mascotte : ${mascot.line}`} width={44} height={50} />
          )}
          <Box {...(isGraphic ? { borderStyle: 'round', borderDimColor: true } : {})} paddingX="sm" flexShrink={1}>
            <Text dimColor wrap="wrap">
              {isGraphic ? mascot.line : `Quinquet · ${mascot.line}`}
            </Text>
          </Box>
        </Box>
        {isGraphic && details.length > 0 && (
          <Box key="details" position="relative" flexGrow={1} minHeight={6}>
            {details}
          </Box>
        )}
      </Box>
    )
    const figures = (
      <Box key="figures" flexDirection="column" gap="sm" flexGrow={1} width={0}>
        {rows.slice(0, bandRows)}
      </Box>
    )

    // A light space between the conversation and the band; the settings below take the whole width.
    return (
      <Box flexDirection="column" gap="sm" paddingTop="sm">
        <Box key="band" flexDirection="row" gap="md" alignItems="stretch">
          {figures}
          {column}
        </Box>
        {rows.slice(bandRows)}
      </Box>
    )
  }

  // A light space between the conversation and the band.
  return (
    <Box flexDirection="column" gap="sm" paddingTop="sm">
      {rows}
    </Box>
  )
}
