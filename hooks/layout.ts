import type { Layout, ModuleId } from '../types'

/** Every module the band can show, with the name the settings give it. */
export const MODULES: Record<ModuleId, string> = {
  limite5h: 'Limite 5 h',
  limiteHebdo: 'Limite hebdo',
  contexte: 'Contexte',
  cout: 'Coût',
  cache: 'Cache',
  session: 'Session',
  raccourcis: 'Raccourcis',
  favoris: 'Favoris',
  git: 'Git',
  outils: 'Thème et réglages',
}

export const MODULE_IDS = Object.keys(MODULES) as ModuleId[]

/** The one module that never leaves: it holds the way back to the settings. */
export const FIXED: ModuleId = 'outils'

export const MAX_ROWS = 6

/** A first start shows everything, the person takes away what they do not want. */
export const DEFAULT_LAYOUT: Layout = [
  ['limite5h', 'limiteHebdo', 'contexte'],
  ['cout', 'cache', 'session'],
  ['raccourcis', 'favoris', 'outils'],
  ['git'],
]

export type Direction = 'gauche' | 'droite' | 'haut' | 'bas'

const copy = (layout: Layout): ModuleId[][] => layout.map(row => [...row])

const prune = (rows: ModuleId[][]): Layout => rows.filter(row => row.length > 0)

export function hasModule(layout: Layout, id: ModuleId) {
  return layout.some(row => row.includes(id))
}

export function placeOf(layout: Layout, id: ModuleId): { row: number; at: number } | null {
  for (let row = 0; row < layout.length; row += 1) {
    const at = layout[row]!.indexOf(id)

    if (at >= 0) {
      return { row, at }
    }
  }

  return null
}

/** Modules taken off the band, in the settings' order, ready to be put back. */
export function removedModules(layout: Layout): ModuleId[] {
  return MODULE_IDS.filter(id => !hasModule(layout, id))
}

/**
 * Reads a stored layout: unknown or repeated modules dropped, empty rows gone,
 * at most MAX_ROWS rows, and the settings' buttons always somewhere.
 */
export function cleanLayout(saved: unknown): Layout | null {
  if (!Array.isArray(saved)) {
    return null
  }
  const seen = new Set<ModuleId>()
  const rows: ModuleId[][] = []

  for (const row of saved) {
    if (!Array.isArray(row)) {
      continue
    }
    const ids = row.filter((id): id is ModuleId => typeof id === 'string' && id in MODULES && !seen.has(id as ModuleId))
    ids.forEach(id => seen.add(id))
    rows.push(ids)
  }
  const out = prune(rows).slice(0, MAX_ROWS)

  if (!hasModule(out, FIXED)) {
    if (out.length === 0) {
      out.push([])
    }
    out[out.length - 1] = [...out[out.length - 1]!, FIXED]
  }

  return out
}

/**
 * Moves one module a step. Left and right move it along its row, and past the
 * row's end onto the next or previous row; up and down move it to the row above
 * or below, opening a new row at the top or bottom when there is none.
 */
export function moveModule(layout: Layout, id: ModuleId, direction: Direction): Layout {
  const place = placeOf(layout, id)

  if (place === null) {
    return layout
  }
  const rows = copy(layout)
  const row = rows[place.row]!
  const { at } = place

  if (direction === 'gauche' || direction === 'droite') {
    const step = direction === 'gauche' ? -1 : 1
    const to = at + step

    if (to >= 0 && to < row.length) {
      row[at] = row[to]!
      row[to] = id

      return rows
    }
    const other = rows[place.row + step]

    if (other === undefined) {
      return layout
    }
    row.splice(at, 1)

    if (step < 0) {
      other.push(id)
    } else {
      other.unshift(id)
    }

    return prune(rows)
  }
  const step = direction === 'haut' ? -1 : 1
  const target = place.row + step
  row.splice(at, 1)

  if (target < 0 || target >= rows.length) {
    // Alone on the first or last row, it is already as far as it goes.
    if (row.length === 0 || rows.length >= MAX_ROWS) {
      return layout
    }

    return step < 0 ? [[id], ...rows] : [...rows, [id]]
  }
  const other = rows[target]!
  other.splice(Math.min(at, other.length), 0, id)

  return prune(rows)
}

export function removeModule(layout: Layout, id: ModuleId): Layout {
  if (id === FIXED) {
    return layout
  }

  return prune(layout.map(row => row.filter(one => one !== id)))
}

/** Puts a module back on the row it starts on, before the settings' buttons if they are there. */
export function addModule(layout: Layout, id: ModuleId): Layout {
  if (hasModule(layout, id)) {
    return layout
  }
  const rows = copy(layout)
  const home = DEFAULT_LAYOUT.findIndex(row => row.includes(id))
  const index = Math.min(Math.max(home, 0), rows.length - 1)
  const row = rows[index]!
  const fixedAt = row.indexOf(FIXED)

  if (fixedAt >= 0) {
    row.splice(fixedAt, 0, id)
  } else {
    row.push(id)
  }

  return rows
}
