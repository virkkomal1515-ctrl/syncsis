import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sheet } from '../components/Bits.tsx'
import { Face } from '../components/Face.tsx'
import { Help } from '../components/Help.tsx'
import { ReminderForm } from '../components/ReminderForm.tsx'
import { ReminderRow } from '../components/ReminderRow.tsx'
import { TellMe } from '../components/TellMe.tsx'
import { daysBetween } from '../lib/dates.ts'
import { feelings, readFeelings, toggle, writeFeelings, type Feeling } from '../lib/feelings.ts'
import { findPatterns } from '../lib/patterns.ts'
import { dueToday } from '../lib/reminders.ts'
import type { Reminder } from '../lib/types.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'

function CheckInCard({ today }: { today: string }) {
  const { user, data, backend, run } = useStore()
  const [picked, setPicked] = useState<Feeling[]>(() => readFeelings(data.checkins.find((c) => c.date === today)))
  const [failed, setFailed] = useState(false)
  const latest = useRef(picked)
  const queue = useRef(Promise.resolve())
  const name = user.name.split(' ')[0]

  const tap = (f: Feeling) => {
    const next = toggle(latest.current, f)
    latest.current = next
    setPicked(next)
    // One at a time, so a slow early save can never overwrite a later tap.
    queue.current = queue.current.then(async () => {
      const ok = await run(() => backend.saveCheckIn(writeFeelings(today, next)))
      if (latest.current === next) setFailed(!ok)
    })
  }

  return (
    <Box sx={{ bgcolor: '#fff', border: `1px solid ${colors.line}`, borderRadius: 2, p: { xs: 2, sm: 3 } }}>
      <Typography variant="h1" id="feeling">{name ? `Hi ${name}, how` : 'Hey, how'} are you today?</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75 }}>
        {failed ? 'That did not save. Tap it again.' : picked.length ? 'Saved. You can tap more, or stop here.' : 'One tap and you are done.'}
      </Typography>
      <Box role="group" aria-labelledby="feeling" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 2 }}>
        {feelings.map((f) => {
          const on = picked.includes(f.id)
          return (
            <ButtonBase
              key={f.id} aria-pressed={on} onClick={() => tap(f.id)}
              sx={{
                flexDirection: 'column', gap: 0.75, py: 1.75, borderRadius: 1.5, border: '2px solid', transition: 'background-color .15s',
                borderColor: on ? colors.berry : 'transparent', bgcolor: on ? colors.pink : colors.blush, '&:hover': { bgcolor: colors.pink },
              }}
            >
              <Face mood={f.id} size={60} />
              <Typography component="span" sx={{ fontWeight: 700 }}>{f.label}</Typography>
            </ButtonBase>
          )
        })}
      </Box>
      <Help picked={picked} />
    </Box>
  )
}

export function Today() {
  const { data, today, backend, run } = useStore()
  const [editing, setEditing] = useState<Reminder | null>(null)
  const due = dueToday(data.reminders, today)
  const pattern = findPatterns(data.checkins, data.periods, today)[0]
  // Easy to forget, so ask once it has been open for a while.
  const stillOpen = data.periods.find((p) => p.end_date === null && daysBetween(p.start_date, today) >= 5)
  useEffect(() => { document.title = 'Today | SyncSis' }, [])

  return (
    <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' } }}>
      <CheckInCard key={today} today={today} />
      <Box sx={{ display: 'grid', gap: 3 }}>
        <TellMe />
        {stillOpen && (
          <Box>
            <Typography variant="h3" component="h2">Is your period over?</Typography>
            <Button sx={{ mt: 1 }} variant="outlined" onClick={() => run(() => backend.save('periods', { start_date: stillOpen.start_date, end_date: today }, stillOpen.id))}>Yes, it ended</Button>
          </Box>
        )}
        {due.length > 0 && (
          <Box>
            <Typography variant="h2" sx={{ mb: 1.5 }}>Today&apos;s list</Typography>
            <Sheet>{due.map((r) => <ReminderRow key={r.id} reminder={r} onEdit={() => setEditing(r)} />)}</Sheet>
          </Box>
        )}
        {pattern && (
          <Box sx={{ bgcolor: colors.blush, borderRadius: 2, p: { xs: 2, sm: 3 } }}>
            <Typography color="text.secondary">Something I noticed</Typography>
            <Typography variant="h2">{pattern.title}</Typography>
            <Button component={Link} to="/cycle" sx={{ ml: -2.5, mt: 0.5 }}>Show me why</Button>
          </Box>
        )}
      </Box>
      {editing && <ReminderForm old={editing} close={() => setEditing(null)} />}
    </Box>
  )
}
