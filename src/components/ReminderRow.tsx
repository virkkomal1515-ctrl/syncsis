import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import { friendlyDate, friendlyTime } from '../format.ts'
import { dayFor, isDone, tick } from '../lib/reminders.ts'
import type { Reminder } from '../lib/types.ts'
import { useStore } from '../store.tsx'

export function ReminderRow({ reminder: r, onEdit }: { reminder: Reminder; onEdit?: () => void }) {
  const { today, backend, run } = useStore()
  const day = dayFor(r, today)
  const done = isDone(r, today)
  const late = !done && day < today
  const notStarted = r.repeat === 'daily' && r.date > today
  const when = r.repeat === 'daily' ? (notStarted ? `Every day from ${friendlyDate(r.date, today)}` : 'Every day') : friendlyDate(r.date, today)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1, py: 1 }}>
      <Checkbox
        checked={done} disabled={notStarted} sx={{ p: 1.5 }} slotProps={{ input: { 'aria-label': `${r.title}, done` } }}
        onChange={() => run(() => backend.setDone(r.id, day, !done), (d) => ({ ...d, reminders: tick(d.reminders, r.id, day, !done) }))}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 650, overflowWrap: 'anywhere', ...(done && { textDecoration: 'line-through', color: 'text.secondary' }) }}>{r.title}</Typography>
        <Typography variant="body2" color={late ? 'error' : 'text.secondary'}>
          {when}, {friendlyTime(r.time)}{late && ' (still to do)'}
        </Typography>
      </Box>
      {onEdit && <Button onClick={onEdit} aria-label={`Edit ${r.title}`}>Edit</Button>}
    </Box>
  )
}
