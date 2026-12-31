import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { sayWhen } from '../format.ts'
import { addDays } from '../lib/dates.ts'
import { summariseCycle } from '../lib/patterns.ts'
import { startDay } from '../lib/reminders.ts'
import { alarmIn, clockOf, understand, type Alarm } from '../lib/understand.ts'
import { useOnce } from '../lib/useOnce.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'
import { Pill, Pills } from './Pill.tsx'
import { ReminderForm } from './ReminderForm.tsx'

interface Choice { label: string; alarm: Alarm | null }

/** One box for everything. It works out whether you mean a reminder, a note or a period. */
export function TellMe() {
  const { data, today, backend, run } = useStore()
  const [text, setText] = useState('')
  /** What the person tapped instead of our guess. Its alarm is null for a plain note. */
  const [choice, setChoice] = useState<Choice | null>(null)
  const [picking, setPicking] = useState(false)
  const [busy, once] = useOnce()
  const [saved, setSaved] = useState<{ text: string; to?: string } | null>(null)

  const now = new Date()
  const guess = understand(text, now)
  const alarm = choice ? choice.alarm : guess.alarm
  const isPeriod = guess.kind === 'period' && !choice
  const alreadyLogged = isPeriod && summariseCycle(data.periods, today).onPeriod !== null
  const plan = alreadyLogged ? 'Your period is already logged. Nothing to do.'
    : isPeriod ? 'I will log your period from today.'
    : alarm ? `I will ring you ${sayWhen(alarm, today)}.`
    : 'I will keep this as a note. It will not ring.'

  const clear = (message: string, to?: string) => { setText(''); setChoice(null); setSaved({ text: message, to }) }

  function save(e: FormEvent) {
    e.preventDefault()
    if (!text.trim() || alreadyLogged) return
    void once(async () => {
      const ok = await run(() =>
        isPeriod ? backend.save('periods', { start_date: today, end_date: null })
        : alarm ? backend.save('reminders', { title: guess.title.slice(0, 200), ...alarm })
        : backend.save('notes', { title: '', body: text.trim() }))
      if (!ok) return
      if (isPeriod) clear('Logged. Be gentle with yourself.', '/cycle')
      else if (alarm) clear(`Got it. I will ring you ${sayWhen(alarm, today)}.`, '/things')
      else clear('Got it. It is in your notes.', '/things/notes')
    })
  }

  const everyDay = guess.alarm?.time ?? '09:00'
  const quick: Choice[] = [
    { label: 'In 1 hour', alarm: alarmIn(now, 60) },
    ...(now.getHours() < 19 ? [{ label: 'This evening', alarm: { date: today, time: '19:00', repeat: 'once' } as Alarm }] : []),
    { label: 'Tomorrow', alarm: { date: addDays(today, 1), time: '09:00', repeat: 'once' } },
    { label: 'Every day', alarm: { date: startDay(everyDay, today, clockOf(now)), time: everyDay, repeat: 'daily' } },
    ...(guess.kind !== 'note' || choice ? [{ label: 'Just a note', alarm: null }] : []),
  ]

  return (
    <>
    <Box component="form" onSubmit={save} sx={{ bgcolor: '#fff', border: `1px solid ${colors.line}`, borderRadius: 2, p: { xs: 2, sm: 3 } }}>
      <Typography variant="h2" component="h2" id="tell-me" sx={{ mb: 1.5 }}>What should I remember for you?</Typography>
      <TextField
        fullWidth multiline maxRows={6} value={text} placeholder="Call the dentist tomorrow at 5"
        onChange={(e) => { setText(e.target.value); setSaved(null); if (!e.target.value.trim()) setChoice(null) }}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) save(e) }}
        slotProps={{ htmlInput: { 'aria-labelledby': 'tell-me', maxLength: 20000 } }}
      />
      <Typography role="status" color="text.secondary" sx={{ mt: 1.25 }}>
        {text.trim() ? plan : saved?.text ?? 'Just type it. If you say a time, I will ring you.'}
        {!text.trim() && saved?.to && <> <Box component={Link} to={saved.to} sx={{ color: 'primary.main', fontWeight: 700 }}>See it</Box></>}
      </Typography>
      {text.trim() && (
        <>
          <Box role="group" aria-label="Change when" sx={{ mt: 1.5 }}>
            <Pills>
              {quick.map((q) => <Pill key={q.label} on={choice?.label === q.label} onClick={() => setChoice(q)}>{q.label}</Pill>)}
              <Pill on={false} onClick={() => setPicking(true)}>Pick a time</Pill>
            </Pills>
          </Box>
          <Button type="submit" variant="contained" disabled={busy || alreadyLogged} sx={{ mt: 2 }}>{busy ? 'Saving' : 'Remember it'}</Button>
        </>
      )}
    </Box>
    {/* Outside the form above. React passes a submit from a window up to the form that opened it, which would save twice. */}
    {picking && (
      <ReminderForm start={{ title: guess.title.slice(0, 200), ...(alarm ?? alarmIn(now, 60)) }} close={() => setPicking(false)} onSaved={() => clear('Got it. I will ring you then.', '/things')} />
    )}
    </>
  )
}
