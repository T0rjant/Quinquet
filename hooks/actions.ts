import type { RenderSurface } from 'claude-code'

import type { Prefs } from '../types'
import { applyTheme } from './look'
import { allProfiles, changePrefs, setPanel, type $ } from './state'
import { ORDER } from './themes'

/** Puts `text` in the message box without sending it, after what is already typed. */
export async function fillPrompt($: $, text: string) {
  const box = await $.prompt.read()
  const isEmpty = box.text.trim() === ''
  const result = await $.prompt.fill(isEmpty ? { text, mode: 'replace' } : { text: `\n${text}`, mode: 'append' })

  if (!result.isFilled) {
    $.ui.toast("Impossible d'écrire dans la barre de saisie pour l'instant.")
  }
}

export async function copyLastAnswer($: $, surface: RenderSurface) {
  const messages = await $.session.messages()
  const last = [...messages].reverse().find(m => m.role === 'assistant' && m.text.trim() !== '')

  if (last === undefined) {
    $.ui.toast('Pas encore de réponse à copier.')

    return
  }
  const copied = await $.ui.copy({ text: last.text, surface })
  $.ui.toast(copied.isCopied ? 'Dernière réponse copiée.' : "La copie n'a pas pu se faire.")
}

export async function compact($: $) {
  $.ui.toast('Compactage de la conversation...')
  await $.command.run({ command: 'compact' })
}

export async function setTheme($: $, theme: Prefs['theme']) {
  const prefs = await changePrefs($, p => ({ ...p, theme }))

  return applyTheme($, prefs)
}

export async function nextTheme($: $, current: Prefs['theme']) {
  const at = current === 'aucun' ? -1 : ORDER.indexOf(current)

  return setTheme($, ORDER[(at + 1) % ORDER.length] ?? 'encre')
}

export async function setTextSize($: $, textSize: Prefs['textSize']) {
  const prefs = await changePrefs($, p => ({ ...p, textSize }))

  return applyTheme($, prefs)
}

export async function closePanel($: $) {
  await setPanel($, 'aucun')
}

/** Puts a profile's settings in place, keeping the person's favourites, and paints its theme. */
export async function useProfile($: $, name: string): Promise<string> {
  const profile = (await allProfiles($)).find(p => p.name.toLowerCase() === name.trim().toLowerCase())

  if (profile === undefined) {
    return `Aucun profil ne s'appelle « ${name} ».`
  }
  const prefs = await changePrefs($, p => ({ ...profile.prefs, favorites: p.favorites }))
  await applyTheme($, prefs)

  return `Profil « ${profile.name} » chargé.`
}
