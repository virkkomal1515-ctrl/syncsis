import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { plural } from '../format.ts'
import { addDays } from '../lib/dates.ts'
import type { Feeling } from '../lib/feelings.ts'
import { summariseCycle } from '../lib/patterns.ts'
import { dueToday, isDone } from '../lib/reminders.ts'
import type { Reminder } from '../lib/types.ts'
import { useOnce } from '../lib/useOnce.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'

const kind: Record<Feeling, string> = {
  good: 'Love that for you. Nothing else to do here.',
  tired: 'Then today can be small. Rest counts.',
  foggy: 'Then don\'t hold it all in your head. Tell me and I will remember.',
  low: 'That sounds heavy. I am here if you want to say it.',
  crampy: 'Ouch. Get comfy first.',
  sleepless: 'No wonder it feels hard. Go slow today.',
}

/** Answers a check-in with things she can do in one tap, instead of asking more questions. */
export function Help({ picked }: { picked: Feeling[] }) {
  const { data, today, backend, run } = useStore()
  const [moved, setMoved] = useState<Reminder[]>([])
  const [words, setWords] = useState('')
  const [told, setTold] = useState(false)
  const [busy, once] = useOnce()
  const [logged, setLogged] = useState(false)

  const act = (action: () => Promise<void>) => once(() => run(action))

  // Daily reminders, like medicine, are never offered for moving.
  const movable = dueToday(data.reminders, today).filter((r) => r.repeat === 'once' && !isDone(r, today))
  const place = (list: Reminder[], date?: string) => act(async () => {
    for (const r of list) await backend.save('reminders', { title: r.title, time: r.time, repeat: r.repeat, date: date ?? r.date }, r.id)
  })

  const { onPeriod } = summariseCycle(data.periods, today)
  const hard = picked.length > 0 && !picked.includes('good')
  const actions: ReactNode[] = []

  if (hard && movable.length) {
    actions.push(
      <Button key="move" variant="contained" disabled={busy} onClick={async () => { if (await place(movable, addDays(today, 1))) setMoved(movable) }}>
        Move {plural(movable.length, 'to-do')} to tomorrow
      </Button>,
    )
  }
  if (picked.includes('crampy') && !onPeriod) {
    actions.push(
      <Button key="period" variant="outlined" disabled={busy} onClick={async () => { if (await act(() => backend.save('periods', { start_date: today, end_date: null }))) setLogged(true) }}>
        My period started
      </Button>,
    )
  }

  const undo = (
    <Snackbar open={moved.length > 0} autoHideDuration={10_000} onClose={(_e, why) => why === 'timeout' && setMoved([])}>
      <Alert severity="success" icon={false} variant="filled" sx={{ bgcolor: colors.ink }} action={
        <Button color="inherit" onClick={async () => { if (await place(moved)) setMoved([]) }}>Undo</Button>
      }>
        Moved to tomorrow. Today just got lighter.
      </Alert>
    </Snackbar>
  )
  if (!picked.length) return undo

  return (
    <Box sx={{ mt: 2.5, pt: 2.5, borderTop: `1px solid ${colors.line}` }}>
      <Typography role="status">{kind[picked.at(-1)!]}</Typography>
      {actions.length > 0 && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>{actions}</Box>}
      {logged && onPeriod && <Typography role="status" color="text.secondary" sx={{ mt: 1.5 }}>Your period is logged from today. I will ask you later if it is over.</Typography>}
      {picked.includes('low') && (told
        ? <Typography color="text.secondary" sx={{ mt: 1.5 }}>Thank you for telling me. It is saved in your journal.</Typography>
        : (
          <Box
            component="form" sx={{ display: 'flex', gap: 1, mt: 1.5, alignItems: 'end' }}
            onSubmit={async (e: React.FormEvent) => {
              e.preventDefault()
              if (words.trim() && await act(() => backend.save('journal', { date: today, body: words.trim() }))) { setWords(''); setTold(true) }
            }}
          >
            <TextField fullWidth multiline maxRows={6} label="What feels heavy?" value={words} onChange={(e) => setWords(e.target.value)} slotProps={{ htmlInput: { maxLength: 20000 } }} />
            <Button type="submit" variant="outlined" disabled={busy || !words.trim()} sx={{ mb: 0.75 }}>Save</Button>
          </Box>
        ))}
      {undo}
    </Box>
  )
}
