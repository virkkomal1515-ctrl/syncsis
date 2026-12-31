import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { useId, useState } from 'react'
import { friendlyDate, longDate } from '../format.ts'
import { addDays } from '../lib/dates.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'
import { Pill, Pills } from './Pill.tsx'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const ARROWS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/** Every cell of a month grid, starting on Sunday. Null cells come before the 1st. */
function monthCells(month: string): (string | null)[] {
  const first = `${month}-01`
  const blanks = new Date(`${first}T12:00:00`).getDay()
  const days: (string | null)[] = Array(blanks).fill(null)
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d)
  return days
}

function Calendar({ value, min, max, onPick }: { value: string; min?: string; max?: string; onPick: (day: string) => void }) {
  const [month, setMonth] = useState(value.slice(0, 7))
  const id = useId()
  const allowed = (d: string) => (!min || d >= min) && (!max || d <= max)
  const cells = monthCells(month)
  const open = cells.filter((d): d is string => d !== null && allowed(d))
  // Tab stops at one day. The arrow keys move between the others.
  const tabStop = open.includes(value) ? value : open[0]
  const last = addDays(`${month}-01`, -1)
  const next = addDays(`${month}-28`, 7)

  const move = (e: React.KeyboardEvent, day: string) => {
    const step = ARROWS[e.key]
    if (!step) return
    e.preventDefault()
    const to = addDays(day, step)
    if (!allowed(to)) return
    setMonth(to.slice(0, 7))
    requestAnimationFrame(() => document.getElementById(`${id}${to}`)?.focus())
  }

  const arrow = (label: string, sign: string, to: string, off: boolean) => (
    <ButtonBase aria-label={label} disabled={off} onClick={() => setMonth(to.slice(0, 7))} sx={{ width: 44, height: 44, borderRadius: '50%', fontSize: '1.5rem', '&:hover': { bgcolor: colors.blush }, '&.Mui-disabled': { opacity: 0.3 } }}>{sign}</ButtonBase>
  )

  return (
    <Box sx={{ border: `1px solid ${colors.line}`, borderRadius: 1.5, p: 1.5, mt: 1.5, maxWidth: 360 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {arrow('Month before', '‹', last, !!min && last < min)}
        <Typography aria-live="polite" sx={{ fontWeight: 700 }}>
          {new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </Typography>
        {arrow('Month after', '›', next, !!max && `${next.slice(0, 7)}-01` > max)}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', justifyItems: 'center', rowGap: 0.25 }}>
        {WEEKDAYS.map((d) => <Typography key={d} aria-hidden variant="body2" color="text.secondary" sx={{ py: 0.5 }}>{d}</Typography>)}
        {cells.map((d, i) => d === null ? <span key={i} /> : (
          <ButtonBase
            key={d} id={`${id}${d}`} aria-label={longDate(d)} aria-pressed={d === value} disabled={!allowed(d)} tabIndex={d === tabStop ? 0 : -1}
            onClick={() => onPick(d)} onKeyDown={(e) => move(e, d)}
            sx={{
              width: 40, height: 40, borderRadius: '50%', fontSize: '1rem', '&:hover': { bgcolor: colors.blush }, '&.Mui-disabled': { opacity: 0.35 },
              ...(d === value && { bgcolor: colors.berry, color: '#fff', fontWeight: 700, '&:hover': { bgcolor: colors.berry } }),
            }}
          >
            {Number(d.slice(-2))}
          </ButtonBase>
        ))}
      </Box>
    </Box>
  )
}

/**
 * Picks a day. The likely days are one tap away, and "Another day" opens a calendar.
 * `ahead` offers days to come, otherwise days gone by. `none` adds a choice for leaving it empty.
 */
export function DayField({ label, value, onChange, ahead = false, min, max, none }: {
  label: string
  value: string
  onChange: (day: string) => void
  ahead?: boolean
  min?: string
  max?: string
  none?: string
}) {
  const { today } = useStore()
  const id = useId()
  const near = (ahead ? [0, 1, 2, 3] : [0, -1, -2]).map((n) => addDays(today, n)).filter((d) => (!min || d >= min) && (!max || d <= max))
  const [open, setOpen] = useState(false)
  const other = value !== '' && !near.includes(value)
  return (
    <Box role="group" aria-labelledby={id}>
      <Typography id={id} sx={{ fontWeight: 700, mb: 1 }}>{label}</Typography>
      <Pills>
        {none && <Pill on={value === ''} onClick={() => { onChange(''); setOpen(false) }}>{none}</Pill>}
        {near.map((d) => <Pill key={d} on={value === d} onClick={() => { onChange(d); setOpen(false) }}>{friendlyDate(d, today)}</Pill>)}
        <Pill on={other} expanded={open} onClick={() => setOpen(!open)}>{other ? friendlyDate(value, today) : 'Another day'}</Pill>
      </Pills>
      {open && <Calendar value={value || today} min={min} max={max} onPick={(d) => { onChange(d); setOpen(false) }} />}
    </Box>
  )
}
