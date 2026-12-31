import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded'
import KeyboardArrowUpRounded from '@mui/icons-material/KeyboardArrowUpRounded'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useId, useState } from 'react'
import { hour12, stepHour, stepMinute, withHalf, withHour, withMinute } from '../lib/time.ts'
import { colors } from '../theme.ts'
import { Pill, Pills } from './Pill.tsx'

const usual = [['Morning', '09:00'], ['Noon', '12:00'], ['Afternoon', '15:00'], ['Evening', '19:00'], ['Night', '21:00']] as const

/** One big number with an arrow above and below. You can also type in it. */
function Dial({ label, text, step, type }: { label: string; text: string; step: (by: 1 | -1) => void; type: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const arrow = (by: 1 | -1) => (
    <IconButton aria-label={`${label} ${by > 0 ? 'up' : 'down'}`} onClick={() => { setDraft(null); step(by) }} sx={{ width: 64, height: 44, borderRadius: 1.5, color: colors.berry }}>
      {by > 0 ? <KeyboardArrowUpRounded /> : <KeyboardArrowDownRounded />}
    </IconButton>
  )
  return (
    <Box sx={{ display: 'grid', justifyItems: 'center' }}>
      {arrow(1)}
      <Box
        component="input" aria-label={label} inputMode="numeric" autoComplete="off" maxLength={2} value={draft ?? text}
        onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const digits = e.target.value.replace(/\D/g, '')
          setDraft(digits)
          if (digits) type(Number(digits))
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
          e.preventDefault()
          setDraft(null)
          step(e.key === 'ArrowUp' ? 1 : -1)
        }}
        sx={{ width: 76, height: 64, textAlign: 'center', font: 'inherit', fontSize: '2.2rem', fontWeight: 800, color: 'text.primary', border: 0, borderRadius: 1.5, bgcolor: '#fff', '&:focus-visible': { outline: `3px solid ${colors.berry}` } }}
      />
      {arrow(-1)}
    </Box>
  )
}

/** Picks a time without a list to scroll. `value` is "HH:MM" on a 24-hour clock. */
export function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (time: string) => void }) {
  const id = useId()
  const half = value < '12:00' ? 'AM' : 'PM'
  return (
    <Box role="group" aria-labelledby={id}>
      <Typography id={id} sx={{ fontWeight: 700, mb: 1 }}>{label}</Typography>
      <Pills>
        {usual.map(([name, time]) => <Pill key={name} on={value === time} onClick={() => onChange(time)}>{name}</Pill>)}
      </Pills>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1.5, py: 1, borderRadius: 1.5, bgcolor: colors.blush }}>
        <Dial label="Hour" text={String(hour12(value))} step={(by) => onChange(stepHour(value, by))} type={(n) => onChange(withHour(value, n))} />
        <Typography aria-hidden sx={{ fontSize: '2.2rem', fontWeight: 800 }}>:</Typography>
        <Dial label="Minute" text={value.slice(3)} step={(by) => onChange(stepMinute(value, by))} type={(n) => onChange(withMinute(value, n))} />
        <Box sx={{ display: 'grid', gap: 1, ml: 1 }}>
          {(['AM', 'PM'] as const).map((h) => <Pill key={h} on={half === h} onClick={() => onChange(withHalf(value, h))}>{h}</Pill>)}
        </Box>
      </Box>
    </Box>
  )
}
