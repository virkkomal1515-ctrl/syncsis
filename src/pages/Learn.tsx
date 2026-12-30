import ButtonBase from '@mui/material/ButtonBase'
import Button from '@mui/material/Button'
import MuiLink from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { articles } from '../articles.ts'
import { PageTitle, Sheet } from '../components/Bits.tsx'

export function Learn() {
  const { slug } = useParams()
  const article = articles.find((a) => a.slug === slug)
  useEffect(() => {
    document.title = `${article?.title ?? 'Learn'} | Syncsis`
    window.scrollTo(0, 0)
  }, [article])

  if (slug && !article) return <Navigate to="/learn" replace />
  if (article) {
    return (
      <article style={{ maxWidth: 580 }}>
        <Button component={Link} to="/learn" sx={{ ml: -2, mb: 1 }}>All articles</Button>
        <Typography variant="h1" sx={{ mb: 3 }}>{article.title}</Typography>
        {article.paragraphs.map((p) => <Typography key={p} sx={{ fontSize: '1.2rem', mb: 2.5 }}>{p}</Typography>)}
        {article.source && (
          <Typography variant="body2" color="text.secondary">
            Facts from <MuiLink href={article.source.url} target="_blank" rel="noreferrer">{article.source.name}</MuiLink>
          </Typography>
        )}
      </article>
    )
  }
  return (
    <>
      <PageTitle title="Learn">Short reads about your body, in plain words.</PageTitle>
      <Sheet>
        {articles.map((a) => (
          <ButtonBase key={a.slug} component={Link} to={`/learn/${a.slug}`} sx={{ display: 'block', p: 2.5, '&:hover': { bgcolor: '#fff' } }}>
            <Typography variant="h3" component="h2">{a.title}</Typography>
            <Typography color="text.secondary">{a.short}</Typography>
          </ButtonBase>
        ))}
      </Sheet>
    </>
  )
}
