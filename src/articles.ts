export interface Article {
  slug: string
  title: string
  short: string
  paragraphs: string[]
  source?: { name: string; url: string }
}

const cycleSource = {
  name: 'MSD Manual, Menstrual Cycle',
  url: 'https://www.msdmanuals.com/home/women-s-health-issues/biology-of-the-female-reproductive-system/menstrual-cycle',
}

export const articles: Article[] = [
  {
    slug: 'what-is-a-hormone',
    title: 'What is a hormone?',
    short: 'Tiny messages that travel in your blood.',
    paragraphs: [
      'Think of your body as a big house. Hormones are little notes passed from room to room.',
      'One part of the body writes a note. The blood carries it. Another part reads it and does something: wake up, get hungry, grow, rest.',
      'The amounts go up and down all the time. That is normal. It is how the notes work.',
    ],
  },
  {
    slug: 'two-cycle-hormones',
    title: 'Two hormones that run your cycle',
    short: 'Estrogen builds. Progesterone keeps things ready.',
    paragraphs: [
      'Estrogen is the builder. In the first part of a cycle it helps the lining of the womb grow thick.',
      'Progesterone is the caretaker. It rises after an egg is released and keeps that lining ready.',
      'If there is no pregnancy, both drop. The lining comes away, and that is a period. Then the building starts again.',
    ],
    source: cycleSource,
  },
  {
    slug: 'not-28-days',
    title: 'Your cycle does not have to be 28 days',
    short: 'Most people are not a neat 28.',
    paragraphs: [
      'You count a cycle from the first day of one period to the day before the next one.',
      'Doctors usually call about 24 to 38 days the normal range. Plenty of people fall outside it.',
      'If your cycle is often much shorter or longer than that, changes suddenly or stops, tell a doctor. The dates you log here will help them.',
    ],
    source: cycleSource,
  },
  {
    slug: 'pcos-is-now-pmos',
    title: 'PCOS has a new name: PMOS',
    short: 'Same condition, better name.',
    paragraphs: [
      'In May 2026, PCOS was renamed PMOS. It stands for polyendocrine metabolic ovarian syndrome.',
      'That is a long name for a simple idea: many hormones are involved, and it touches the whole body, not just the ovaries. It can affect weight, mood, skin and periods.',
      'It is common, too. About 1 in 8 women have it. You may see both names for a few years while everyone switches over.',
    ],
    source: { name: 'Endocrine Society, May 2026', url: 'https://www.endocrine.org/news-and-advocacy/news-room/2026/pcos-name-change' },
  },
  {
    slug: 'brain-fog',
    title: 'What people mean by brain fog',
    short: 'When thinking feels like walking through mist.',
    paragraphs: [
      'You walk into a room and forget why. You read one line three times. Words go missing.',
      'Brain fog is an everyday name for that feeling. It is not an illness by itself, and many different things can bring it on, such as poor sleep or stress.',
      'On those days, let something else do the remembering. Write it down, set a reminder and do one small thing at a time.',
      'If it is new, getting worse or making daily life hard, please talk to a doctor.',
    ],
  },
]
