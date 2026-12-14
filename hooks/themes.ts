import type { ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import type { TextSize, ThemeId } from '../types'
import { makeColors } from './make-colors.js'

type Built = { look: ThemeSetArgs; problems: string[] }

type ThemeDef = {
  label: string
  blurb: string
  build: () => Built
}

// A slow synthwave horizon: two glows in the corners, a ridge, and a floor
// grid that runs towards the viewer at about 10 points a second.
export const NEON_SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07050f"/><stop offset="0.6" stop-color="#120a26"/><stop offset="1" stop-color="#240c36"/></linearGradient>
<radialGradient id="gm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e879f9" stop-opacity="0.32"/><stop offset="1" stop-color="#e879f9" stop-opacity="0"/></radialGradient>
<radialGradient id="gc" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#22d3ee" stop-opacity="0.22"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120a26" stop-opacity="1"/><stop offset="0.45" stop-color="#120a26" stop-opacity="0"/></linearGradient>
<clipPath id="floor"><rect x="0" y="650" width="1600" height="350"/></clipPath>
</defs>
<style>
.drift{animation:drift 45s ease-in-out infinite alternate}
.drift2{animation:drift2 60s ease-in-out infinite alternate}
.run{animation:run 6s linear infinite}
.breathe{animation:breathe 14s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(0px,0px)}to{transform:translate(-90px,40px)}}
@keyframes drift2{from{transform:translate(0px,0px)}to{transform:translate(70px,-30px)}}
@keyframes run{from{transform:translateY(0px)}to{transform:translateY(50px)}}
@keyframes breathe{from{opacity:0.55}to{opacity:0.85}}
</style>
<rect width="1600" height="1000" fill="url(#sky)"/>
<g class="drift"><circle cx="1380" cy="600" r="420" fill="url(#gm)"/></g>
<g class="drift2"><circle cx="180" cy="220" r="360" fill="url(#gc)"/></g>
<path d="M0 650 L140 600 L260 628 L400 570 L520 616 L640 596 L760 640 L1600 640 L1600 650 Z" fill="#0d0820"/>
<path d="M900 650 L1020 590 L1130 622 L1260 560 L1380 610 L1490 580 L1600 612 L1600 650 Z" fill="#100a24"/>
<line x1="0" y1="650" x2="1600" y2="650" stroke="#e879f9" stroke-opacity="0.55" stroke-width="2" class="breathe"/>
<g clip-path="url(#floor)" stroke="#a855f7" stroke-opacity="0.28" stroke-width="1.5">
<g class="run">
<line x1="0" y1="600" x2="1600" y2="600"/><line x1="0" y1="650" x2="1600" y2="650"/><line x1="0" y1="700" x2="1600" y2="700"/><line x1="0" y1="750" x2="1600" y2="750"/><line x1="0" y1="800" x2="1600" y2="800"/><line x1="0" y1="850" x2="1600" y2="850"/><line x1="0" y1="900" x2="1600" y2="900"/><line x1="0" y1="950" x2="1600" y2="950"/><line x1="0" y1="1000" x2="1600" y2="1000"/>
</g>
<line x1="800" y1="650" x2="-1600" y2="1000"/><line x1="800" y1="650" x2="-900" y2="1000"/><line x1="800" y1="650" x2="-300" y2="1000"/><line x1="800" y1="650" x2="200" y2="1000"/><line x1="800" y1="650" x2="600" y2="1000"/><line x1="800" y1="650" x2="1000" y2="1000"/><line x1="800" y1="650" x2="1400" y2="1000"/><line x1="800" y1="650" x2="1900" y2="1000"/><line x1="800" y1="650" x2="2500" y2="1000"/><line x1="800" y1="650" x2="3200" y2="1000"/>
</g>
<rect x="0" y="650" width="1600" height="350" fill="url(#fade)"/>
</svg>`

const soft = (color: string) => ({ y: 2, blur: 10, color: color as `#${string}` })

function encre(): Built {
  const { theme, problems } = makeColors({
    label: 'Encre',
    roles: { accent: '#2c4a8a', danger: '#b03a2e', success: '#3f7a3a', warning: '#a8690f', pro: '#7a4f9a' },
    light: {
      gray: {
        anchors: {
          'surface-0': '#f1eadc',
          'surface-1': '#f6f0e5',
          'surface-2': '#fbf8f1',
          'text-primary': '#1f1b16',
          'text-secondary': '#4a4238',
          'text-muted': '#665c4f',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#15171e',
          'surface-1': '#1b1e27',
          'surface-2': '#222631',
          'surface-3': '#292e3a',
          'text-primary': '#ede7da',
          'text-secondary': '#cac3b5',
          'text-muted': '#a59e90',
        },
      },
    },
  })

  return {
    problems,
    look: {
      colors: theme,
      style: {
        Text: { fontFamily: ['serif'], fontSize: 16, lineHeight: 27 },
        Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 0 },
        UserMessage: {
          backgroundColor: 'surface-2',
          borderColor: 'border-accent',
          borderWidth: 1,
          radius: [2, 12, 12, 12],
          paddingX: 16,
          paddingY: 12,
          shadow: soft('#00000014'),
        },
        ToolUse: { fontFamily: ['mono'], color: 'text-secondary', radius: 6, paddingX: 8 },
      },
      sound: {
        cues: { done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12, gain: 0.25 }] } },
      },
    },
  }
}

function neon(): Built {
  const { theme, problems } = makeColors({
    label: 'Neon nocturne',
    only: 'dark',
    roles: { accent: '#22d3ee', danger: '#fb7185', success: '#4ade80', warning: '#facc15', pro: '#e879f9' },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#0b0814',
          'surface-1': '#120e1f',
          'surface-2': '#18132a',
          'surface-3': '#1d1731',
          'text-primary': '#f3eeff',
          'text-secondary': '#cdc3ea',
          'text-muted': '#a196c4',
        },
      },
    },
  })
  const card: ThemeMessageRule = {
    backgroundColor: 'surface-1',
    borderColor: 'border',
    borderWidth: 1,
    radius: 14,
    paddingX: 16,
    paddingY: 12,
  }

  return {
    problems,
    look: {
      colors: theme,
      overrideColorScheme: 'dark',
      backdrop: { scene: 'quinquet-neon', glass: { blur: 20, tint: '#0b0814', opacity: 0.7 } },
      style: {
        Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
        Heading: { fontWeight: 'bold', letterSpacing: 1 },
        UserMessage: {
          ...card,
          backgroundColor: 'surface-2',
          borderColor: 'border-accent',
          shadow: { blur: 22, color: '#22d3ee40' },
        },
        AssistantMessage: card,
        ToolUse: { fontFamily: ['mono'], color: 'text-secondary', backgroundColor: 'surface-1', radius: 8, paddingX: 10 },
      },
      sound: {
        cues: {
          done: { layers: [{ wave: 'triangle', notes: ['A4', 'E5', 'A5'], step: 0.07, gain: 0.22, release: 0.5 }] },
          send: { layers: [{ wave: 'sine', notes: ['E6'], gain: 0.12, release: 0.15 }] },
        },
      },
    },
  }
}

function sauge(): Built {
  const { theme, problems } = makeColors({
    label: 'Sauge',
    roles: { accent: '#4f7d6a', danger: '#b4513f', success: '#4a8a4f', warning: '#b07d1a', pro: '#6e6aa8' },
    light: {
      gray: {
        anchors: {
          'surface-0': '#e7ede6',
          'surface-1': '#eef3ed',
          'surface-2': '#f7faf6',
          'text-primary': '#1a251f',
          'text-secondary': '#3d4c43',
          'text-muted': '#56665c',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#131916',
          'surface-1': '#19211d',
          'surface-2': '#1f2924',
          'surface-3': '#25302a',
          'text-primary': '#e6efe9',
          'text-secondary': '#bfcdc5',
          'text-muted': '#98a89f',
        },
      },
    },
  })

  return {
    problems,
    look: {
      colors: theme,
      backdrop: { gradient: { shape: 'radial', stops: ['surface-2', 'surface-0'] } },
      style: {
        Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 25 },
        UserMessage: {
          backgroundColor: 'surface-2',
          radius: 20,
          paddingX: 18,
          paddingY: 12,
          shadow: soft('#0000001a'),
        },
        AssistantMessage: { backgroundColor: 'surface-1', radius: 20, paddingX: 18, paddingY: 14 },
        ToolUse: { backgroundColor: 'surface-1', radius: 12, paddingX: 10 },
      },
      sound: {
        cues: { done: { layers: [{ wave: 'sine', notes: ['G4', 'D5'], step: 0.18, gain: 0.2, release: 0.9 }] } },
      },
    },
  }
}

function ambre(): Built {
  const { theme, problems } = makeColors({
    label: 'Terminal ambre',
    only: 'dark',
    roles: { accent: '#ffb000', danger: '#ff6a4d', success: '#a3d14a', warning: '#ffd166', pro: '#d59cff' },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#0e0a05',
          'surface-1': '#140f08',
          'surface-2': '#1a140b',
          'surface-3': '#20180e',
          'text-primary': '#ffd28a',
          'text-secondary': '#e3b468',
          'text-muted': '#bf914c',
        },
      },
    },
  })
  const block: ThemeMessageRule = { radius: 0, paddingX: 14, paddingY: 10 }

  return {
    problems,
    look: {
      colors: theme,
      overrideColorScheme: 'dark',
      // Faint scanlines, one line every 4 points.
      backdrop: {
        vector: {
          viewBox: [4, 4],
          size: [4, 4],
          repeat: true,
          paths: [
            { d: 'M0 0H4V4H0Z', color: '#0e0a05' },
            { d: 'M0 0H4V1H0Z', color: '#17110a' },
          ],
        },
      },
      style: {
        Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 22 },
        Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 2 },
        UserMessage: { ...block, backgroundColor: 'surface-2', borderColor: 'border-accent', borderWidth: 1 },
        AssistantMessage: { ...block, backgroundColor: 'surface-0' },
        ToolUse: { fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 0, paddingX: 10 },
      },
      sound: {
        cues: {
          done: { layers: [{ wave: 'square', notes: ['C5', 'G5'], step: 0.06, gain: 0.12, release: 0.08 }] },
          tool: { layers: [{ wave: 'white', gain: 0.05, release: 0.02 }] },
        },
      },
    },
  }
}

function glacier(): Built {
  const { theme, problems } = makeColors({
    label: 'Glacier',
    roles: { accent: '#2b7bd6', danger: '#c8414b', success: '#2f8f6a', warning: '#b7791f', pro: '#7357c9' },
    light: {
      gray: {
        anchors: {
          'surface-0': '#e6edf5',
          'surface-1': '#eef3f9',
          'surface-2': '#f8fafd',
          'text-primary': '#12202e',
          'text-secondary': '#34465a',
          'text-muted': '#506276',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#0d131b',
          'surface-1': '#131b25',
          'surface-2': '#19232f',
          'surface-3': '#1f2a38',
          'text-primary': '#e8f0f8',
          'text-secondary': '#bccadb',
          'text-muted': '#94a5b8',
        },
      },
    },
  })
  const card: ThemeMessageRule = {
    backgroundColor: 'surface-1',
    borderColor: 'border',
    borderWidth: 1,
    radius: 16,
    paddingX: 18,
    paddingY: 14,
  }

  return {
    problems,
    look: {
      colors: theme,
      backdrop: { gradient: { angle: 160, stops: ['surface-2', 'surface-0', 'surface-1'] } },
      style: {
        Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 25 },
        Heading: { fontWeight: 'semibold', letterSpacing: 0 },
        UserMessage: { ...card, backgroundColor: 'surface-2', borderColor: 'border-accent', shadow: { y: 4, blur: 16, color: '#0b1a2b26' } },
        AssistantMessage: card,
        ToolUse: { backgroundColor: 'surface-2', radius: 10, paddingX: 10 },
      },
      sound: {
        cues: { done: { layers: [{ wave: 'bell', notes: ['C6', 'G6'], step: 0.09, gain: 0.18, release: 1.2 }] } },
      },
    },
  }
}

function dev(): Built {
  const { theme, problems } = makeColors({
    label: 'Dev',
    roles: { accent: '#2fd18b', danger: '#f0616d', success: '#5fcf6a', warning: '#e5a73b', pro: '#a78bfa' },
    light: {
      gray: {
        anchors: {
          'surface-0': '#eceff3',
          'surface-1': '#f3f5f8',
          'surface-2': '#fbfcfd',
          'text-primary': '#111820',
          'text-secondary': '#36424f',
          'text-muted': '#52606e',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#0c1015',
          'surface-1': '#11161d',
          'surface-2': '#161d26',
          'surface-3': '#1b232e',
          'text-primary': '#e3eaf2',
          'text-secondary': '#b5c1ce',
          'text-muted': '#8b99a8',
        },
      },
    },
  })

  return {
    problems,
    look: {
      colors: theme,
      // A faint dot grid, like graph paper for code: one dot every 24 points.
      backdrop: {
        vector: {
          viewBox: 24,
          size: [24, 24],
          repeat: true,
          paths: [
            { d: 'M0 0H24V24H0Z', color: 'surface-0' },
            { d: 'M11 11H13V13H11Z', color: 'border' },
          ],
        },
      },
      style: {
        Text: { fontFamily: ['sans'], fontSize: 14, lineHeight: 22 },
        Heading: { fontFamily: ['mono'], fontWeight: 'semibold', letterSpacing: 0 },
        // Your messages read like a command typed at a prompt.
        UserMessage: {
          fontFamily: ['mono'],
          backgroundColor: 'surface-2',
          borderColor: 'border-accent',
          borderWidth: 1,
          radius: [2, 8, 8, 2],
          paddingX: 14,
          paddingY: 10,
        },
        AssistantMessage: { backgroundColor: 'surface-1', radius: 8, paddingX: 16, paddingY: 12 },
        ToolUse: { fontFamily: ['mono'], color: 'text-secondary', backgroundColor: 'surface-2', radius: 6, paddingX: 10 },
      },
      sound: {
        cues: {
          send: { layers: [{ wave: 'sine', notes: ['A5'], gain: 0.1, release: 0.06 }] },
          done: { layers: [{ wave: 'triangle', notes: ['D5', 'A5'], step: 0.08, gain: 0.18, release: 0.35 }] },
          error: { layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.12, gain: 0.16, release: 0.3 }] },
        },
      },
    },
  }
}

function focus(): Built {
  const { theme, problems } = makeColors({
    label: 'Focus',
    contrast: 'more',
    roles: { accent: '#1f6feb', danger: '#d1242f', success: '#1a7f37', warning: '#9a6700', pro: '#8250df' },
    light: {
      gray: {
        anchors: {
          'surface-0': '#f4f4f4',
          'surface-1': '#fafafa',
          'surface-2': '#ffffff',
          'text-primary': '#0a0a0a',
          'text-secondary': '#303030',
          'text-muted': '#505050',
        },
      },
    },
    dark: {
      gray: {
        anchors: {
          'surface-0': '#000000',
          'surface-1': '#0b0b0b',
          'surface-2': '#141414',
          'surface-3': '#1b1b1b',
          'text-primary': '#ffffff',
          'text-secondary': '#d6d6d6',
          'text-muted': '#a6a6a6',
        },
      },
    },
  })

  return {
    problems,
    look: {
      colors: theme,
      style: {
        Text: { fontFamily: ['sans'], fontSize: 15, lineHeight: 24 },
        Heading: { fontWeight: 'bold' },
        UserMessage: {
          backgroundColor: 'surface-2',
          borderColor: 'border-strong',
          borderWidth: 1,
          radius: 0,
          paddingX: 14,
          paddingY: 10,
        },
        ToolUse: { fontFamily: ['mono'], color: 'text-secondary', radius: 0, paddingX: 6 },
      },
    },
  }
}

export const ORDER: readonly ThemeId[] = ['dev', 'encre', 'neon', 'sauge', 'ambre', 'glacier', 'focus']

export const THEMES: Record<ThemeId, ThemeDef> = {
  dev: { label: 'Dev', blurb: 'graphite et vert menthe, grille de points, tes messages en police de code, dense et net', build: dev },
  encre: { label: 'Encre', blurb: 'papier crème le jour, encre bleue la nuit, texte en serif pour lire longtemps', build: encre },
  neon: { label: 'Néon', blurb: 'nuit violette, horizon animé, bulles lumineuses cyan (sombre uniquement)', build: neon },
  sauge: { label: 'Sauge', blurb: 'vert doux et calme, bulles très arrondies, fond en halo', build: sauge },
  ambre: { label: 'Ambre', blurb: 'vieux terminal ambre, tout en monospace, lignes de balayage (sombre uniquement)', build: ambre },
  glacier: { label: 'Glacier', blurb: 'bleu froid, cartes nettes avec ombre, dégradé en fond', build: glacier },
  focus: { label: 'Focus', blurb: 'noir et blanc à fort contraste, zéro décor, pour se concentrer', build: focus },
}

const built = new Map<string, Built>()

const SIZE_STEP: Record<TextSize, number> = { petit: -2, normal: 0, grand: 3 }

/** The theme's message text, made smaller or larger; its line height follows. */
function sized(look: ThemeSetArgs, size: TextSize): ThemeSetArgs {
  const step = SIZE_STEP[size]

  if (step === 0) {
    return look
  }
  const text = look.style?.Text ?? {}
  const fontSize = Math.min(28, Math.max(11, (text.fontSize ?? 15) + step))
  const lineHeight = Math.min(48, Math.max(fontSize, Math.round((text.lineHeight ?? 24) + step * 1.6)))

  return { ...look, style: { ...look.style, Text: { ...text, fontSize, lineHeight } } }
}

/** The look for a theme at a text size, built once per module load. */
export function lookOf(id: ThemeId, size: TextSize = 'normal'): Built {
  const key = `${id}:${size}`
  const known = built.get(key)

  if (known !== undefined) {
    return known
  }
  const base = THEMES[id].build()
  const made = { problems: base.problems, look: sized(base.look, size) }
  built.set(key, made)

  return made
}
