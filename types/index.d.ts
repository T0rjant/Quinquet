export type ThemeId = 'dev' | 'encre' | 'neon' | 'sauge' | 'ambre' | 'glacier' | 'focus'

export type ThemeChoice = ThemeId | 'aucun'

export type BandMode = 'complet' | 'compact' | 'masque'

export type TextSize = 'petit' | 'normal' | 'grand'

/** How the context gauge is drawn: the app's own bar, or one of text. */
export type GaugeStyle = 'natif' | 'blocs' | 'fin' | 'points' | 'carres'

export type ShortcutId = 'continuer' | 'simplifier' | 'resumer' | 'verifier' | 'plan' | 'tests'

/** One part of the band the person can move, take off or put back. */
export type ModuleId =
  | 'limite5h'
  | 'limiteHebdo'
  | 'contexte'
  | 'cout'
  | 'cache'
  | 'session'
  | 'raccourcis'
  | 'favoris'
  | 'git'
  | 'outils'

/** Where Quinquet stands: in a small frame right of the band, in the band's top right, or nowhere. */
export type MascotPlace = 'cote' | 'bande' | 'aucune'

/** The band's rows, top to bottom, each listing its modules left to right. */
export type Layout = ModuleId[][]

export type Alerts = {
  contexte: boolean
  limites: boolean
  cache: boolean
}

export type Prefs = {
  theme: ThemeChoice
  textSize: TextSize
  band: BandMode
  gauge: GaugeStyle
  layout: Layout
  mascotte: MascotPlace
  alerts: Alerts
  shortcuts: ShortcutId[]
  favorites: string[]
}

export type Limit = {
  kind: string
  percentUsed: number
  resetsAt: string | null
}

export type UsageSnap = {
  startedAt: number | null
  ctxPercent: number | null
  ctxTokens: number | null
  /** What the percent counts against: the compaction window the app shows, or the model's window until it is known. */
  ctxWindow: number
  /** The compaction window, once a breakdown has told it. */
  compactWindow: number | null
  limits: Limit[]
  usd: number | null
  cacheWarm: boolean | null
  cacheExpiresAt: number | null
}

export type GitSnap = {
  branch: string
  changed: number
  ahead: number
}

/** A saved set of settings: everything but the favourites, which stay personal. */
export type ProfilePrefs = Omit<Prefs, 'favorites'>

export type Profile = {
  name: string
  prefs: ProfilePrefs
}

/** What the band shows below the stats: nothing extra, or the settings. */
export type Panel = 'aucun' | 'reglages'

declare module 'claude-code' {
  interface PluginState {
    quinquet: {
      prefs: Shaped<Prefs>
      usage: Shaped<UsageSnap | null>
      git: Shaped<GitSnap | null>
      panel: Panel
      now: number
      profiles: Shaped<Profile[]>
      startup: string | null
      selected: ModuleId | null
    }
  }
}
