import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { ReactNode } from 'react'
import { useOnce } from '../lib/useOnce.ts'
import { DeleteButton } from './Bits.tsx'

/** Mount it only while it is open, so each opening starts with fresh fields. */
export function FormDialog({ title, what, save, remove, close, blocked = false, children }: {
  title: string
  what: string
  save: () => Promise<boolean>
  remove?: () => Promise<boolean>
  close: () => void
  /** True while something in the form still has to be fixed. */
  blocked?: boolean
  children: ReactNode
}) {
  const [busy, once] = useOnce()
  const phone = useMediaQuery('(max-width:600px)')
  const then = (action: () => Promise<boolean>) => once(async () => { if (await action()) close() })
  return (
    <Dialog open fullWidth maxWidth="sm" fullScreen={phone} onClose={(_e, why) => why === 'escapeKeyDown' && close()}>
      <form style={{ display: 'contents' }} onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void then(save) }}>
        <DialogTitle variant="h2" component="h2">{title}</DialogTitle>
        <DialogContent><Stack spacing={3} sx={{ pt: 1 }}>{children}</Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {remove && <DeleteButton what={what} onDelete={() => void then(remove)} />}
          <span style={{ flex: 1 }} />
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={busy || blocked}>{busy ? 'Saving' : `Save ${what}`}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
