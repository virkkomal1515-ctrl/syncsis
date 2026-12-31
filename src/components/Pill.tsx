import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import type { ReactNode } from 'react'
import { colors } from '../theme.ts'

/** A small choice button. It fills with pink when it is the one chosen. */
export function Pill({ on, expanded, onClick, children }: { on: boolean; expanded?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <ButtonBase
      type="button" aria-pressed={on} aria-expanded={expanded} onClick={onClick}
      sx={{
        minHeight: 42, px: 1.75, borderRadius: 21, border: '1.5px solid', fontSize: '0.95rem', fontWeight: 600,
        borderColor: on ? colors.berry : colors.line, bgcolor: on ? colors.pink : '#fff', '&:hover': { bgcolor: on ? colors.pink : colors.blush },
      }}
    >
      {children}
    </ButtonBase>
  )
}

export const Pills = ({ children }: { children: ReactNode }) => <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{children}</Box>
