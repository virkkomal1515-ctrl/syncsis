import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageTitle } from '../components/Bits.tsx'
import { plural } from '../format.ts'
import { findPatterns } from '../lib/patterns.ts'
import { useStore } from '../store.tsx'

export function Patterns() {
  const { data, today } = useStore()
  useEffect(() => { document.title = 'Patterns | Syncsis' }, [])
  const patterns = findPatterns(data.checkins, data.periods, today)
  const enough = data.checkins.length >= 14 && data.periods.length >= 2

  return (
    <>
      <PageTitle title="Patterns">Things that keep happening together in your check-ins.</PageTitle>
      {patterns.map((p) => (
        <Box key={p.id} sx={{ maxWidth: 600, py: 2.5, borderTop: '1px solid rgba(56,32,63,.18)' }}>
          <Typography variant="h2" sx={{ mb: 0.5 }}>{p.title}</Typography>
          <Typography>{p.detail}</Typography>
        </Box>
      ))}
      {!patterns.length && (
        <Box sx={{ maxWidth: 520 }}>
          <Typography>
            {enough
              ? 'Nothing stands out yet. That is an answer too. Keep checking in and this page will keep looking.'
              : `No patterns yet. You have ${plural(data.checkins.length, 'check-in')} and ${plural(data.periods.length, 'period')} logged. It takes a few weeks of check-ins and two periods before anything can show up here.`}
          </Typography>
          <Button component={Link} to="/" variant="contained" sx={{ mt: 2 }}>Check in</Button>
        </Box>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 4, maxWidth: 560 }}>
        This only counts what you logged. It cannot tell you why something happens, and it is not medical advice. If something worries you, show this page to a doctor.
      </Typography>
    </>
  )
}
