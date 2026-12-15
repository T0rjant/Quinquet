import { expect, mock, test } from 'claude-code/testing'
import type { On, SessionContextBreakdown } from 'claude-code'

import { lookOf, ORDER } from '../hooks/themes'

const BAND = {
  plugin: 'quinquet',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 40,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const RUN = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } } as const

const NO_REPO = { exitCode: 128, stdout: '', stderr: 'not a git repository', isStdoutTruncated: false, isStderrTruncated: false }

/** Stands for the engine under the plugin: a session with these figures and this store. */
function engine(
  on: On,
  options: { percent?: number; store?: Record<string, unknown>; git?: boolean; shared?: Map<string, unknown>; bare?: boolean; compact?: { total: number; window: number } } = {},
) {
  const filled: string[] = []
  const looks: unknown[] = []
  const clock = mock.clock(on, { now: Date.parse('2026-12-14T12:00:00Z') })
  const shared = options.shared

  if (shared === undefined) {
    mock.store(on, options.store ?? {})
  } else {
    // A store the test can write to as another session would.
    on('store.get', (_, e) => ({ value: shared.get(e.key) }))
    on('store.set', (_, e) => {
      shared.set(e.key, e.value)

      return { value: undefined }
    })
    on('store.delete', (_, e) => {
      shared.delete(e.key)

      return { value: undefined }
    })
  }
  on('command.register', () => ({ value: { command: 'quinquet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    looks.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => ({ value: { isDrawn: false, reason: 'cleared' } }))
  on('session.usage', () => ({
    value: options.bare === true ? { startedAt: 0, context: { window: 200_000 }, rateLimits: [] } : {
      startedAt: Date.parse('2026-12-14T10:48:00Z'),
      context:
        options.compact === undefined
          ? { window: 200_000, tokens: 2000 * (options.percent ?? 42), percent: options.percent ?? 42 }
          : {
              // A 1 M model window, compacting at a smaller one, as the app's own meter counts it.
              window: 1_000_000,
              tokens: options.compact.total,
              percent: Math.round(options.compact.total / 10_000),
              breakdown: {
                totalTokens: options.compact.total,
                rawMaxTokens: options.compact.window,
                maxTokens: options.compact.window,
                percentage: Math.round((options.compact.total / options.compact.window) * 100),
              } as Partial<SessionContextBreakdown> as SessionContextBreakdown,
            },
      rateLimits: [
        { kind: 'seven_day', percentUsed: 26, resetsAt: '2026-12-20T01:00:00Z' },
        { kind: 'five_hour', percentUsed: 62, resetsAt: '2026-12-14T14:30:00Z' },
      ],
      cost: { usd: 1.24 },
      promptCache: { isWarm: true, ttl: '5m' },
    },
  }))
  on('process.run', (_, e) => {
    if (options.git !== true) {
      return { value: NO_REPO }
    }
    const argv = e.argv.join(' ')
    const stdout = argv.includes('rev-parse') ? 'main\n' : argv.includes('status') ? ' M a.ts\n?? b.ts\n' : '2\n'

    return { value: { ...NO_REPO, exitCode: 0, stdout, stderr: '' } }
  })
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })

  return { filled, looks, clock }
}

const SESSION = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('every theme paints on Desktop, at every text size', async () => {
  for (const id of ORDER) {
    for (const size of ['petit', 'normal', 'grand'] as const) {
      const { problems } = lookOf(id, size)
      const blockers = problems.filter(line => line.startsWith("Desktop won't paint"))

      expect({ id, size, blockers }).toEqual({ id, size, blockers: [] })
    }
  }
})

test('the band waits for the first figures, on every surface', async ($, on) => {
  mock.clock(on)

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })

    expect((await ui.find({ type: 'Text', text: /en attente/ })) === undefined).toBe(false)
    await ui.unmount()
  }
})

test('the band shows its pills once measured', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })

    expect((await ui.find({ type: 'Text', text: /^42 %$/ })) === undefined).toBe(false)
    expect((await ui.find({ type: 'Text', text: /LIMITE 5 H/ })) === undefined).toBe(false)
    expect((await ui.find({ type: 'Text', text: /1,24 \$/ }))?.text).toBe('≈ 1,24 $')
    // Under 70 %, no Compact button.
    expect(await ui.find({ type: 'Button', key: 'act-compact' })).toBeUndefined()
    await ui.unmount()
  }
})

test('a shortcut writes its prompt in the box without sending it', async ($, on) => {
  const { filled } = engine(on)
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'sc-simplifier' })

  expect(filled).toEqual(['Explique-moi ça plus simplement, avec un exemple concret.'])
  await ui.unmount()
})

test('Compact shows once the context passes 70 %', async ($, on) => {
  engine(on, { percent: 76 })
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Button', key: 'act-compact' })) === undefined).toBe(false)
  expect((await ui.find({ type: 'Text', text: /se remplit/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('git shows the branch and what is left to commit', async ($, on) => {
  const { clock } = engine(on, { git: true })
  await $.session.start(SESSION)
  // The first refresh runs in the background: let it finish.
  await clock.settle()
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /^main$/ })) === undefined).toBe(false)
  expect((await ui.find({ type: 'Text', text: /2 fichiers modifiés/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('/quinquet opens the settings, where a click hides a figure', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /Réglages de Quinquet/ })) === undefined).toBe(false)
  await ui.press({ key: 'lay-pick-cout' })
  await ui.press({ key: 'lay-remove' })
  expect(await ui.find({ type: 'Text', text: /1,24 \$/ })).toBeUndefined()
  await ui.unmount()
})

test('the theme and the text size change from a click', async ($, on) => {
  const { looks } = engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: 'reglages' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const before = looks.length
  await ui.press({ key: 'set-theme-glacier' })
  await ui.press({ key: 'set-size-grand' })

  expect(looks.length).toBe(before + 2)
  expect(JSON.stringify(looks.at(-1))).toContain('"fontSize":18')
  await ui.unmount()
})

test('a favourite added by command becomes a button', async ($, on) => {
  const { filled } = engine(on)
  await $.session.start(SESSION)
  const answer = await $.command.run({ ...RUN, command: 'quinquet', args: 'favori Écris les tests d’abord.' })

  expect(answer.text).toBe('Favori ajouté (1/8).')
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'fav-0' })
  expect(filled).toEqual(['Écris les tests d’abord.'])
  await ui.unmount()
})

test('the first version\'s saved theme carries over', async ($, on) => {
  const { looks } = engine(on, { store: { theme: 'encre', band: 'compact' } })
  await $.session.start(SESSION)

  expect(JSON.stringify(looks.at(-1))).toContain('serif')
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Button', key: 'tb-mode' })) === undefined).toBe(false)
  expect(await ui.find({ type: 'Text', text: /^42 %$/ })).toBeUndefined()
  await ui.unmount()
})

test('a right click on selected text offers to explain, translate or quote it', async ($, on) => {
  const { filled } = engine(on)
  const ui = await $.ui.mount({
    plugin: 'quinquet',
    surface: 'desktop',
    component: 'ContextMenu',
    props: { selection: { text: 'une ligne' } },
  })
  await ui.press({ key: 'ctx-quote' })

  expect(filled).toEqual(['> une ligne\n'])
  expect((await ui.find({ type: 'Button', key: 'ctx-translate' })) === undefined).toBe(false)
  await ui.unmount()
})

test('a hidden band keeps one button that brings it back', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: 'masquer' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect(await ui.find({ type: 'Text', text: /^42 %$/ })).toBeUndefined()
  await ui.press({ key: 'show-band' })
  expect((await ui.find({ type: 'Text', text: /^42 %$/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('/quinquet on shows the band again', async ($, on) => {
  engine(on, { store: { prefs: { band: 'masque' } } })
  await $.session.start(SESSION)
  const answer = await $.command.run({ ...RUN, command: 'quinquet', args: 'on' })

  expect(answer.text).toBe('Bande affichée.')
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /^42 %$/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('a band the first version hid comes back shown', async ($, on) => {
  engine(on, { store: { theme: 'ambre', band: 'masque' } })
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /^42 %$/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('a saved profile comes back in a later session', async ($, on) => {
  const { looks } = engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: 'ambre' })
  await $.command.run({ ...RUN, command: 'quinquet', args: 'taille grand' })
  const saved = await $.command.run({ ...RUN, command: 'quinquet', args: 'profil sauver Mon Soir' })

  expect(saved.text).toBe('Profil « Mon Soir » enregistré. Il est disponible dans toutes tes sessions.')

  // Another day: something else in use, then the profile by its name.
  await $.command.run({ ...RUN, command: 'quinquet', args: 'focus' })
  await $.session.start(SESSION)
  const loaded = await $.command.run({ ...RUN, command: 'quinquet', args: 'profil mon soir' })

  expect(loaded.text).toBe('Profil « Mon Soir » chargé.')
  expect(JSON.stringify(looks.at(-1))).toContain('"fontSize":17')
})

test('My profiles starts empty; the button saves "Profil 1" and a click loads it', async ($, on) => {
  const { looks } = engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /^Mes profils$/ })) === undefined).toBe(false)
  expect((await ui.find({ type: 'Text', text: /Aucun profil pour l'instant/ })) === undefined).toBe(false)
  expect(await ui.find({ type: 'Button', key: 'set-prof-Dev' })).toBeUndefined()

  await ui.press({ key: 'set-theme-ambre' })
  await ui.input({ key: 'set-prof-save', text: 'Profil 1' })
  expect((await ui.find({ type: 'Button', key: 'set-prof-Profil 1' }))?.text).toContain('✓')

  await ui.press({ key: 'set-theme-glacier' })
  await ui.press({ key: 'set-prof-Profil 1' })
  expect(JSON.stringify(looks.at(-1))).toContain('Terminal ambre')
  await ui.unmount()
})

test('an own profile can be deleted', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: 'profil sauver Test' })

  expect((await $.command.run({ ...RUN, command: 'quinquet', args: 'profil supprimer test' })).text).toBe('Profil « test » supprimé.')
  expect((await $.command.run({ ...RUN, command: 'quinquet', args: 'profils' })).text).toContain('Aucun profil enregistré')
})

test('the profile name starts as "Profil 1", then the next free number', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)

  expect((await $.command.run({ ...RUN, command: 'quinquet', args: 'profil sauver' })).text).toBe(
    'Profil « Profil 1 » enregistré. Il est disponible dans toutes tes sessions.',
  )
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const field = await ui.find({ type: 'Input', key: 'set-prof-save' })

  expect(JSON.stringify(field)).toContain('Profil 2')
  await ui.unmount()
})

test('a first start is plain: the app\'s own look', async ($, on) => {
  const { looks } = engine(on)
  await $.session.start(SESSION)

  expect(looks.length).toBe(0)
  expect((await $.command.run({ ...RUN, command: 'quinquet', args: 'profils' })).text).toContain('Aucun profil')
})

test('the profile marked "par défaut" is put in place at every session start', async ($, on) => {
  const { looks } = engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: 'dev' })
  await $.command.run({ ...RUN, command: 'quinquet', args: 'profil sauver Florian' })
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'set-prof-start-Florian' })
  expect((await ui.find({ type: 'Text', text: /Au démarrage de chaque session : Florian/ })) === undefined).toBe(false)
  await ui.unmount()

  // Settings tried out afterwards do not stick: the next session starts as Florian.
  await $.command.run({ ...RUN, command: 'quinquet', args: 'sauge' })
  await $.session.start(SESSION)
  expect(JSON.stringify(looks.at(-1))).toContain('"label":"Dev"')
})

test('an open session takes up settings another one saved', async ($, on) => {
  const shared = new Map<string, unknown>()
  const { looks, clock } = engine(on, { shared })
  await $.session.start(SESSION)
  // Another session writes its settings to the shared store.
  shared.set('prefs', { theme: 'glacier' })
  await clock.advance(30_000)
  await clock.settle()

  expect(JSON.stringify(looks.at(-1))).toContain('Glacier')
})

test('profiles and the start profile saved in another open session show up within 30 s', async ($, on) => {
  const shared = new Map<string, unknown>()
  const { clock } = engine(on, { shared })
  await $.session.start(SESSION)
  shared.set('profiles', [{ name: 'Florian', prefs: { theme: 'dev' } }])
  shared.set('startupProfile', 'Florian')
  await clock.advance(30_000)
  await clock.settle()
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Button', key: 'set-prof-Florian' })) === undefined).toBe(false)
  expect((await ui.find({ type: 'Text', text: /Au démarrage de chaque session : Florian/ })) === undefined).toBe(false)
  await ui.unmount()
})

test('a blank name saves as the suggested "Profil N"', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.input({ key: 'set-prof-save', text: '' })

  expect((await ui.find({ type: 'Button', key: 'set-prof-Profil 1' })) === undefined).toBe(false)
  await ui.unmount()
})

test('every checked figure keeps its pill, even before it has a number', async ($, on) => {
  engine(on, { bare: true })
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  for (const title of ['CONTEXTE', 'LIMITE 5 H', 'LIMITE HEBDO', 'COÛT', 'CACHE', 'SESSION']) {
    expect({ title, isShown: (await ui.find({ type: 'Text', text: new RegExp(`^${title}$`) })) !== undefined }).toEqual({ title, isShown: true })
  }
  await ui.unmount()
})

test('"Voir un exemple" shows what each alert says', async ($, on) => {
  engine(on)
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))

    return { value: undefined }
  })
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'set-alert-demo' })

  expect(toasts.filter(t => t.startsWith('Exemple')).length).toBe(3)
  await ui.unmount()
})

test('the 5-hour and weekly limits come first, with their percent and reset in sight', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const titles = (await ui.findAll({ type: 'Text', text: /^(LIMITE 5 H|LIMITE HEBDO|CONTEXTE)$/ })).map(t => t.text)

  expect(titles).toEqual(['LIMITE 5 H', 'LIMITE HEBDO', 'CONTEXTE'])
  expect((await ui.find({ type: 'Text', text: /^62 %$/ })) === undefined).toBe(false)
  expect((await ui.find({ type: 'Text', text: /^réinit\. dim\. / })) === undefined).toBe(false)
  await ui.unmount()
})

const BESIDE = {
  plugin: 'quinquet',
  component: 'BesidePrompt',
  props: { maxColumns: 20, floatRows: 8, floatColumns: 120, isWorking: false, view: {} },
} as const

test('Quinquet speaks from a bubble of its own, right of the band and out of it', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const beside = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  // The README's lamp in fine coloured blocks, from the tip of its flame down, and its word.
  expect((await beside.find({ type: 'Box', key: 'lamp' })) === undefined).toBe(false)
  expect((await beside.find({ type: 'Box', key: 'px-2-20' })) === undefined).toBe(false)
  expect((await beside.find({ type: 'Text', text: 'Ça chauffe' })) === undefined).toBe(false)
  // Its bubble points at the band.
  expect((await beside.find({ type: 'Box', key: 'bubble' })) === undefined).toBe(false)
  expect((await beside.find({ type: 'Box', key: 'point' })) === undefined).toBe(false)
  expect(await band.find({ type: 'Svg' })).toBeUndefined()
  // The hover details take the row of small figures, which leaves the most room.
  expect((await band.find({ type: 'Box', key: 'room-1' })) === undefined).toBe(false)
  expect((await band.find({ type: 'Link' })) === undefined).toBe(false)

  await band.press({ key: 'set-mascot-bande' })
  expect((await band.find({ type: 'Svg' })) === undefined).toBe(false)
  expect((await band.find({ type: 'Box', key: 'details' })) === undefined).toBe(false)
  expect(await beside.find({ type: 'Text', text: 'Ça chauffe' })).toBeUndefined()

  await band.press({ key: 'set-mascot-aucune' })
  expect(await band.find({ type: 'Svg' })).toBeUndefined()
  expect(await beside.find({ type: 'Text', text: 'Ça chauffe' })).toBeUndefined()
  await band.unmount()
  await beside.unmount()
})

test('on the terminal the lamp is drawn in half blocks', async ($, on) => {
  engine(on)
  await $.session.start(SESSION)
  const beside = await $.ui.mount({ ...BESIDE, surface: 'terminal' })

  expect((await beside.findAll({ type: 'Text', text: /^[▀▄]$/ })).length > 40).toBe(true)
  await beside.unmount()
})

test('a mascot taken off in 1.1 stays off', async ($, on) => {
  engine(on, { store: { prefs: { layout: [['cout'], ['outils']] } } })
  await $.session.start(SESSION)
  const beside = await $.ui.mount({ ...BESIDE, surface: 'desktop' })

  expect(await beside.find({ type: 'Text', text: 'Ça chauffe' })).toBeUndefined()
  await beside.unmount()
})

test("a test build's places carry over: 'droite' to the frame, 'gauche' to the band", async ($, on) => {
  const shared = new Map<string, unknown>([['prefs', { mascotte: 'gauche' }]])
  engine(on, { shared })
  await $.session.start(SESSION)
  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await band.find({ type: 'Svg' })) === undefined).toBe(false)
  await band.unmount()
})

const layoutIn = (shared: Map<string, unknown>) => (shared.get('prefs') as { layout: string[][] }).layout

/** A store the test reads back, and toasts answered. */
function laidOut(on: On) {
  const shared = new Map<string, unknown>()
  engine(on, { shared })
  on('ui.toast', () => ({ value: undefined }))

  return shared
}

const TITLES = /^(LIMITE 5 H|LIMITE HEBDO|CONTEXTE|COÛT|CACHE|SESSION)$/

test('a module moves along its row, to another row, and the move is kept', async ($, on) => {
  const shared = laidOut(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const titles = async () => (await ui.findAll({ type: 'Text', text: TITLES })).map(t => t.text)

  expect(await titles()).toEqual(['LIMITE 5 H', 'LIMITE HEBDO', 'CONTEXTE', 'COÛT', 'CACHE', 'SESSION'])
  await ui.press({ key: 'lay-pick-session' })
  await ui.press({ key: 'lay-gauche' })
  expect(await titles()).toEqual(['LIMITE 5 H', 'LIMITE HEBDO', 'CONTEXTE', 'COÛT', 'SESSION', 'CACHE'])
  // Still picked: the next arrow moves the same module.
  await ui.press({ key: 'lay-haut' })
  // Up a row, it keeps its column.
  expect(await titles()).toEqual(['LIMITE 5 H', 'SESSION', 'LIMITE HEBDO', 'CONTEXTE', 'COÛT', 'CACHE'])
  expect(layoutIn(shared)[0]).toEqual(['limite5h', 'session', 'limiteHebdo', 'contexte'])
  await ui.unmount()
})

test('the settings buttons can move but never leave the band', async ($, on) => {
  const shared = laidOut(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'lay-pick-outils' })

  expect(await ui.find({ type: 'Button', key: 'lay-remove' })).toBeUndefined()
  await ui.press({ key: 'lay-haut' })
  expect(layoutIn(shared)[1]).toContain('outils')
  await ui.unmount()
})

test('a removed module waits under "Retirés" and comes back on its own row', async ($, on) => {
  const shared = laidOut(on)
  await $.session.start(SESSION)
  await $.command.run({ ...RUN, command: 'quinquet', args: '' })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'lay-pick-cache' })
  await ui.press({ key: 'lay-remove' })

  expect(await ui.find({ type: 'Text', text: /^CACHE$/ })).toBeUndefined()
  await ui.press({ key: 'lay-add-cache' })
  expect(layoutIn(shared)[1]).toEqual(['cout', 'session', 'cache'])
  await ui.unmount()
})

test('the checkboxes of version 1.0 become a layout', async ($, on) => {
  engine(on, {
    store: {
      prefs: {
        theme: 'aucun',
        blocks: { mascotte: true, stats: true, raccourcis: true, git: false, favoris: true },
        stats: { contexte: true, limites: true, cout: true, cache: false, duree: true },
      },
    },
  })
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.findAll({ type: 'Text', text: TITLES })).map(t => t.text)).toEqual(['LIMITE 5 H', 'LIMITE HEBDO', 'CONTEXTE', 'COÛT', 'SESSION'])
  await ui.unmount()
})

test('the context counts against the compaction window, as the app does: 297,8 k of 400 k is 74 %', async ($, on) => {
  engine(on, { compact: { total: 297_800, window: 400_000 } })
  await $.session.start(SESSION)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.find({ type: 'Text', text: /^74 %$/ })) === undefined).toBe(false)
  expect(await ui.find({ type: 'Text', text: /^30 %$/ })).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /298k sur 400k/ })) === undefined).toBe(false)
  await ui.unmount()
})
