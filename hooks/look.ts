import type { Prefs } from '../types'
import type { $ } from './state'
import { lookOf, THEMES } from './themes'

/** Sets the look, dropping sound, then style, then backdrop where a build refuses them. */
export async function applyTheme($: $, prefs: Pick<Prefs, 'theme' | 'textSize'>): Promise<string> {
  const choice = prefs.theme

  if (choice === 'aucun') {
    await $.theme.clear()

    return "Thème d'origine de l'app rétabli."
  }
  const { look, problems } = lookOf(choice, prefs.textSize)
  const blocker = problems.find(line => line.startsWith("Desktop won't paint"))

  if (blocker !== undefined) {
    $.ui.log(`quinquet (${choice}): ${blocker}`)
  }
  const { sound: _sound, ...noSound } = look
  const { style: _style, ...noStyle } = noSound
  const { backdrop: _backdrop, ...colorsOnly } = noStyle

  for (const attempt of [look, noSound, noStyle, colorsOnly]) {
    try {
      const result = await $.theme.set(attempt)

      return result.isDrawn
        ? `Thème ${THEMES[choice].label} appliqué.`
        : `Thème ${THEMES[choice].label} enregistré (${result.reason}).`
    } catch (error) {
      $.ui.log(`quinquet (${choice}): ${String(error)}`)
    }
  }

  return `Le thème ${THEMES[choice].label} n'a pas pu être appliqué : voir le journal.`
}
