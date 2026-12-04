import './ArticleCard.css'
import { useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { toDate } from '../utils/timestamp'

function ArticleCard({ article }) {
  const navigate = useNavigate()

  const handleOpen = useCallback(() => {
    if (article?.id) {
      navigate(`/article/${article.id}`)
    }
  }, [article, navigate])

  const rawDate = article.publishedAt || article.date
  let formattedDate = ''
  let isoTitle = undefined

  if (rawDate) {
    const d = toDate(rawDate)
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
    <article
      className="article-card"
      onClick={handleOpen}
      role="link"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleOpen()
        }
      }}
      aria-label={`Read article: ${article.title}${article.category ? ` in ${article.category}` : ''}`}
    >
      <div className="article-image">
        <img
          src={article.image}
          alt={article.imageAlt || `Featured image for ${article.title}`}
          loading="lazy"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.style.opacity = '0' }}
        />
        {article.category && (
          <Link
            to={`/category/${article.category.toLowerCase().replace(/\s+/g, '-')}`}
            className="category-badge"
            aria-label={`Category: ${article.category}`}
            onClick={e => e.stopPropagation()}
          >
            {article.category}
          </Link>
        )}
      </div>
      <div className="article-content">
        <h3 className="article-title">{article.title}</h3>
        <p className="article-excerpt">{article.excerpt}</p>
        <div className="article-footer">
          <span className="article-author" aria-label="Article contributors">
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
          <time className="article-date" dateTime={isoTitle} title={isoTitle}>
            {formattedDate}
          </time>
        </div>
      </div>
    </article>
  )
}

ArticleCard.propTypes = {
  article: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string.isRequired,
    excerpt: PropTypes.string,
    image: PropTypes.string.isRequired,
    imageAlt: PropTypes.string,
    category: PropTypes.string,
    publishedAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    date: PropTypes.string,
    writers: PropTypes.arrayOf(PropTypes.string),
    authors: PropTypes.arrayOf(PropTypes.string),
    editors: PropTypes.arrayOf(PropTypes.string),
    copyEditors: PropTypes.arrayOf(PropTypes.string),
    artists: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
}

export default ArticleCard
