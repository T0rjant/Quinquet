import type { SessionUsage } from 'claude-code'

import type { GaugeStyle, Limit, UsageSnap } from '../types'

/**
 * The figures the band draws. The context counts against the compaction window,
 * as the app's own context meter does (297,8 k of 400 k is 74 %, where the
 * model's window of 1 M would say 30 %): the breakdown's figures when the call
 * asked for one, else the live tokens over the compaction window last known.
 */
export function snapshot(
  u: Pick<SessionUsage, 'context' | 'rateLimits' | 'cost' | 'promptCache'> & { startedAt?: number },
  knownCompactWindow: number | null = null,
): UsageSnap {
  const breakdown = u.context.breakdown
  const compactWindow = breakdown !== undefined && breakdown.rawMaxTokens > 0 ? breakdown.rawMaxTokens : knownCompactWindow
  const tokens = breakdown?.totalTokens ?? u.context.tokens ?? null
  const window = compactWindow ?? u.context.window
  const percent =
    breakdown !== undefined
      ? breakdown.percentage
      : tokens !== null && window > 0
        ? Math.round((tokens / window) * 100)
        : (u.context.percent ?? null)

  const limits: Limit[] = u.rateLimits.map(l => ({
    kind: l.kind,
    percentUsed: l.percentUsed,
    resetsAt: l.resetsAt ?? null,
  }))

  return {
    startedAt: u.startedAt ?? null,
    ctxPercent: percent === null ? null : Math.max(0, Math.min(100, Math.round(percent))),
    ctxTokens: tokens,
    ctxWindow: window,
    compactWindow,
    limits,
    usd: u.cost?.usd ?? null,
    cacheWarm: u.promptCache?.isWarm ?? null,
    cacheExpiresAt: u.promptCache?.expiresAt ?? null,
  }
}

/** 84000 as "84k", 1200000 as "1,2M". */
export const kilo = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.', ',')}M` : `${Math.round(n / 1000)}k`

export const money = (usd: number) => `≈ ${usd.toFixed(2).replace('.', ',')} $`

/** A theme key for a fill level: calm, getting full, nearly full. */
export const tone = (percent: number) => (percent >= 85 ? 'error' : percent >= 60 ? 'warning' : 'success')

/** The same level in words, so colour is never the only sign. */
export const levelWord = (percent: number) => (percent >= 85 ? 'presque plein' : percent >= 60 ? 'se remplit' : 'large')

export const limitName = (kind: string) =>
  kind === 'five_hour' ? 'Limite 5 h' : kind === 'seven_day' ? 'Limite hebdo' : kind === 'spend_limit' ? 'Budget' : kind

/** The 5-hour window first, then the week, then anything else. */
export const limitRank = (kind: string) => (kind === 'five_hour' ? 0 : kind === 'seven_day' ? 1 : 2)

/** "2 h 05", "12 min", "3 j" from a span in milliseconds; null when none is left. */
export function span(ms: number): string | null {
  if (!Number.isFinite(ms) || ms <= 0) {
    return null
  }
  const minutes = Math.max(1, Math.round(ms / 60_000))

  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)

  if (hours < 48) {
    return `${hours} h ${String(minutes % 60).padStart(2, '0')}`
  }

  return `${Math.round(hours / 24)} j`
}

export const until = (iso: string | null, now: number) => (iso === null ? null : span(Date.parse(iso) - now))

/** "14:30" for a reset today, "lun. 09:00" for a later day. */
export function clockTime(iso: string | null, now: number): string | null {
  if (iso === null) {
    return null
  }
  const at = new Date(iso)

  if (Number.isNaN(at.getTime())) {
    return null
  }
  const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
  const sameDay = new Date(now).toDateString() === at.toDateString()
  const days = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']

  return sameDay ? time : `${days[at.getDay()] ?? ''} ${time}`
}

const GLYPHS: Record<Exclude<GaugeStyle, 'natif'>, [string, string]> = {
  blocs: ['█', '░'],
  fin: ['━', '─'],
  points: ['●', '○'],
  carres: ['■', '□'],
}

/** A bar of `width` glyphs, filled to `percent`. */
export function bar(style: Exclude<GaugeStyle, 'natif'>, percent: number, width = 14): { full: string; empty: string } {
  const [on, off] = GLYPHS[style]
  const filled = Math.min(width, Math.max(0, Math.round((percent / 100) * width)))

  return { full: on.repeat(filled), empty: off.repeat(width - filled) }
}

export const GAUGE_LABELS: Record<GaugeStyle, string> = {
  natif: 'Barre',
  blocs: '█░ Blocs',
  fin: '━─ Trait',
  points: '●○ Points',
  carres: '■□ Carrés',
}

/** Lowercase, accents stripped: "Néon" and "neon" are one name. */
export const plain = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** The first line of a prompt, cut for a button. */
export const short = (text: string, max = 22) => {
  const line = text.split('\n')[0]?.trim() ?? ''

  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}
