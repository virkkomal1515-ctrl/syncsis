import Box from '@mui/material/Box'
import type { Level } from '../lib/types.ts'
import { colors } from '../theme.ts'

export const headWords: Record<Level, string> = { 3: 'Clear', 2: 'Hazy', 1: 'Foggy' }

/** The app's one picture: a sun that gets lost in fog. */
export function Sun({ level, size }: { level: Level | null; size: number }) {
  const look = {
    3: { bgcolor: colors.sun },
    2: { bgcolor: colors.sun, opacity: 0.75, filter: `blur(${size * 0.09}px)` },
    1: { bgcolor: '#C9BFC6', opacity: 0.6, filter: `blur(${size * 0.2}px)` },
    0: { border: '1.5px solid rgba(255,255,255,.35)', transform: 'scale(.45)' },
  }[level ?? 0]
  return <Box aria-hidden sx={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, ...look }} />
}
