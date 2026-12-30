import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useState } from 'react'
import type { Reminder } from '../lib/types.ts'
import { useStore } from '../store.tsx'
import { FormDialog } from './FormDialog.tsx'

/** Pass `old` to edit a reminder, or `start` to begin a new one with some of it filled in. */
export function ReminderForm({ old, start, close, onSaved }: {
  old?: Reminder
  start?: Partial<Reminder>
  close: () => void
  onSaved?: () => void
}) {
  const { today, backend, run } = useStore()
  const from = old ?? start
  const [title, setTitle] = useState(from?.title ?? '')
  const [repeat, setRepeat] = useState(from?.repeat ?? 'once')
  const [date, setDate] = useState(from?.date ?? today)
  const [time, setTime] = useState(from?.time ?? '09:00')
  return (
    <FormDialog
      title={old ? 'Edit reminder' : 'New reminder'} what="reminder" close={close}
      save={async () => {
        const ok = await run(() => backend.save('reminders', { title: title.trim(), repeat, date, time }, old?.id))
        if (ok) onSaved?.()
        return ok
      }}
      remove={old && (() => run(() => backend.remove('reminders', old.id)))}
    >
      <TextField label="What should I remind you about?" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus slotProps={{ htmlInput: { maxLength: 200, pattern: '.*\\S.*' } }} />
      <ToggleButtonGroup exclusive fullWidth aria-label="How often" value={repeat} onChange={(_e, v) => v && setRepeat(v)}>
        <ToggleButton value="once">One time</ToggleButton>
        <ToggleButton value="daily">Every day</ToggleButton>
      </ToggleButtonGroup>
      <TextField type="date" label={repeat === 'daily' ? 'Starting from' : 'Which day?'} value={date} onChange={(e) => setDate(e.target.value)} required slotProps={{ inputLabel: { shrink: true } }} />
      <TextField type="time" label="What time?" value={time} onChange={(e) => setTime(e.target.value)} required slotProps={{ inputLabel: { shrink: true } }} />
    </FormDialog>
  )
}
