import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { sayWhen } from '../format.ts'
import { hasPassed, startDay } from '../lib/reminders.ts'
import type { Reminder } from '../lib/types.ts'
import { alarmIn } from '../lib/understand.ts'
import { useStore } from '../store.tsx'
import { DayField } from './DayField.tsx'
import { FormDialog } from './FormDialog.tsx'
import { Pill, Pills } from './Pill.tsx'
import { TimeField } from './TimeField.tsx'

/** Pass `old` to edit a reminder, or `start` to begin a new one with some of it filled in. */
export function ReminderForm({ old, start, close, onSaved }: {
  old?: Reminder
  start?: Partial<Reminder>
  close: () => void
  onSaved?: () => void
}) {
  const { today, now, backend, run } = useStore()
  // An hour from now, so a new reminder never starts out in the past.
  const [from] = useState(() => old ?? { ...alarmIn(new Date(), 60), ...start })
  const [title, setTitle] = useState(from.title ?? '')
  const [repeat, setRepeat] = useState(from.repeat)
  const [date, setDate] = useState(from.date)
  const [time, setTime] = useState(from.time)

  const sameTime = old && old.time === time && old.repeat === repeat
  const day = repeat === 'once' ? date : sameTime ? old.date : startDay(time, today, now)
  // Fixing the words of an old reminder is fine. Choosing a new time in the past is not.
  const late = repeat === 'once' && !(sameTime && old.date === date) && hasPassed(date, time, today, now)

  return (
    <FormDialog
      title={old ? 'Edit reminder' : 'New reminder'} what="reminder" close={close} blocked={late}
      save={async () => {
        const ok = await run(() => backend.save('reminders', { title: title.trim(), repeat, date: day, time }, old?.id))
        if (ok) onSaved?.()
        return ok
      }}
      remove={old && (() => run(() => backend.remove('reminders', old.id)))}
    >
      <TextField label="What should I remind you about?" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus={!title} slotProps={{ htmlInput: { maxLength: 200, pattern: '.*\\S.*' } }} />
      <Box role="group" aria-label="How often">
        <Pills>
          <Pill on={repeat === 'once'} onClick={() => setRepeat('once')}>One time</Pill>
          <Pill on={repeat === 'daily'} onClick={() => setRepeat('daily')}>Every day</Pill>
        </Pills>
      </Box>
      {repeat === 'once' && <DayField label="Which day?" ahead min={today} value={date} onChange={setDate} />}
      <TimeField label="What time?" value={time} onChange={setTime} />
      <Typography role="status" sx={{ fontWeight: 700, color: late ? 'error.main' : 'primary.main' }}>
        {late ? 'That time has already passed. Pick a later one.' : `I will ring you ${sayWhen({ date: day, time, repeat }, today)}.`}
      </Typography>
    </FormDialog>
  )
}
