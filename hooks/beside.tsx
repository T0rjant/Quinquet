import type { ResolveInput } from 'claude-code'

import { ART, ART_HEIGHT, ART_WIDTH } from './lamp-art'
import { lampLines, mascotState, SHORT_LINES } from './mascot'
import { readNow, readUsage, type $ } from './state'

/**
 * The lamp's room in cells, 6 across and 4 down. A line is about twice as tall
 * as a column is wide, so the picture, 42 by 66, takes 4.65 columns by 3.6
 * lines of it: its pixels come out square, with a little air under it.
 */
const LAMP_COLUMNS = 6
const LAMP_ROWS = 4
const ART_COLUMNS = 4.65
const ART_ROWS = 3.6
const INSET_X = (LAMP_COLUMNS - ART_COLUMNS) / 2
const INSET_Y = 0.15
const PX_ACROSS = ART_COLUMNS / ART_WIDTH
const PX_DOWN = ART_ROWS / ART_HEIGHT

/**
 * The bubble's size in cells: on the desktop, whose border is thin, the lamp and
 * its word in 12 by 7; on the terminal, whose half-block lamp is 12 by 7 and whose
 * border takes a cell, 14 by 10. Its point, one column, juts out on its left
 * towards the band, and the whole starts half a column right of the prompt, which
 * leaves the gutter a margin on its right.
 */
const BUBBLE = { desktop: { columns: 12, rows: 7 }, terminal: { columns: 14, rows: 10 } }
const POINT_COLUMNS = 1
const POINT_AT_ROW = 3

/** The point in four steps, from the bubble out: each a quarter column, each shorter. */
const POINT_STEPS = [1, 0.75, 0.5, 0.25]

/**
 * Quinquet in a small speech bubble of its own, just right of the band and
 * outside it, its point towards the band. The cell takes no room: the bubble
 * floats from it, its top level with the top of the band. Beside the message box the app draws no picture, so the lamp is
 * drawn in coloured blocks: on the desktop, the picture of the README cut into
 * rectangles of one colour, placed to the part of a cell, which leaves no gap
 * between lines; on the terminal, a coarser lamp in half blocks.
 */
export async function drawBeside($: $, e: ResolveInput<'BesidePrompt'>) {
  const { Box, Text } = $.ui.resolve(e)
  const u = await readUsage($)
  const tick = await readNow($)
  const now = tick > 0 ? tick : await $.clock.now()
  const { mood } = mascotState(u, now)

  const lamp =
    e.surface === 'terminal' ? (
      <Box flexDirection="column">
        {lampLines(mood).map((cells, line) => (
          <Text key={`lamp-${line}`}>
            {cells.map((cell, at) =>
              cell.color === undefined ? (
                ' '
              ) : (
                <Text key={`px-${line}-${at}`} color={cell.color} {...(cell.background === undefined ? {} : { backgroundColor: cell.background })}>
                  {cell.glyph}
                </Text>
              ),
            )}
          </Text>
        ))}
      </Box>
    ) : (
      <Box key="lamp" position="relative" width={LAMP_COLUMNS} height={LAMP_ROWS}>
        {artRects(mood).map(r => (
          <Box
            key={`px-${r.y}-${r.x}`}
            position="absolute"
            top={INSET_Y + r.y * PX_DOWN}
            bottom={LAMP_ROWS - INSET_Y - ART_ROWS + (ART_HEIGHT - r.y - r.h) * PX_DOWN}
            left={INSET_X + r.x * PX_ACROSS}
            right={INSET_X + (ART_WIDTH - r.x - r.w) * PX_ACROSS}
            backgroundColor={r.color}
          />
        ))}
      </Box>
    )

  const size = e.surface === 'terminal' ? BUBBLE.terminal : BUBBLE.desktop
  const across = POINT_COLUMNS + size.columns

  return (
    <Box width={0}>
      <Box position="absolute" anchor="above" left={0.5} bottom={-size.rows} width={across} height={size.rows}>
        {e.surface === 'terminal' ? null : (
          <Box key="point" position="absolute" top={0} bottom={0} left={0} width={POINT_COLUMNS + 0.1}>
            {POINT_STEPS.map((tall, step) => (
              <Box
                key={`point-${step}`}
                position="absolute"
                top={POINT_AT_ROW - tall / 2}
                bottom={size.rows - POINT_AT_ROW - tall / 2}
                left={POINT_COLUMNS - (step + 1) * 0.25}
                right={0.1 + step * 0.25 - (step === 0 ? 0.1 : 0)}
                backgroundColor="subtle"
              />
            ))}
          </Box>
        )}
        <Box
          key="bubble"
          position="absolute"
          top={0}
          left={POINT_COLUMNS}
          width={size.columns}
          height={size.rows}
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          borderStyle="round"
          borderColor="subtle"
        >
          {lamp}
          <Box key="word" width={size.columns - (e.surface === 'terminal' ? 2 : 1)} justifyContent="center">
            <Text dimColor wrap="truncate-end">
              {SHORT_LINES[mood]}
            </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

/** The mood's rectangles, unpacked from the five numbers each that lamp-art.ts keeps. */
function artRects(mood: keyof typeof ART) {
  const { colors, rects } = ART[mood]
  const out: { x: number; y: number; w: number; h: number; color: string }[] = []

  for (let at = 0; at + 4 < rects.length; at += 5) {
    out.push({ x: rects[at]!, y: rects[at + 1]!, w: rects[at + 2]!, h: rects[at + 3]!, color: colors[rects[at + 4]!]! })
  }

  return out
}
