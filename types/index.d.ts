export type ThemeId = 'dev' | 'encre' | 'neon' | 'sauge' | 'ambre' | 'glacier' | 'focus'

export type ThemeChoice = ThemeId | 'aucun'

export type BandMode = 'complet' | 'compact' | 'masque'

export type TextSize = 'petit' | 'normal' | 'grand'

/** How the context gauge is drawn: the app's own bar, or one of text. */
export type GaugeStyle = 'natif' | 'blocs' | 'fin' | 'points' | 'carres'

export type ShortcutId = 'continuer' | 'simplifier' | 'resumer' | 'verifier' | 'plan' | 'tests'

export type Blocks = {
  mascotte: boolean
  stats: boolean
  raccourcis: boolean
  git: boolean
  favoris: boolean
}

export type StatParts = {
  contexte: boolean
  limites: boolean
  cout: boolean
  cache: boolean
  duree: boolean
}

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
  blocks: Blocks
  stats: StatParts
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
  ctxWindow: number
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
    }
  }
}
