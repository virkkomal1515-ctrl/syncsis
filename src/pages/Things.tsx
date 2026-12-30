import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Empty, Sheet } from '../components/Bits.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { ReminderForm } from '../components/ReminderForm.tsx'
import { ReminderRow } from '../components/ReminderRow.tsx'
import { longDate } from '../format.ts'
import { feelings, readFeelings } from '../lib/feelings.ts'
import { dueToday, isDone } from '../lib/reminders.ts'
import type { JournalEntry, Note, Reminder } from '../lib/types.ts'
import { useStore } from '../store.tsx'

const clamp = { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-line', overflowWrap: 'anywhere', typography: 'body1' }

function NoteForm({ old, close }: { old?: Note; close: () => void }) {
  const { backend, run } = useStore()
  const [title, setTitle] = useState(old?.title ?? '')
  const [body, setBody] = useState(old?.body ?? '')
  return (
    <FormDialog
      title={old ? 'Edit note' : 'New note'} what="note" close={close}
      save={() => run(() => backend.save('notes', { title: title.trim(), body }, old?.id))}
      remove={old && (() => run(() => backend.remove('notes', old.id)))}
    >
      <TextField label="What do you want to remember?" value={body} onChange={(e) => setBody(e.target.value)} required autoFocus multiline minRows={5} slotProps={{ htmlInput: { maxLength: 20000 } }} />
      <TextField label="Title (only if you want one)" value={title} onChange={(e) => setTitle(e.target.value)} slotProps={{ htmlInput: { maxLength: 200 } }} />
    </FormDialog>
  )
}

function JournalForm({ old, close }: { old?: JournalEntry; close: () => void }) {
  const { today, backend, run } = useStore()
  const [date, setDate] = useState(old?.date ?? today)
  const [body, setBody] = useState(old?.body ?? '')
  return (
    <FormDialog
      title={old ? 'Edit entry' : 'How was it?'} what="entry" close={close}
      save={() => run(() => backend.save('journal', { date, body }, old?.id))}
      remove={old && (() => run(() => backend.remove('journal', old.id)))}
    >
      <TextField label="One line is enough" value={body} onChange={(e) => setBody(e.target.value)} required autoFocus multiline minRows={5} slotProps={{ htmlInput: { maxLength: 20000 } }} />
      <TextField type="date" label="Which day?" value={date} onChange={(e) => setDate(e.target.value)} required slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
    </FormDialog>
  )
}

function Reminders() {
  const { data, today } = useStore()
  const [form, setForm] = useState<Reminder | 'new' | null>(null)
  const [permission, setPermission] = useState('Notification' in window ? Notification.permission : 'denied')
  const later = data.reminders.filter((r) => r.date > today).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const past = data.reminders.filter((r) => r.repeat === 'once' && r.date < today && isDone(r, today)).sort((a, b) => b.date.localeCompare(a.date))
  const section = (title: string, list: Reminder[]) => list.length > 0 && (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h2" sx={{ mb: 1.5 }}>{title}</Typography>
      <Sheet>{list.map((r) => <ReminderRow key={r.id} reminder={r} onEdit={() => setForm(r)} />)}</Sheet>
    </Box>
  )
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>These ring while SyncSis is open in a tab. For medicine, keep your phone alarm on too.</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        <Button variant="contained" onClick={() => setForm('new')}>Add a reminder</Button>
        {permission === 'default' && <Button variant="outlined" onClick={async () => setPermission(await Notification.requestPermission())}>Show pop-ups too</Button>}
      </Box>
      {!data.reminders.length && <Empty>Nothing to ring about yet.</Empty>}
      {section('Today', dueToday(data.reminders, today))}
      {section('Coming up', later)}
      {section('Finished', past)}
      {form && <ReminderForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}

function Notes() {
  const { data } = useStore()
  const [form, setForm] = useState<Note | 'new' | null>(null)
  const [search, setSearch] = useState('')
  const words = search.trim().toLowerCase()
  const notes = data.notes
    .filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(words))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Things to find again later. Notes never ring.</Typography>
      <Button variant="contained" onClick={() => setForm('new')}>Write a note</Button>
      {data.notes.length > 5 && <TextField fullWidth type="search" label="Find a note" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mt: 3 }} />}
      {!data.notes.length && <Empty>No notes yet. Where do you keep your spare keys?</Empty>}
      {data.notes.length > 0 && !notes.length && <Empty>No note has those words. Try just one word.</Empty>}
      {notes.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Sheet>
            {notes.map((n) => (
              <ButtonBase key={n.id} onClick={() => setForm(n)} sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2.5 }}>
                {n.title && <Typography variant="h3" component="h2">{n.title}</Typography>}
                <Box sx={clamp}>{n.body}</Box>
              </ButtonBase>
            ))}
          </Sheet>
        </Box>
      )}
      {form && <NoteForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}

function Journal() {
  const { data } = useStore()
  const [form, setForm] = useState<JournalEntry | 'new' | null>(null)
  const entries = [...data.journal].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
  return (
    <>
      <Typography color="text.secondary" sx={{ mb: 2 }}>A place to put the day down.</Typography>
      <Button variant="contained" onClick={() => setForm('new')}>Write today</Button>
      {!entries.length && <Empty>Nothing here yet.</Empty>}
      {entries.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Sheet>
            {entries.map((e) => {
              const felt = readFeelings(data.checkins.find((c) => c.date === e.date)).map((id) => feelings.find((f) => f.id === id)!.label.toLowerCase())
              return (
                <ButtonBase key={e.id} onClick={() => setForm(e)} sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2.5 }}>
                  <Typography variant="h3" component="h2">{longDate(e.date)}</Typography>
                  {felt.length > 0 && <Typography variant="body2" color="text.secondary">You felt: {felt.join(', ')}</Typography>}
                  <Box sx={{ ...clamp, mt: 0.5 }}>{e.body}</Box>
                </ButtonBase>
              )
            })}
          </Sheet>
        </Box>
      )}
      {form && <JournalForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}

const tabs = { reminders: { label: 'Reminders', page: Reminders }, notes: { label: 'Notes', page: Notes }, journal: { label: 'Journal', page: Journal } }

export function Things() {
  const { tab = 'reminders' } = useParams()
  useEffect(() => { document.title = 'My things | SyncSis' }, [])
  if (!Object.hasOwn(tabs, tab)) return <Navigate to="/things" replace />
  const Page = tabs[tab as keyof typeof tabs].page
  return (
    <Box sx={{ maxWidth: 640 }}>
      <Typography variant="h1">My things</Typography>
      <Tabs component="nav" aria-label="My things" value={tab} sx={{ mb: 3 }}>
        {Object.entries(tabs).map(([id, t]) => <Tab key={id} value={id} label={t.label} component={Link} to={`/things/${id}`} sx={{ fontSize: '1rem', px: 1.5 }} />)}
      </Tabs>
      <Page />
    </Box>
  )
}
