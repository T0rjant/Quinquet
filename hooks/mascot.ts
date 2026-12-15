import type { UsageSnap } from '../types'
import { clockTime, limitName, limitRank } from './format'

/** How Quinquet feels, from the plan's limits first and the context second. */
export type Mood = 'attente' | 'calme' | 'occupe' | 'inquiet'

export type MascotState = { mood: Mood; line: string }

/** Reads the figures and answers the mood and the one line Quinquet says. */
export function mascotState(u: UsageSnap | null, now: number): MascotState {
  const limits = [...(u?.limits ?? [])].sort((x, y) => limitRank(x.kind) - limitRank(y.kind))
  const ctx = u?.ctxPercent ?? null

  if (limits.length === 0 && ctx === null) {
    return { mood: 'attente', line: "Salut ! J'attends les premiers chiffres." }
  }
  const worst = limits.reduce<(typeof limits)[number] | undefined>(
    (top, l) => (top === undefined || l.percentUsed > top.percentUsed ? l : top),
    undefined,
  )
  const say = (l: NonNullable<typeof worst>) => {
    const at = clockTime(l.resetsAt, now)

    return `${limitName(l.kind)} à ${Math.round(l.percentUsed)} %${at === null ? '' : `, réinit. ${at}`}`
  }

  if (worst !== undefined && worst.percentUsed >= 85) {
    return { mood: 'inquiet', line: `Doucement ! ${say(worst)}.` }
  }

  if (ctx !== null && ctx >= 85) {
    return { mood: 'inquiet', line: `Contexte à ${ctx} % : clique sur Compacter.` }
  }

  if (worst !== undefined && worst.percentUsed >= 60) {
    return { mood: 'occupe', line: `Ça chauffe : ${say(worst)}.` }
  }

  if (ctx !== null && ctx >= 60) {
    return { mood: 'occupe', line: `Le contexte se remplit (${ctx} %).` }
  }
  const first = limits[0]

  return { mood: 'calme', line: first === undefined ? 'Tout roule.' : `Tout roule. ${say(first)}.` }
}

const FLAME: Record<Mood, { color: string; core: string; speed: string }> = {
  attente: { color: '#a9b0ba', core: '#e6e9ee', speed: '2.4s' },
  calme: { color: '#f6b73c', core: '#fff1c2', speed: '1.6s' },
  occupe: { color: '#ff8a3d', core: '#ffd9a8', speed: '1s' },
  inquiet: { color: '#ff4d4f', core: '#ffc2c2', speed: '0.5s' },
}

const MOUTH: Record<Mood, string> = {
  attente: '<path d="M29 59 h6" stroke="#5b3a12" stroke-width="1.8" stroke-linecap="round"/>',
  calme: '<path d="M27.5 57.5 q4.5 4.5 9 0" fill="none" stroke="#5b3a12" stroke-width="1.8" stroke-linecap="round"/>',
  occupe: '<path d="M28 59 q4 -1.6 8 0" fill="none" stroke="#5b3a12" stroke-width="1.8" stroke-linecap="round"/>',
  inquiet: '<ellipse cx="32" cy="59" rx="2.4" ry="2.8" fill="#5b3a12"/>',
}

/** Quinquet: a small oil lamp with big eyes ("ouvrir ses quinquets"), drawn for a mood. */
export function mascotSvg(mood: Mood): string {
  const f = FLAME[mood]
  const sleepy = mood === 'attente'
  const eye = (cx: number) =>
    `<ellipse cx="${cx}" cy="51" rx="5.2" ry="${sleepy ? 2.4 : 5.6}" fill="#fff">` +
    (sleepy ? '' : '<animate attributeName="ry" values="5.6;5.6;0.5;5.6" keyTimes="0;0.93;0.96;1" dur="4.5s" repeatCount="indefinite"/>') +
    '</ellipse>' +
    `<ellipse cx="${cx + (mood === 'inquiet' ? 0 : 0.8)}" cy="${sleepy ? 51.8 : 51.6}" rx="2.6" ry="${sleepy ? 1.4 : 2.9}" fill="#1d2430">` +
    (sleepy ? '' : '<animate attributeName="ry" values="2.9;2.9;0.3;2.9" keyTimes="0;0.93;0.96;1" dur="4.5s" repeatCount="indefinite"/>') +
    '</ellipse>'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72" width="56" height="63">
<defs>
<radialGradient id="q-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${f.color}" stop-opacity="0.55"/><stop offset="1" stop-color="${f.color}" stop-opacity="0"/></radialGradient>
<linearGradient id="q-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c45a"/><stop offset="1" stop-color="#c98a1e"/></linearGradient>
</defs>
<circle cx="32" cy="18" r="17" fill="url(#q-glow)"><animate attributeName="r" values="15;18;15" dur="${f.speed}" repeatCount="indefinite"/></circle>
<path fill="${f.color}" d="M32 5 C37 12 39 16 39 20 C39 25 36 28 32 28 C28 28 25 25 25 20 C25 16 27 12 32 5 Z">
<animate attributeName="d" dur="${f.speed}" repeatCount="indefinite" values="M32 5 C37 12 39 16 39 20 C39 25 36 28 32 28 C28 28 25 25 25 20 C25 16 27 12 32 5 Z;M31 4 C36 11 39 16 38.5 20 C38.5 25 36 28 32 28 C28 28 25.5 25 25.5 20 C25.5 15 28 11 31 4 Z;M32 5 C37 12 39 16 39 20 C39 25 36 28 32 28 C28 28 25 25 25 20 C25 16 27 12 32 5 Z"/>
</path>
<path fill="${f.core}" d="M32 14 C34.5 18 35.5 20 35.5 22 C35.5 24.5 34 26 32 26 C30 26 28.5 24.5 28.5 22 C28.5 20 29.5 18 32 14 Z"/>
<rect x="21" y="17" width="22" height="25" rx="9" fill="#ffffff" fill-opacity="0.08" stroke="#9aa3ad" stroke-width="1.6"/>
<rect x="18" y="39" width="28" height="4" rx="2" fill="#a8741a"/>
<rect x="11" y="42" width="42" height="24" rx="12" fill="url(#q-brass)" stroke="#a8741a" stroke-width="1.4"/>
${eye(25)}${eye(39)}
<circle cx="18.5" cy="58" r="2.6" fill="#ff8f8f" fill-opacity="0.45"/><circle cx="45.5" cy="58" r="2.6" fill="#ff8f8f" fill-opacity="0.45"/>
${MOUTH[mood]}
<rect x="21" y="65" width="22" height="5" rx="2.5" fill="#a8741a"/>
</svg>`
}

/** What Quinquet says in its own small frame, where a long line has no room. */
export const SHORT_LINES: Record<Mood, string> = {
  attente: 'Salut !',
  calme: 'Tout roule',
  occupe: 'Ça chauffe',
  inquiet: 'Doucement',
}

/**
 * The lamp in pixels, for where the app draws text alone: two pixel rows to a
 * line of half blocks. F flame, C its core, G glass, B brass, D dark brass,
 * W eye, P pupil, M mouth, K cheek, . nothing.
 */
const LAMP = [
  '.....FF.....',
  '....FCCF....',
  '...FCCCCF...',
  '..G.FCCF.G..',
  '..G..FF..G..',
  '..GGGGGGGG..',
  '...DDDDDD...',
  '.BBBBBBBBBB.',
  'BBWWBBBBWWBB',
  'BBWPBBBBWPBB',
  'BKBBBBBBBBKB',
  'BBBBBMMBBBBB',
  '.BBBBBBBBBB.',
  '...DDDDDD...',
]

const FACE_ROWS: Record<Mood, Record<number, string>> = {
  attente: { 8: 'BBBBBBBBBBBB', 9: 'BBWWBBBBWWBB' },
  calme: { 10: 'BKBMBBBBMBKB', 11: 'BBBBMMMMBBBB' },
  occupe: { 11: 'BBBBMMMMBBBB' },
  inquiet: { 9: 'BBPWBBBBWPBB', 10: 'BKBBBMMBBBKB', 11: 'BBBBBMMBBBBB' },
}

export function lampPixels(mood: Mood): string[] {
  return LAMP.map((row, index) => FACE_ROWS[mood][index] ?? row)
}

export function lampColor(mood: Mood, pixel: string): string | null {
  const f = FLAME[mood]
  const colors: Record<string, string> = {
    F: f.color,
    C: f.core,
    G: '#9aa3ad',
    B: '#e3a93c',
    D: '#a8741a',
    W: '#ffffff',
    P: '#1d2430',
    M: '#5b3a12',
    K: '#f0958a',
  }

  return colors[pixel] ?? null
}

/** One line of half blocks: each cell's top pixel as the glyph, its bottom one as the background. */
export type LampCell = { glyph: string; color?: string; background?: string }

export function lampLines(mood: Mood): LampCell[][] {
  const rows = lampPixels(mood)
  const lines: LampCell[][] = []

  for (let r = 0; r < rows.length; r += 2) {
    const top = rows[r]!
    const bottom = rows[r + 1] ?? '.'.repeat(top.length)
    lines.push(
      [...top].map((pixel, c) => {
        const up = lampColor(mood, pixel)
        const down = lampColor(mood, bottom[c]!)

        if (up === null && down === null) {
          return { glyph: ' ' }
        }

        if (up === null) {
          return { glyph: '▄', color: down! }
        }

        return down === null ? { glyph: '▀', color: up } : { glyph: '▀', color: up, background: down }
      }),
    )
  }

  return lines
}
