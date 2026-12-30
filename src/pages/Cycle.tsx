import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Empty, PageTitle, Sheet } from '../components/Bits.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { plural, shortDate } from '../format.ts'
import { daysBetween } from '../lib/dates.ts'
import { summariseCycle } from '../lib/patterns.ts'
import type { Period } from '../lib/types.ts'
import { useStore } from '../store.tsx'

function PeriodForm({ old, close }: { old?: Period; close: () => void }) {
  const { today, backend, run } = useStore()
  const [start, setStart] = useState(old?.start_date ?? today)
  const [end, setEnd] = useState(old?.end_date ?? '')
  return (
    <FormDialog
      title={old ? 'Edit period' : 'Add a period'} what="period" close={close}
      save={() => run(() => backend.save('periods', { start_date: start, end_date: end || null }, old?.id))}
      remove={old && (() => run(() => backend.remove('periods', old.id)))}
    >
      <TextField type="date" label="First day" value={start} onChange={(e) => setStart(e.target.value)} required slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
      <TextField type="date" label="Last day" helperText="Leave empty if it has not ended yet." value={end} onChange={(e) => setEnd(e.target.value)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: start, max: today } }} />
    </FormDialog>
  )
}

export function Cycle() {
  const { data, today, backend, run } = useStore()
  const [form, setForm] = useState<Period | 'new' | null>(null)
  useEffect(() => { document.title = 'Cycle | Syncsis' }, [])

  const { day, onPeriod, lengths } = summariseCycle(data.periods, today)
  const open = data.periods.find((p) => p.end_date === null)
  const periods = [...data.periods].sort((a, b) => b.start_date.localeCompare(a.start_date))
  const range = lengths.length === 0 ? null
    : Math.min(...lengths) === Math.max(...lengths) ? `${lengths[0]} days`
    : `${Math.min(...lengths)} to ${Math.max(...lengths)} days`

  return (
    <>
      <PageTitle title={day ? `Day ${day}` : 'Cycle'} action={
        open
          ? <Button variant="contained" onClick={() => run(() => backend.save('periods', { start_date: open.start_date, end_date: today }, open.id))}>My period ended today</Button>
          : !onPeriod && <Button variant="contained" onClick={() => run(() => backend.save('periods', { start_date: today, end_date: null }))}>My period started today</Button>
      }>
        {day ? 'Counted from the first day of your last period.' : 'Log your periods here, and Patterns can compare them with how you feel.'}
      </PageTitle>
      {range && (
        <Typography sx={{ maxWidth: 520 }}>
          Your cycles so far have been {range} long. Syncsis does not guess the next date, because guesses are often wrong when cycles change.
        </Typography>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4, mb: 1 }}>
        <Typography variant="h2">Past periods</Typography>
        <Button onClick={() => setForm('new')}>Add a period</Button>
      </Box>
      {!periods.length ? <Empty>None yet. If you remember when your last one started, add it now.</Empty> : (
        <Sheet>
          {periods.map((p) => (
            <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2.5, py: 1.5 }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 650 }}>{shortDate(p.start_date)} to {p.end_date ? shortDate(p.end_date) : 'now'}</Typography>
                <Typography variant="body2" color="text.secondary">{plural(daysBetween(p.start_date, p.end_date ?? today) + 1, 'day')}</Typography>
              </Box>
              <Button onClick={() => setForm(p)} aria-label={`Edit period from ${shortDate(p.start_date)}`}>Edit</Button>
            </Box>
          ))}
        </Sheet>
      )}
      {form && <PeriodForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}
