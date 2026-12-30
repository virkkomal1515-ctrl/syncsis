import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { Empty, PageTitle, Sheet } from '../components/Bits.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import type { Note } from '../lib/types.ts'
import { useStore } from '../store.tsx'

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
      <TextField label="Title (if you want one)" value={title} onChange={(e) => setTitle(e.target.value)} slotProps={{ htmlInput: { maxLength: 200 } }} />
      <TextField label="What do you want to remember?" value={body} onChange={(e) => setBody(e.target.value)} required autoFocus multiline minRows={6} slotProps={{ htmlInput: { maxLength: 20000 } }} />
    </FormDialog>
  )
}

export function Notes() {
  const { data } = useStore()
  const [form, setForm] = useState<Note | 'new' | null>(null)
  const [search, setSearch] = useState('')
  useEffect(() => { document.title = 'Notes | Syncsis' }, [])

  const words = search.trim().toLowerCase()
  const notes = data.notes
    .filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(words))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))

  return (
    <>
      <PageTitle title="Notes" action={<Button variant="contained" onClick={() => setForm('new')}>Write a note</Button>}>
        For things you want to find again. Notes stay quiet and never ring.
      </PageTitle>
      {data.notes.length > 0 && <TextField fullWidth type="search" label="Find a note" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2, bgcolor: 'background.paper', borderRadius: 1 }} />}
      {!data.notes.length && <Empty>No notes yet. Try writing down where you keep your spare keys.</Empty>}
      {data.notes.length > 0 && !notes.length && <Empty>No note has those words. Try just one word.</Empty>}
      {notes.length > 0 && (
        <Sheet>
          {notes.map((n) => (
            <ButtonBase key={n.id} onClick={() => setForm(n)} sx={{ display: 'block', width: '100%', textAlign: 'left', p: 2.5, '&:hover': { bgcolor: '#fff' } }}>
              {n.title && <Typography variant="h3" component="h2">{n.title}</Typography>}
              <Box sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', whiteSpace: 'pre-line', overflowWrap: 'anywhere', typography: 'body1' }}>{n.body}</Box>
            </ButtonBase>
          ))}
        </Sheet>
      )}
      {form && <NoteForm old={form === 'new' ? undefined : form} close={() => setForm(null)} />}
    </>
  )
}
