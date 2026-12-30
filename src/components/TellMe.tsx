import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { friendlyDate, friendlyTime } from '../format.ts'
import { addDays } from '../lib/dates.ts'
import { alarmIn, understand, type Alarm } from '../lib/understand.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'
import { ReminderForm } from './ReminderForm.tsx'

/** One box for everything. It works out whether you mean a reminder, a note or a period. */
export function TellMe() {
  const { today, backend, run } = useStore()
  const [text, setText] = useState('')
  /** What the person tapped instead of our guess. Null means no alarm. */
  const [choice, setChoice] = useState<Alarm | null | undefined>(undefined)
  const [picking, setPicking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')

  const now = new Date()
  const guess = understand(text, now)
  const alarm = choice === undefined ? guess.alarm : choice
  const isPeriod = guess.kind === 'period' && choice === undefined
  const when = (a: Alarm) => `${a.repeat === 'daily' ? 'every day' : friendlyDate(a.date, today).replace(/^To/, 'to')} at ${friendlyTime(a.time)}`
  const plan = isPeriod ? 'I will log your period from today.'
    : alarm ? `I will ring you ${when(alarm)}.`
    : 'I will keep this as a note. It will not ring.'

  const clear = (message: string) => { setText(''); setChoice(undefined); setSaved(message) }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!text.trim() || busy) return
    setBusy(true)
    const ok = await run(() =>
      isPeriod ? backend.save('periods', { start_date: today, end_date: null })
      : alarm ? backend.save('reminders', { title: guess.title.slice(0, 200), ...alarm })
      : backend.save('notes', { title: '', body: text.trim() }))
    setBusy(false)
    if (ok) clear(isPeriod ? 'Logged. Be gentle with yourself.' : alarm ? `Got it. I will ring you ${when(alarm)}.` : 'Got it. It is in your notes.')
  }

  const quick: { label: string; alarm: Alarm | null }[] = [
    { label: 'In 1 hour', alarm: alarmIn(now, 60) },
    ...(now.getHours() < 19 ? [{ label: 'This evening', alarm: { date: today, time: '19:00', repeat: 'once' } as Alarm }] : []),
    { label: 'Tomorrow', alarm: { date: addDays(today, 1), time: '09:00', repeat: 'once' } },
    { label: 'Every day', alarm: { date: today, time: guess.alarm?.time ?? '09:00', repeat: 'daily' } },
    ...(alarm || isPeriod ? [{ label: 'Just a note', alarm: null }] : []),
  ]

  return (
    <Box component="form" onSubmit={save} sx={{ bgcolor: '#fff', border: `1px solid ${colors.line}`, borderRadius: 2, p: { xs: 2, sm: 3 } }}>
      <Typography variant="h2" component="h2" id="tell-me" sx={{ mb: 1.5 }}>What should I remember for you?</Typography>
      <TextField
        fullWidth multiline maxRows={6} value={text} placeholder="Call the dentist tomorrow at 5"
        onChange={(e) => { setText(e.target.value); setChoice(undefined); setSaved('') }}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) void save(e) }}
        slotProps={{ htmlInput: { 'aria-labelledby': 'tell-me', maxLength: 20000 } }}
      />
      <Typography role="status" color="text.secondary" sx={{ mt: 1.25 }}>
        {text.trim() ? plan : saved || 'Just type it. If you say a time, I will ring you.'}
      </Typography>
      {text.trim() && (
        <>
          <Box role="group" aria-label="Change when" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
            {quick.map((q) => (
              <Chip key={q.label} label={q.label} variant="outlined" onClick={() => setChoice(q.alarm)} sx={{ height: 38, borderRadius: 19, borderColor: colors.line, fontSize: '0.92rem' }} />
            ))}
            <Chip label="Pick a time" variant="outlined" onClick={() => setPicking(true)} sx={{ height: 38, borderRadius: 19, borderColor: colors.line, fontSize: '0.92rem' }} />
          </Box>
          <Button type="submit" variant="contained" disabled={busy} sx={{ mt: 2 }}>Remember it</Button>
        </>
      )}
      {picking && (
        <ReminderForm start={{ title: guess.title.slice(0, 200), ...(alarm ?? alarmIn(now, 60)) }} close={() => setPicking(false)} onSaved={() => clear('Got it. I will ring you then.')} />
      )}
    </Box>
  )
}
