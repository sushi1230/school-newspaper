import { useParams, Link } from 'react-router-dom'
import { useMemo, useEffect } from 'react'
import { articles as mockArticles } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'

function slugify(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

function Category() {
  const { slug } = useParams()
  const { articles: liveArticles } = useArticles('published')
  const articles = liveArticles.length > 0 ? liveArticles : mockArticles

  const { title, list } = useMemo(() => {
    const matched = articles.filter(a => slugify(a.category) === slug)
    const heading = matched.length > 0
      ? matched[0].category
      : slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
    return { title: heading, list: matched }
  }, [slug, articles])

  useEffect(() => {
    document.title = `${title} — The Headlight`
  }, [title])

  return (
    <main className="main-content">
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
        <h1 style={{ marginBottom: 8 }}>{title}</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
          {list.length} {list.length === 1 ? 'article' : 'articles'} in this category
        </p>

        {list.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: 'var(--space-xl)',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 8,
            border: '1px solid var(--border-color)'
          }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No articles in this category yet.</p>
          </div>
        ) : (
          <div>
            {/* Featured first article */}
            <section style={{
              border: '1px solid var(--border-color)',
              borderRadius: 8,
              overflow: 'hidden',
              backgroundColor: 'var(--bg-secondary)',
              marginBottom: 'var(--space-lg)',
              display: 'grid',
              gridTemplateColumns: list[0].image ? '1.2fr 1fr' : '1fr'
            }}>
              {list[0].image && (
                <img
                  src={list[0].image}
                  alt={list[0].title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', minHeight: 220 }}
                />
              )}
              <div style={{ padding: 'var(--space-md)' }}>
                <div style={{
                  display: 'inline-block',
                  backgroundColor: 'var(--accent-color)',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 'bold',
                  marginBottom: 12
                }}>
                  TOP STORY
                </div>
                <h2 style={{ margin: 0, marginBottom: 10 }}>
                  <Link to={`/article/${list[0].id}`} style={{ color: 'inherit' }}>{list[0].title}</Link>
                </h2>
                <p style={{ margin: 0, marginBottom: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {list[0].excerpt}
                </p>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {(list[0].writers || list[0].authors || []).length > 0 && <span>By {(list[0].writers || list[0].authors).join(', ')} • </span>}
                  <span>{list[0].date || formatDate(list[0].publishedAt)}</span>
                </div>
              </div>
            </section>

            {/* Remaining articles grid */}
            {list.length > 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-md)' }}>
                {list.slice(1).map(article => (
                  <Link key={article.id} to={`/article/${article.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <article style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      overflow: 'hidden',
                      backgroundColor: 'var(--bg-secondary)',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                      cursor: 'pointer',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      {article.image && (
                        <img
                          src={article.image}
                          alt={article.title}
                          style={{ width: '100%', height: 180, objectFit: 'cover' }}
                        />
                      )}
                      <div style={{ padding: 'var(--space-sm)', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <h3 style={{ margin: 0, marginBottom: 8 }}>{article.title}</h3>
                        <p style={{ margin: 0, marginBottom: 'auto', color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>
                          {article.excerpt}
                        </p>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 12 }}>
                          {(article.writers || article.authors || []).length > 0 && <span>By {(article.writers || article.authors).join(', ')} • </span>}
                          <span>{article.date || formatDate(article.publishedAt)}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}

export default Category


