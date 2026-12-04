import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { articles as mockArticles } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'

function News() {
  const { articles: liveArticles } = useArticles('published')
  const articles = liveArticles.length > 0 ? liveArticles : mockArticles

  useEffect(() => {
    document.title = 'News — The Headlight'
  }, [])

  const newsArticles = useMemo(() =>
    articles.filter(a =>
      a.category === 'News' ||
      a.category === 'Campus News' ||
      a.category === 'Community'
    ), [articles])

  return (
    <main className="main-content">
      <div style={{ maxWidth: 900, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
        <h1 style={{ marginBottom: 8 }}>News</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
          Latest updates, announcements, and journalism from campus and community.
        </p>

        <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
          {newsArticles.map(article => (
            <Link key={article.id} to={`/article/${article.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <article style={{
                display: 'grid',
                gridTemplateColumns: article.image ? '200px 1fr' : '1fr',
                gap: 20,
                padding: 'var(--space-md)',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 4,
                border: '1px solid var(--border-color)',
                borderLeft: '3px solid var(--forest-deep)',
                transition: 'box-shadow var(--transition-base)',
                cursor: 'pointer'
              }}>
                {article.image && (
                  <img
                    src={article.image}
                    alt={article.title}
                    style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 4 }}
                  />
                )}
                <div>
                  <h3 style={{ margin: 0, marginBottom: 8, color: 'var(--charcoal)' }}>{article.title}</h3>
                  <p style={{ margin: 0, marginBottom: 12, color: 'var(--charcoal-light)', fontSize: 'var(--font-size-sm)' }}>
                    {article.excerpt}
                  </p>
                  <div style={{ display: 'flex', gap: 12, fontSize: 'var(--font-size-xs)', color: 'var(--charcoal-light)', flexWrap: 'wrap' }}>
                    {(article.writers || article.authors || []).length > 0 && <span>By {(article.writers || article.authors).join(', ')}</span>}
                    <span>•</span>
                    <span>{article.date || formatDate(article.publishedAt)}</span>
                    <span>•</span>
                    <span>{article.category}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))}

          {newsArticles.length === 0 && (
            <p style={{ color: 'var(--charcoal-light)', textAlign: 'center', padding: 'var(--space-xl)' }}>
              No news articles available right now.
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

export default News
