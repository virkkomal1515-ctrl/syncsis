import AlarmRounded from '@mui/icons-material/AlarmRounded'
import AutoStoriesRounded from '@mui/icons-material/AutoStoriesRounded'
import InsightsRounded from '@mui/icons-material/InsightsRounded'
import LightbulbRounded from '@mui/icons-material/LightbulbRounded'
import LogoutRounded from '@mui/icons-material/LogoutRounded'
import LoopRounded from '@mui/icons-material/LoopRounded'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'
import StickyNote2Rounded from '@mui/icons-material/StickyNote2Rounded'
import WbSunnyRounded from '@mui/icons-material/WbSunnyRounded'
import BottomNavigation from '@mui/material/BottomNavigation'
import BottomNavigationAction from '@mui/material/BottomNavigationAction'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'

const links = [
  { to: '/', label: 'Today', icon: <WbSunnyRounded /> },
  { to: '/reminders', label: 'Reminders', icon: <AlarmRounded /> },
  { to: '/notes', label: 'Notes', icon: <StickyNote2Rounded /> },
  { to: '/journal', label: 'Journal', icon: <AutoStoriesRounded /> },
  { to: '/cycle', label: 'Cycle', icon: <LoopRounded /> },
  { to: '/patterns', label: 'Patterns', icon: <InsightsRounded /> },
  { to: '/learn', label: 'Learn', icon: <LightbulbRounded /> },
]
const onPhoneBar = 4

export function Layout({ children }: { children: ReactNode }) {
  const { backend } = useStore()
  const [more, setMore] = useState(false)
  const here = `/${useLocation().pathname.split('/')[1]}`
  const index = links.findIndex((l) => l.to === here)

  const list = (items: typeof links) => (
    <List component="div" disablePadding>
      {items.map((l) => (
        <ListItemButton
          key={l.to} component={Link} to={l.to} selected={l.to === here} aria-current={l.to === here ? 'page' : undefined}
          onClick={() => setMore(false)} sx={{ borderRadius: 2, minHeight: 48, mb: 0.5, '&.Mui-selected': { bgcolor: '#fff' } }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: l.to === here ? 'primary.main' : 'text.secondary' }}>{l.icon}</ListItemIcon>
          <ListItemText primary={l.label} slotProps={{ primary: { sx: { fontWeight: l.to === here ? 700 : 500 } } }} />
        </ListItemButton>
      ))}
      {!backend.isDemo && (
        <ListItemButton onClick={() => void backend.signOut()} sx={{ borderRadius: 2, minHeight: 48 }}>
          <ListItemIcon sx={{ minWidth: 40 }}><LogoutRounded /></ListItemIcon>
          <ListItemText primary="Sign out" />
        </ListItemButton>
      )}
    </List>
  )

  return (
    <Box sx={{ display: 'flex', maxWidth: 1080, mx: 'auto', minHeight: '100dvh' }}>
      <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'block' }, width: 220, flexShrink: 0, p: 2, pt: 4, position: 'sticky', top: 0, height: '100dvh' }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.45rem', letterSpacing: '-0.03em', px: 2, mb: 3 }}>Syncsis</Typography>
        {list(links)}
      </Box>

      <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 3, md: 4.5 }, pb: { xs: 13, md: 6 } }}>
        {backend.isDemo && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Demo mode with made-up data. Changes are saved in this browser only.
          </Typography>
        )}
        {children}
      </Box>

      <Box component="nav" aria-label="Main" sx={{ display: { md: 'none' }, position: 'fixed', insetInline: 0, bottom: 0, zIndex: 10, bgcolor: 'background.paper', borderTop: `1px solid ${colors.plum}22`, pb: 'env(safe-area-inset-bottom)' }}>
        <BottomNavigation showLabels value={index < onPhoneBar ? index : onPhoneBar} sx={{ bgcolor: 'transparent', height: 64 }}>
          {links.slice(0, onPhoneBar).map((l) => (
            <BottomNavigationAction key={l.to} label={l.label} icon={l.icon} component={Link} to={l.to} sx={{ minWidth: 0, px: 0.5 }} />
          ))}
          <BottomNavigationAction label="More" icon={<MoreHorizRounded />} onClick={() => setMore(true)} sx={{ minWidth: 0, px: 0.5 }} />
        </BottomNavigation>
      </Box>
      <Drawer anchor="bottom" open={more} onClose={() => setMore(false)} slotProps={{ paper: { sx: { p: 2, borderRadius: '16px 16px 0 0' } } }}>
        {list(links.slice(onPhoneBar))}
      </Drawer>
    </Box>
  )
}
