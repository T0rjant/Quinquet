import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { GitSnap, Panel, Prefs, Profile, ProfilePrefs, ShortcutId, UsageSnap } from '../types'

export type $ = EngineInterface

export const SHORTCUTS: Record<ShortcutId, { label: string; text: string }> = {
  continuer: { label: 'Continuer', text: 'Continue.' },
  simplifier: { label: 'Plus simple', text: 'Explique-moi ça plus simplement, avec un exemple concret.' },
  resumer: { label: 'Résumer', text: "Résume ce qu'on a fait jusqu'ici en quelques points, puis dis-moi ce qu'il reste à faire." },
  verifier: { label: 'Vérifier', text: 'Relis ton dernier travail, vérifie que ça marche vraiment et corrige ce qui ne va pas.' },
  plan: { label: 'Faire un plan', text: 'Avant de toucher au code, propose-moi un plan court, étape par étape.' },
  tests: { label: 'Lancer les tests', text: 'Lance les tests du projet et corrige ce qui échoue.' },
}

export const SHORTCUT_ORDER = Object.keys(SHORTCUTS) as ShortcutId[]

/** A first start is plain: the app's own look and a light band, to discover step by step. */
export const DEFAULT_PREFS: Prefs = {
  theme: 'aucun',
  textSize: 'normal',
  band: 'complet',
  gauge: 'blocs',
  blocks: { mascotte: true, stats: true, raccourcis: true, git: true, favoris: true },
  stats: { contexte: true, limites: true, cout: true, cache: false, duree: false },
  alerts: { contexte: true, limites: true, cache: false },
  shortcuts: ['continuer', 'simplifier', 'resumer'],
  favorites: [],
}

export const MAX_FAVORITES = 8

const prefsAtom = atom({ plugin: 'quinquet', key: 'prefs' } as const, DEFAULT_PREFS, { shape: 'prefs-1' })
const usageAtom = atom({ plugin: 'quinquet', key: 'usage' } as const, null as UsageSnap | null, { shape: 'usage-2' })
const gitAtom = atom({ plugin: 'quinquet', key: 'git' } as const, null as GitSnap | null, { shape: 'git-1' })
const panelAtom = atom({ plugin: 'quinquet', key: 'panel' } as const, 'aucun' as Panel)
const nowAtom = atom({ plugin: 'quinquet', key: 'now' } as const, 0)
const startupAtom = atom({ plugin: 'quinquet', key: 'startup' } as const, null as string | null)
const profilesAtom = atom({ plugin: 'quinquet', key: 'profiles' } as const, [] as Profile[], { shape: 'profiles-1' })

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Copies each boolean of `saved` that `base` names; anything else keeps `base`. */
function flags<T extends Record<string, boolean>>(base: T, saved: unknown): T {
  const out = { ...base }

  if (isRecord(saved)) {
    for (const name of Object.keys(base) as (keyof T & string)[]) {
      const value = saved[name]

      if (typeof value === 'boolean') {
        out[name] = value as T[keyof T & string]
      }
    }
  }

  return out
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

/** Reads what the store holds, from this version or the first one, into whole prefs. */
export function cleanPrefs(saved: unknown, legacy: { theme?: unknown; band?: unknown } = {}): Prefs {
  const raw = isRecord(saved) ? saved : {}
  const d = DEFAULT_PREFS
  const shortcuts = Array.isArray(raw.shortcuts)
    ? raw.shortcuts.filter((id): id is ShortcutId => typeof id === 'string' && id in SHORTCUTS)
    : d.shortcuts
  const favorites = Array.isArray(raw.favorites)
    ? raw.favorites.filter((text): text is string => typeof text === 'string' && text.trim() !== '').slice(0, MAX_FAVORITES)
    : d.favorites

  return {
    theme: oneOf(raw.theme ?? legacy.theme, ['dev', 'encre', 'neon', 'sauge', 'ambre', 'glacier', 'focus', 'aucun'], d.theme),
    textSize: oneOf(raw.textSize, ['petit', 'normal', 'grand'], d.textSize),
    // A band the first version hid (it had no way back) comes back shown.
    band: oneOf(raw.band ?? (legacy.band === 'masque' ? undefined : legacy.band), ['complet', 'compact', 'masque'], d.band),
    gauge: oneOf(raw.gauge, ['natif', 'blocs', 'fin', 'points', 'carres'], d.gauge),
    blocks: flags(d.blocks, raw.blocks),
    stats: flags(d.stats, raw.stats),
    alerts: flags(d.alerts, raw.alerts),
    shortcuts: [...new Set(shortcuts)],
    favorites,
  }
}

export async function loadPrefs($: $): Promise<Prefs> {
  const saved = await $.store.get('prefs')

  if (saved !== undefined) {
    return cleanPrefs(saved)
  }

  // The first version kept the theme and the band mode under keys of their own.
  return cleanPrefs(undefined, { theme: await $.store.get('theme'), band: await $.store.get('band') })
}

/** Changes the prefs, redraws what reads them and keeps them for the next sessions. */
export async function changePrefs($: $, change: (prefs: Prefs) => Prefs): Promise<Prefs> {
  const next = await update($, prefsAtom, change)
  await $.store.set('prefs', next)

  return next
}

export function readPrefs($: $) {
  return read($, prefsAtom)
}

export function setPrefs($: $, prefs: Prefs) {
  return update($, prefsAtom, () => prefs)
}

export function readUsage($: $) {
  return read($, usageAtom)
}

export function setUsage($: $, usage: UsageSnap | null) {
  return update($, usageAtom, () => usage)
}

export function readGit($: $) {
  return read($, gitAtom)
}

export function setGit($: $, git: GitSnap | null) {
  return update($, gitAtom, () => git)
}

export function readPanel($: $) {
  return read($, panelAtom)
}

export function setPanel($: $, panel: Panel) {
  return update($, panelAtom, () => panel)
}

export async function togglePanel($: $) {
  const panel = await update($, panelAtom, open => (open === 'reglages' ? 'aucun' : 'reglages'))

  // Profiles saved in another session since this one began show up here too.
  if (panel === 'reglages') {
    await loadProfiles($)
    await loadStartup($)
  }

  return panel
}

export function readNow($: $) {
  return read($, nowAtom)
}

export function setNow($: $, now: number) {
  return update($, nowAtom, () => now)
}

// ---------- profiles ----------

export const MAX_PROFILES = 12

export const MAX_PROFILE_NAME = 24

const withoutFavorites = ({ favorites: _favorites, ...rest }: Prefs): ProfilePrefs => rest


/** True when `prefs` are what `profile` sets: that profile is the one in use. */
export const matches = (prefs: Prefs, profile: Profile) =>
  JSON.stringify(withoutFavorites(prefs)) === JSON.stringify(profile.prefs)

function cleanProfiles(saved: unknown): Profile[] {
  if (!Array.isArray(saved)) {
    return []
  }

  return saved
    .filter((p): p is { name: string; prefs: unknown } => isRecord(p) && typeof p.name === 'string' && p.name.trim() !== '')
    .map(p => ({ name: p.name.trim().slice(0, MAX_PROFILE_NAME), prefs: withoutFavorites(cleanPrefs(p.prefs)) }))
    .slice(0, MAX_PROFILES)
}

export async function loadProfiles($: $): Promise<Profile[]> {
  const list = cleanProfiles(await $.store.get('profiles'))

  // Write only a change, so the timer's look redraws nothing when nothing moved.
  if (JSON.stringify(list) !== JSON.stringify(await read($, profilesAtom))) {
    await update($, profilesAtom, () => list)
  }

  return list
}

export function readProfiles($: $) {
  return read($, profilesAtom)
}

/** Every profile the person saved, in the order they saved them. */
export async function allProfiles($: $): Promise<Profile[]> {
  return readProfiles($)
}

/** Saves the settings in use under `name`, replacing a profile of that name. */
/** "Profil 1", or the first number no profile uses yet. */
export function defaultProfileName(profiles: readonly Profile[]): string {
  const taken = new Set(profiles.map(p => p.name.toLowerCase()))
  let n = 1

  while (taken.has(`profil ${n}`)) {
    n += 1
  }

  return `Profil ${n}`
}

/** Saves the settings in use under `name` (or "Profil N" when blank), replacing a profile of that name. */
export async function saveProfile($: $, rawName: string): Promise<string> {
  const typed = rawName.trim().slice(0, MAX_PROFILE_NAME)
  const name = typed === '' ? defaultProfileName(cleanProfiles(await $.store.get('profiles'))) : typed

  const saved = cleanProfiles(await $.store.get('profiles'))
  const isNew = !saved.some(p => p.name.toLowerCase() === name.toLowerCase())

  if (isNew && saved.length >= MAX_PROFILES) {
    return `${MAX_PROFILES} profils au maximum : supprimes-en un d'abord.`
  }
  const profile: Profile = { name, prefs: withoutFavorites(await readPrefs($)) }
  const next = isNew ? [...saved, profile] : saved.map(p => (p.name.toLowerCase() === name.toLowerCase() ? profile : p))
  await $.store.set('profiles', next)
  await update($, profilesAtom, () => next)

  return isNew ? `Profil « ${name} » enregistré. Il est disponible dans toutes tes sessions.` : `Profil « ${name} » mis à jour.`
}

export async function deleteProfile($: $, name: string): Promise<string> {
  const saved = cleanProfiles(await $.store.get('profiles'))
  const next = saved.filter(p => p.name.toLowerCase() !== name.trim().toLowerCase())

  if (next.length === saved.length) {
    return `Aucun profil ne s'appelle « ${name} ».`
  }
  await $.store.set('profiles', next)
  await update($, profilesAtom, () => next)

  if ((await readStartup($))?.toLowerCase() === name.trim().toLowerCase()) {
    await setStartupProfile($, null)
  }

  return `Profil « ${name} » supprimé.`
}

// ---------- the profile every session starts with ----------

export async function loadStartup($: $): Promise<string | null> {
  const saved = await $.store.get('startupProfile')
  const name = typeof saved === 'string' && saved.trim() !== '' ? saved : null

  if (name !== (await read($, startupAtom))) {
    await update($, startupAtom, () => name)
  }

  return name
}

export function readStartup($: $) {
  return read($, startupAtom)
}

/** Names the profile new sessions start with, or none (they keep the last settings used). */
export async function setStartupProfile($: $, name: string | null) {
  if (name === null) {
    await $.store.delete('startupProfile')
  } else {
    await $.store.set('startupProfile', name)
  }
  await update($, startupAtom, () => name)
}

// ---------- keeping open sessions in step ----------

/**
 * Takes the settings another session saved since this one last looked.
 * Answers the new settings, and whether the look changed, or null when nothing did.
 */
export async function syncFromStore($: $): Promise<{ prefs: Prefs; isLookChanged: boolean } | null> {
  const saved = await $.store.get('prefs')

  if (saved === undefined) {
    return null
  }
  const theirs = cleanPrefs(saved)
  const ours = await readPrefs($)

  if (JSON.stringify(theirs) === JSON.stringify(ours)) {
    return null
  }
  await update($, prefsAtom, () => theirs)

  return { prefs: theirs, isLookChanged: theirs.theme !== ours.theme || theirs.textSize !== ours.textSize }
}
