import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { friendlyDate, friendlyTime } from '../format.ts'
import { startRinging, stopRinging, unlockSound } from '../lib/ringtone.ts'
import { dayFor, ringing, tick } from '../lib/reminders.ts'
import { useStore } from '../store.tsx'

const KEY = 'syncsis-quiet'
const SNOOZE = 10 * 60_000

/** For each reminder and day: when it may ring again. Kept in the browser so a refresh does not ring twice. */
function readQuiet(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

/** Rings while the app is open in a tab. Closed-app alerts would need web push. */
export function ReminderAlerts() {
  const { data, today, now, backend, run } = useStore()
  const [quiet, setQuiet] = useState(readQuiet)

  const keyOf = (id: number) => `${today}:${id}`
  const current = ringing(data.reminders, today, now).find((r) => !(quiet[keyOf(r.id)] > Date.now()))
  const currentKey = current && keyOf(current.id)

  // Browsers only allow sound after a tap, so get ready on the first one.
  useEffect(() => {
    window.addEventListener('pointerdown', unlockSound)
    return () => window.removeEventListener('pointerdown', unlockSound)
  }, [])

  useEffect(() => {
    if (!current) return
    startRinging()
    if ('Notification' in window && Notification.permission === 'granted') {
      // Android Chrome only allows notifications from a service worker and throws here.
      try { new Notification(current.title, { tag: currentKey, icon: '/icon.svg' }) } catch { /* the dialog still shows */ }
    }
    return stopRinging
  }, [currentKey])

  if (!current) return null

  const hush = (until: number) => {
    const next = Object.fromEntries(Object.entries({ ...quiet, [currentKey!]: until }).filter(([k]) => k.startsWith(today)))
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private window: it lasts until refresh */ }
    setQuiet(next)
  }
  const day = dayFor(current, today)

  return (
    <Dialog open maxWidth="xs" fullWidth aria-labelledby="ringing">
      <DialogTitle id="ringing" variant="h1" component="h2" sx={{ pt: 4 }}>{current.title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">
          {day < today ? `From ${friendlyDate(day, today)}, ` : ''}{friendlyTime(current.time)}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={() => hush(Number.MAX_SAFE_INTEGER)}>Not today</Button>
        <Button onClick={() => hush(Date.now() + SNOOZE)}>In 10 minutes</Button>
        <Button variant="contained" onClick={() => run(() => backend.setDone(current.id, day, true), (d) => ({ ...d, reminders: tick(d.reminders, current.id, day, true) }))}>Done</Button>
      </DialogActions>
    </Dialog>
  )
}
