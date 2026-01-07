import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'

function ArtsEntertainment() {
  const [artsArticles, setArtsArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    document.title = 'Arts & Entertainment — The Headlight'
    
    setTimeout(() => {
      const arts = articles.filter(article => 
        article.category === 'Arts & Culture' || 
        article.category === 'Entertainment' ||
        article.title.toLowerCase().includes('movie') ||
        article.title.toLowerCase().includes('music') ||
        article.title.toLowerCase().includes('theatre') ||
        article.title.toLowerCase().includes('art')
      )
      setArtsArticles(arts)
      setLoading(false)
    }, 500)
  }, [])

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

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading arts & entertainment content...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {artsArticles.map(article => (
            <article key={article.id} style={{ 
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--border-color)'
            }}>
              {article.imageUrl && (
                <img 
                  src={article.imageUrl} 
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
                  <span>By {article.author}</span>
                  <span>{article.publishedDate}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default ArtsEntertainment
