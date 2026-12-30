import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sheet } from '../components/Bits.tsx'
import { HeadPanel } from '../components/HeadPanel.tsx'
import { ReminderRow } from '../components/ReminderRow.tsx'
import { longDate } from '../format.ts'
import { findPatterns } from '../lib/patterns.ts'
import { dueToday } from '../lib/reminders.ts'
import type { CheckIn, Level } from '../lib/types.ts'
import { useStore } from '../store.tsx'

const questions = [
  { key: 'energy', label: 'Energy', words: { 1: 'Low', 2: 'Okay', 3: 'Good' } },
  { key: 'mood', label: 'Mood', words: { 1: 'Low', 2: 'Okay', 3: 'Good' } },
  { key: 'sleep', label: 'Sleep last night', words: { 1: 'Bad', 2: 'Okay', 3: 'Good' } },
] as const
const bodySigns = ['Cramps', 'Headache', 'Bloated', 'Sore', 'Skin breakout', 'Food cravings']

function CheckInForm({ today }: { today: string }) {
  const { data, backend, run } = useStore()
  const [checkin, setCheckin] = useState<CheckIn>(
    () => data.checkins.find((c) => c.date === today) ?? { date: today, head: null, energy: null, mood: null, sleep: null, body: [] },
  )
  const [status, setStatus] = useState('Each tap saves by itself.')
  const queue = useRef(Promise.resolve())
  const latest = useRef(checkin)

  const change = (part: Partial<CheckIn>) => {
    const next = { ...latest.current, ...part }
    latest.current = next
    setCheckin(next)
    setStatus('Saving')
    // One at a time, so a slow early save can never overwrite a later tap.
    queue.current = queue.current.then(async () => {
      const ok = await run(() => backend.saveCheckIn(next))
      if (latest.current === next) setStatus(ok ? 'Saved' : 'Not saved. Tap again to retry.')
    })
  }

  return (
    <>
      <HeadPanel value={checkin.head} onPick={(head) => change({ head })} />
      <Box sx={{ mt: 3, display: 'grid', gap: 2.5, gridTemplateColumns: { sm: 'repeat(3, 1fr)' } }}>
        {questions.map((q) => (
          <Box key={q.key}>
            <Typography variant="h3" component="p" id={q.key} sx={{ mb: 1 }}>{q.label}</Typography>
            <ToggleButtonGroup
              exclusive fullWidth aria-labelledby={q.key} value={checkin[q.key]}
              onChange={(_e, v: Level | null) => change({ [q.key]: v })}
              sx={{ bgcolor: 'background.paper', '& .Mui-selected.Mui-selected': { bgcolor: 'primary.main', color: '#fff' } }}
            >
              {([1, 2, 3] as const).map((l) => <ToggleButton key={l} value={l} sx={{ minHeight: 48 }}>{q.words[l]}</ToggleButton>)}
            </ToggleButtonGroup>
          </Box>
        ))}
      </Box>
      <Typography variant="h3" component="p" id="body" sx={{ mt: 3, mb: 1 }}>Anything in your body?</Typography>
      <Box role="group" aria-labelledby="body" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {bodySigns.map((s) => {
          const on = checkin.body.includes(s)
          return (
            <Chip
              key={s} label={s} aria-pressed={on} color={on ? 'primary' : 'default'} sx={{ height: 40, borderRadius: 20, px: 0.5, fontSize: '0.95rem', ...(!on && { bgcolor: 'background.paper' }) }}
              onClick={() => change({ body: on ? checkin.body.filter((x) => x !== s) : [...checkin.body, s] })}
            />
          )
        })}
      </Box>
      <Typography role="status" variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{status}</Typography>
    </>
  )
}

export function Today() {
  const { data, today } = useStore()
  const due = dueToday(data.reminders, today)
  const pattern = findPatterns(data.checkins, data.periods, today)[0]
  useEffect(() => { document.title = 'Today | Syncsis' }, [])

  return (
    <>
      <Typography component="h1" color="text.secondary" sx={{ mb: 1.5, fontSize: '1.1rem' }}>{longDate(today)}</Typography>
      <CheckInForm key={today} today={today} />

      <Typography variant="h2" sx={{ mt: 5, mb: 1.5 }}>To do today</Typography>
      {due.length ? <Sheet>{due.map((r) => <ReminderRow key={r.id} reminder={r} />)}</Sheet> : (
        <Typography color="text.secondary">Nothing to remember today. If something comes up, let the app hold it for you.</Typography>
      )}
      <Button component={Link} to="/reminders" state={{ add: true }} sx={{ mt: 1, ml: -1.5 }}>Add a reminder</Button>

      {pattern && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h2" sx={{ mb: 1 }}>{pattern.title}</Typography>
          <Typography sx={{ maxWidth: 560 }}>{pattern.detail}</Typography>
          <Button component={Link} to="/patterns" sx={{ mt: 0.5, ml: -1.5 }}>See all patterns</Button>
        </Box>
      )}
    </>
  )
}
