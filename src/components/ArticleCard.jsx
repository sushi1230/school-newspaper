import './ArticleCard.css'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

function ArticleCard({ article }) {
  const navigate = useNavigate()

  const handleOpen = useCallback(() => {
    if (article?.id) {
      navigate(`/article/${article.id}`)
    }
  }, [article, navigate])
  const rawDate = article.publishedAt || article.date
  let formattedDate = rawDate
  let isoTitle = undefined

  if (rawDate) {
    const d = new Date(rawDate)
    if (!Number.isNaN(d.getTime())) {
      formattedDate = new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(d)
      isoTitle = d.toISOString()
    }
  }

  return (
    <article className="article-card">
      <div className="article-image">
        <img src={article.image} alt={article.title} />
        <span className="category-badge">{article.category}</span>
      </div>
      <div className="article-content">
        <h3 className="article-title" onClick={handleOpen} style={{ cursor: 'pointer' }}>{article.title}</h3>
        <p className="article-excerpt">{article.excerpt}</p>
        <div className="article-footer">
          <span className="article-author">
            {(() => {
              const writers = article.writers || article.authors || []
              const editors = article.editors || []
              const copyEditors = article.copyEditors || []
              const artists = article.artists || []
              const parts = []
              if (writers.length) parts.push(`By ${writers.join(', ')}`)
              if (editors.length) parts.push(`Ed. ${editors.join(', ')}`)
              if (copyEditors.length) parts.push(`Copy ${copyEditors.join(', ')}`)
              if (artists.length) parts.push(`Art ${artists.join(', ')}`)
              return parts.join(' • ')
            })()}
          </span>
          <span className="article-date" title={isoTitle}>Published {formattedDate}</span>
        </div>
      </div>
    </article>
  )
}

export default ArticleCard
