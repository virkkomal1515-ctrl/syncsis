import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'

const links = [
  { to: '/', label: 'Today', also: [''] },
  { to: '/things', label: 'My things', also: ['things'] },
  { to: '/cycle', label: 'My cycle', also: ['cycle', 'learn'] },
]

const column = { maxWidth: 1040, mx: 'auto', px: { xs: 2, sm: 3 } }

export function Layout({ children, leave }: { children: ReactNode; leave: () => void }) {
  const { backend } = useStore()
  const here = useLocation().pathname.split('/')[1]

  return (
    <>
      <Box component="header" sx={{ bgcolor: colors.blush }}>
        <Box sx={{ ...column, pt: 2.5, pb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', letterSpacing: '-0.03em' }}>SyncSis</Typography>
            <Button onClick={leave} sx={{ mr: -1 }}>{backend.isDemo ? 'Leave demo' : 'Sign out'}</Button>
          </Box>
          <Box component="nav" aria-label="Main" sx={{ display: 'flex', gap: 0.5, mt: 1, ml: -0.5 }}>
            {links.map((l) => {
              const on = l.also.includes(here)
              return (
                <Button
                  key={l.to} component={Link} to={l.to} aria-current={on ? 'page' : undefined}
                  sx={{ px: 2, whiteSpace: 'nowrap', color: 'text.primary', bgcolor: on ? '#fff' : 'transparent' }}
                >
                  {l.label}
                </Button>
              )
            })}
          </Box>
          {backend.isDemo && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              You are in the demo. The data is made up and stays in this browser.
            </Typography>
          )}
        </Box>
      </Box>
      <Box component="main" sx={{ ...column, pt: 3, pb: 8 }}>{children}</Box>
    </>
  )
}
