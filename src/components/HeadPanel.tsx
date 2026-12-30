import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { plural, shortDate } from '../format.ts'
import { addDays } from '../lib/dates.ts'
import type { Level } from '../lib/types.ts'
import { useStore } from '../store.tsx'
import { colors } from '../theme.ts'
import { headWords, Sun } from './Sun.tsx'

const DAYS = 28

export function HeadPanel({ value, onPick }: { value: Level | null; onPick: (level: Level) => void }) {
  const { data, today } = useStore()
  const heads = new Map(data.checkins.map((c) => [c.date, c.head]))
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i - DAYS + 1))
  const onPeriod = (d: string) => data.periods.some((p) => d >= p.start_date && d <= (p.end_date ?? today))
  const foggy = days.filter((d) => heads.get(d) === 1).length

  return (
    <Box sx={{ bgcolor: colors.plum, color: '#fff', borderRadius: 2.5, p: { xs: 2.5, sm: 4 } }}>
      <Typography variant="h1" component="h2" id="head-question">How is your head today?</Typography>

      <Box role="group" aria-labelledby="head-question" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: { xs: 1, sm: 2 }, my: 3 }}>
        {([1, 2, 3] as const).map((level) => (
          <ButtonBase
            key={level} aria-pressed={value === level} onClick={() => onPick(level)}
            sx={{
              flexDirection: 'column', gap: 2, py: 2.5, borderRadius: 3, border: '2px solid',
              borderColor: value === level ? colors.sun : 'transparent', bgcolor: value === level ? 'rgba(255,255,255,.08)' : 'transparent',
              '&:hover': { bgcolor: 'rgba(255,255,255,.08)' },
            }}
          >
            <Sun level={level} size={76} />
            <Typography component="span" sx={{ fontSize: '1.15rem', fontWeight: 650 }}>{headWords[level]}</Typography>
          </ButtonBase>
        ))}
      </Box>

      <Box component="ol" aria-label="Last 28 days" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(14, 1fr)', sm: 'repeat(28, 1fr)' }, rowGap: 1.5 }}>
        {days.map((d) => {
          const head = heads.get(d) ?? null
          const label = `${shortDate(d)}: ${head ? headWords[head].toLowerCase() : 'no check-in'}${onPeriod(d) ? ', period' : ''}`
          return (
            <Box component="li" key={d} title={label} sx={{ display: 'grid', justifyItems: 'center', gap: 0.75 }}>
              <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>{label}</Box>
              <Sun level={head} size={15} />
              <Box aria-hidden sx={{ width: '100%', height: 3, bgcolor: onPeriod(d) ? '#F08BA8' : 'transparent' }} />
            </Box>
          )
        })}
      </Box>
      <Typography variant="body2" sx={{ mt: 1.5, color: '#D9CFDD' }}>
        {foggy ? `${plural(foggy, 'foggy day')} in the last four weeks.` : 'Your last four weeks.'} A pink line marks your period.
      </Typography>
    </Box>
  )
}
