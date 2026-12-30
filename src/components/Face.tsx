import type { Feeling } from '../lib/feelings.ts'
import { colors } from '../theme.ts'

const line = { fill: 'none', stroke: colors.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const looks: Record<Feeling, React.ReactNode> = {
  good: <><path {...line} d="M22 32q4-5 8 0M42 32q4-5 8 0" /><path {...line} d="M27 42q9 9 18 0" /></>,
  tired: <><path {...line} d="M21 34h9M42 34h9M32 46h8" /><path {...line} strokeWidth={2.5} stroke={colors.berry} d="M54 8h8l-8 9h8" /></>,
  foggy: (
    <>
      <circle cx="26" cy="37" r="2.6" fill={colors.ink} /><circle cx="46" cy="37" r="2.6" fill={colors.ink} />
      <path {...line} d="M30 47q3-3 6 0t6 0" />
      <path d="M17 27a8 8 0 0 1 4-15 12 12 0 0 1 23-2 9 9 0 0 1 11 17z" fill="#fff" stroke={colors.berry} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  low: <><circle cx="26" cy="33" r="2.6" fill={colors.ink} /><circle cx="46" cy="33" r="2.6" fill={colors.ink} /><path {...line} d="M28 48q8-7 16 0" /><path d="M50 38q5 7 0 9-5-2 0-9" fill={colors.berry} /></>,
  crampy: <><path {...line} d="M22 28l7 5-7 5M50 28l-7 5 7 5" /><path {...line} d="M27 48l4-3 5 3 5-3 4 3" /></>,
  sleepless: <><circle cx="26" cy="33" r="6" fill="#fff" stroke={colors.ink} strokeWidth="2.5" /><circle cx="46" cy="33" r="6" fill="#fff" stroke={colors.ink} strokeWidth="2.5" /><circle cx="26" cy="34" r="2" fill={colors.ink} /><circle cx="46" cy="34" r="2" fill={colors.ink} /><path {...line} strokeWidth={2} d="M22 43q4 2 8 0M42 43q4 2 8 0" /><path {...line} d="M32 51h8" /></>,
}

/** SyncSis herself: one soft pink blob, six moods. */
export function Face({ mood, size = 64 }: { mood: Feeling; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 66" aria-hidden style={{ flexShrink: 0 }}>
      <path d="M36 7c17 0 28 11 28 28S53 62 36 62 8 52 8 35 19 7 36 7z" fill="#F9A8CC" />
      <ellipse cx="18" cy="42" rx="4.5" ry="3" fill="#F272A9" /><ellipse cx="54" cy="42" rx="4.5" ry="3" fill="#F272A9" />
      {looks[mood]}
    </svg>
  )
}
