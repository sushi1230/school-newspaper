import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { articles as mockArticles } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'

function ArtsEntertainment() {
  const { articles: liveArticles } = useArticles('published')
  const articles = liveArticles.length > 0 ? liveArticles : mockArticles
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    document.title = 'Arts & Entertainment — The Headlight'
  }, [])

  const artsArticles = useMemo(() =>
    articles.filter(article =>
      article.category === 'Arts & Culture' ||
      article.category === 'Entertainment' ||
      article.title.toLowerCase().includes('movie') ||
      article.title.toLowerCase().includes('music') ||
      article.title.toLowerCase().includes('theatre') ||
      article.title.toLowerCase().includes('art')
    ), [articles])

  const filteredArts = useMemo(() =>
    activeFilter === 'all'
      ? artsArticles
      : artsArticles.filter(a =>
          a.title.toLowerCase().includes(activeFilter) ||
          (a.category || '').toLowerCase().includes(activeFilter)
        )
  , [artsArticles, activeFilter])

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'movies', label: 'Movies' },
    { key: 'music', label: 'Music' },
    { key: 'theatre', label: 'Theatre' },
    { key: 'visual', label: 'Visual Art' },
    { key: 'books', label: 'Books' }
  ]

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Arts & Entertainment</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Reviews, creative works, cultural events, and media features.
        </p>
        
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {filters.map(filter => (
            <button
              key={filter.key}
              className={activeFilter === filter.key ? 'primary' : 'secondary'}
              onClick={() => setActiveFilter(filter.key)}
              style={{ fontSize: 14, padding: '8px 16px' }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

        {filteredArts.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 'var(--space-xl)' }}>
            No articles in this category yet.
          </p>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {filteredArts.map(article => (
            <article key={article.id} style={{ 
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--border-color)'
            }}>
              {article.image && (
                <img 
                  src={article.image} 
                  alt={article.title}
                  style={{ width: '100%', height: 200, objectFit: 'cover' }}
                />
              )}
              <div style={{ padding: 20 }}>
                <h3 style={{ margin: 0, marginBottom: 8 }}>
                  <Link to={`/article/${article.id}`} style={{ color: 'inherit' }}>
                    {article.title}
                  </Link>
                </h3>
                <p style={{ margin: 0, marginBottom: 12, color: 'var(--text-secondary)', fontSize: 14 }}>
                  {article.excerpt}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <span>By {(article.writers || article.authors || []).join(', ')}</span>
                  <span>{article.date || formatDate(article.publishedAt)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
    </main>
  )
}

export default ArtsEntertainment
