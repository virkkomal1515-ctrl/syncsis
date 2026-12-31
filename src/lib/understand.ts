import { addDays, toISO } from './dates.ts'
import { startDay } from './reminders.ts'
import type { Reminder } from './types.ts'

export type Alarm = Pick<Reminder, 'date' | 'time' | 'repeat'>
export interface Understood { kind: 'note' | 'reminder' | 'period'; title: string; alarm: Alarm | null }

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const PARTS: Record<string, string> = { morning: '09:00', noon: '12:00', afternoon: '14:00', evening: '19:00', tonight: '20:00', night: '21:00' }
const pad = (n: number) => String(n).padStart(2, '0')
export const clockOf = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`

export function alarmIn(now: Date, minutes: number): Alarm {
  const d = new Date(now.getTime() + minutes * 60_000)
  return { date: toISO(d), time: clockOf(d), repeat: 'once' }
}

/**
 * Reads one typed line and works out what to do with it. Simple rules, no AI, and nothing leaves the browser.
 * The screen always shows the answer before saving, so a wrong guess is one tap to fix.
 */
export function understand(text: string, now: Date): Understood {
  const whole = text.trim()
  if (/^((my )?periods? (has |have |just )?(started|came|began|is here)|(i )?(just )?got my period)( today)?[.!]*$/i.test(whole)) {
    return { kind: 'period', title: whole, alarm: null }
  }

  let rest = whole
  /** Finds a phrase and cuts it out, so it does not end up in the title. */
  const take = (pattern: RegExp) => {
    const m = rest.match(pattern)
    if (m) rest = `${rest.slice(0, m.index)} ${rest.slice(m.index! + m[0].length)}`
    return m
  }

  const asked = take(/^(please )?(remind me( to| about)?|remember to|don'?t (let me )?forget( to)?)\b/i)
  const wait = take(/\bin (an?|\d{1,3}) ?(minutes?|mins?|hours?|hrs?)\b/i)
  const daily = take(/\b(every ?day|daily)\b/i) ?? take(/\bevery (?=morning|afternoon|evening|night)/i)

  let day: string | null = null
  const today = toISO(now)
  const inDays = take(/\bin (\d{1,3}) days?\b/i)
  const named = take(/\b(on |this |next )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i)
  const near = take(/\b(today|tomorrow|tmrw)\b/i)
  if (inDays) day = addDays(today, Number(inDays[1]))
  else if (near) day = near[1].toLowerCase() === 'today' ? today : addDays(today, 1)
  else if (named) day = addDays(today, (WEEKDAYS.indexOf(named[2].toLowerCase()) - now.getDay() + 7) % 7 || 7)

  let time: string | null = null
  const clock = take(/\b(?:at )?(1[0-2]|0?[1-9])(?::([0-5]\d))? ?([ap])\.?m\b\.?/i)
    ?? take(/\b(?:at )?([01]?\d|2[0-3]):([0-5]\d)\b/i)
    ?? take(/\bat (1[0-2]|[1-9])\b(?=\s*(?:$|[,.!?]|(?:on|in|for|with|to|and)\b))/i)
  if (clock) {
    let hour = Number(clock[1])
    if (clock[3]) hour = (hour % 12) + (clock[3].toLowerCase() === 'p' ? 12 : 0)
    // "at 5" almost always means the afternoon, "at 9" the morning.
    else if (!clock[2] && hour < 8) hour += 12
    time = `${pad(hour)}:${clock[2] ?? '00'}`
  }
  const part = take(/\b(?:in the |this |at )?(morning|noon|afternoon|evening|tonight|night)\b/i)
  if (part) time ??= PARTS[part[1].toLowerCase()]

  if (!asked && !wait && !daily && !day && !time) return { kind: 'note', title: whole, alarm: null }

  const tidy = rest.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/^[\s,.]+|[\s,.]+$/g, '').replace(/\s(at|on|by|in)$/i, '')
  const title = tidy ? tidy[0].toUpperCase() + tidy.slice(1) : whole
  const rings = (alarm: Alarm): Understood => ({ kind: 'reminder', title, alarm })

  if (wait) return rings(alarmIn(now, (Number(wait[1]) || 1) * (/^h/i.test(wait[2]) ? 60 : 1)))
  if (daily) return rings({ date: startDay(time ?? '09:00', today, clockOf(now)), time: time ?? '09:00', repeat: 'daily' })
  if (time) {
    // "Call Mia at 9am" said at 10am means tomorrow.
    return rings({ date: day ?? (time > clockOf(now) ? today : addDays(today, 1)), time, repeat: 'once' })
  }
  if (day && day !== today) return rings({ date: day, time: '09:00', repeat: 'once' })
  return rings(alarmIn(now, 60))
}
