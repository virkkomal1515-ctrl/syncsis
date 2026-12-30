import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Empty, PageTitle } from '../components/Bits.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { headWords } from '../components/Sun.tsx'
import { longDate } from '../format.ts'
import type { JournalEntry } from '../lib/types.ts'
import { useStore } from '../store.tsx'

const prompts = ['What felt heavy today?', 'What helped, even a little?', 'What can wait until tomorrow?', 'What did your body ask for today?']

function JournalForm({ old, close }: { old?: JournalEntry; close: () => void }) {
  const { today, backend, run } = useStore()
  const [date, setDate] = useState(old?.date ?? today)
  const [body, setBody] = useState(old?.body ?? '')
  return (
    <FormDialog
      title={old ? 'Edit entry' : 'New entry'} what="entry" close={close}
      save={() => run(() => backend.save('journal', { date, body }, old?.id))}
      remove={old && (() => run(() => backend.remove('journal', old.id)))}
    >
      <TextField type="date" label="Which day?" value={date} onChange={(e) => setDate(e.target.value)} required slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
      <TextField label="Your words" helperText={`Stuck? ${prompts[Number(date.slice(-2)) % prompts.length || 0]}`} value={body} onChange={(e) => setBody(e.target.value)} required autoFocus multiline minRows={8} slotProps={{ htmlInput: { maxLength: 20000 } }} />
    </FormDialog>
  )
}

export function Journal() {
  const { data } = useStore()
  const [form, setForm] = useState<JournalEntry | 'new' | null>(null)
  useEffect(() => { document.title = 'Journal | Syncsis' }, [])
  const entries = [...data.journal].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  return (
    <>
      <PageTitle title="Journal" action={<Button variant="contained" onClick={() => setForm('new')}>Write today</Button>}>
        A place to put the day down. One line is enough.
      </PageTitle>
      {!entries.length && <Empty>Nothing here yet. Start with how you feel right now.</Empty>}
      {entries.map((e) => {
        const head = data.checkins.find((c) => c.date === e.date)?.head
        return (
          <Box component="article" key={e.id} sx={{ maxWidth: 620, py: 3, borderTop: '1px solid rgba(56,32,63,.18)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h3" component="h2">{longDate(e.date)}</Typography>
              <Button onClick={() => setForm(e)} aria-label={`Edit entry for ${longDate(e.date)}`}>Edit</Button>
            </Box>
            {head && <Typography variant="body2" color="text.secondary">{headWords[head]} head that day</Typography>}
            <Typography sx={{ mt: 1, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontSize: '1.08rem' }}>{e.body}</Typography>
          </Box>
        )
      })}
      {form && <JournalForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}
