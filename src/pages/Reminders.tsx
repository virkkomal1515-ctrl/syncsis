import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Empty, PageTitle, Sheet } from '../components/Bits.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { ReminderRow } from '../components/ReminderRow.tsx'
import { dueToday, isDone } from '../lib/reminders.ts'
import type { Reminder } from '../lib/types.ts'
import { useStore } from '../store.tsx'

function ReminderForm({ old, close }: { old?: Reminder; close: () => void }) {
  const { today, backend, run } = useStore()
  const [title, setTitle] = useState(old?.title ?? '')
  const [repeat, setRepeat] = useState(old?.repeat ?? 'once')
  const [date, setDate] = useState(old?.date ?? today)
  const [time, setTime] = useState(old?.time ?? '09:00')
  return (
    <FormDialog
      title={old ? 'Edit reminder' : 'New reminder'} what="reminder" close={close}
      save={() => run(() => backend.save('reminders', { title: title.trim(), repeat, date, time }, old?.id))}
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

export function Reminders() {
  const { data, today } = useStore()
  const [form, setForm] = useState<Reminder | 'new' | null>(useLocation().state?.add ? 'new' : null)
  const [permission, setPermission] = useState('Notification' in window ? Notification.permission : 'denied')
  useEffect(() => { document.title = 'Reminders | Syncsis' }, [])

  const due = dueToday(data.reminders, today)
  const later = data.reminders.filter((r) => r.date > today).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const past = data.reminders.filter((r) => r.repeat === 'once' && r.date < today && isDone(r, today)).sort((a, b) => b.date.localeCompare(a.date))
  const section = (title: string, list: Reminder[]) => list.length > 0 && (
    <>
      <Typography variant="h2" sx={{ mt: 4, mb: 1.5 }}>{title}</Typography>
      <Sheet>{list.map((r) => <ReminderRow key={r.id} reminder={r} onEdit={() => setForm(r)} />)}</Sheet>
    </>
  )

  return (
    <>
      <PageTitle title="Reminders" action={<Button variant="contained" onClick={() => setForm('new')}>Add a reminder</Button>}>
        For things with a time, like medicine or a deadline. They ring while Syncsis is open in a tab.
      </PageTitle>
      {permission === 'default' && (
        <Button variant="outlined" onClick={async () => setPermission(await Notification.requestPermission())}>
          Also show me a notification
        </Button>
      )}
      {!data.reminders.length && <Empty>No reminders yet. Add the one you are most worried about forgetting.</Empty>}
      {section('Today', due)}
      {section('Coming up', later)}
      {section('Finished', past)}
      {form && <ReminderForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}
