import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useState, type ReactNode } from 'react'
import { DeleteButton } from './Bits.tsx'

/** Mount it only while it is open, so each opening starts with fresh fields. */
export function FormDialog({ title, what, save, remove, close, children }: {
  title: string
  what: string
  save: () => Promise<boolean>
  remove?: () => Promise<boolean>
  close: () => void
  children: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const phone = useMediaQuery('(max-width:600px)')
  const then = async (action: () => Promise<boolean>) => {
    setBusy(true)
    if (await action()) close()
    else setBusy(false)
  }
  return (
    <Dialog open fullWidth maxWidth="sm" fullScreen={phone} onClose={(_e, why) => why === 'escapeKeyDown' && close()}>
      <form style={{ display: 'contents' }} onSubmit={(e) => { e.preventDefault(); void then(save) }}>
        <DialogTitle variant="h2" component="h2">{title}</DialogTitle>
        <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>{children}</Stack></DialogContent>
        <DialogActions sx={{ p: 2 }}>
          {remove && <DeleteButton what={what} onDelete={() => void then(remove)} />}
          <span style={{ flex: 1 }} />
          <Button onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={busy}>Save {what}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
