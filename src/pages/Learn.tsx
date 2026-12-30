import Button from '@mui/material/Button'
import MuiLink from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { articles } from '../articles.ts'

export function Learn() {
  const { slug } = useParams()
  const article = articles.find((a) => a.slug === slug)
  useEffect(() => {
    if (article) document.title = `${article.title} | SyncSis`
    window.scrollTo(0, 0)
  }, [article])

  if (!article) return <Navigate to="/cycle" replace />
  return (
    <article style={{ maxWidth: 580 }}>
      <Button component={Link} to="/cycle" sx={{ ml: -2.5, mb: 1 }}>Back to my cycle</Button>
      <Typography variant="h1" sx={{ mb: 3 }}>{article.title}</Typography>
      {article.paragraphs.map((p) => <Typography key={p} sx={{ fontSize: '1.15rem', mb: 2.5 }}>{p}</Typography>)}
      {article.source && (
        <Typography variant="body2" color="text.secondary">
          Facts from <MuiLink href={article.source.url} target="_blank" rel="noreferrer">{article.source.name}</MuiLink>
        </Typography>
      )}
    </article>
  )
}
