import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { useState, type ReactNode } from 'react'
import { colors } from '../theme.ts'

export function PageTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'end', justifyContent: 'space-between', mb: 3 }}>
      <Box sx={{ maxWidth: 520 }}>
        <Typography variant="h1">{title}</Typography>
        {children && <Typography color="text.secondary" sx={{ mt: 1 }}>{children}</Typography>}
      </Box>
      {action}
    </Box>
  )
}

/** A plain sheet of rows. */
export function Sheet({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', border: `1px solid ${colors.line}`, borderRadius: 1.5, overflow: 'hidden', '&& > * + *': { borderTop: `1px solid ${colors.line}` } }}>
      {children}
    </Box>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <Typography color="text.secondary" sx={{ py: 2, maxWidth: 440 }}>{children}</Typography>
}

export function DeleteButton({ what, onDelete }: { what: string; onDelete: () => void }) {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button color="error" onClick={() => setAsking(true)}>Delete</Button>
      <Dialog open={asking} onClose={() => setAsking(false)}>
        <DialogTitle>Delete this {what}? You cannot get it back.</DialogTitle>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setAsking(false)}>Keep it</Button>
          <Button color="error" variant="contained" onClick={() => { setAsking(false); onDelete() }}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
