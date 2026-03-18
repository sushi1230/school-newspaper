import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../mocks'

function PattonPages() {
  useEffect(() => {
    document.title = 'Patton Pages — The Headlight'
  }, [])

  const pattonArticles = useMemo(() =>
    articles.filter(article =>
      article.category === 'Opinion' ||
      article.category === 'Student Life' ||
      article.category === 'Student Profiles' ||
      article.title.toLowerCase().includes('patton')
    ), [])

  return (
    <main className="main-content">
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
        <h1 style={{ marginBottom: 8 }}>Patton Pages</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
          Dedicated coverage of student life, long-form journalism, and community features.
        </p>

        <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
          {/* Featured Patton Story */}
          {pattonArticles.length > 0 && (
            <section style={{
              border: '2px solid var(--forest-deep)',
              borderRadius: 8,
              padding: 'var(--space-md)',
              backgroundColor: 'var(--bg-secondary)'
            }}>
              <h2 style={{ margin: 0, marginBottom: 12, color: 'var(--forest-deep)', fontSize: 'var(--font-size-sm)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Featured Story
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 'var(--space-md)', alignItems: 'center' }}>
                {pattonArticles[0].image && (
                  <img
                    src={pattonArticles[0].image}
                    alt={pattonArticles[0].title}
                    style={{ width: '100%', borderRadius: 4, maxHeight: 220, objectFit: 'cover' }}
                  />
                )}
                <div>
                  <h3 style={{ margin: 0, marginBottom: 8 }}>
                    <Link to={`/article/${pattonArticles[0].id}`} style={{ color: 'inherit' }}>
                      {pattonArticles[0].title}
                    </Link>
                  </h3>
                  <p style={{ margin: 0, marginBottom: 12, color: 'var(--charcoal-light)', fontSize: 'var(--font-size-sm)' }}>
                    {pattonArticles[0].excerpt}
                  </p>
                  <div style={{ display: 'flex', gap: 12, fontSize: 'var(--font-size-xs)', color: 'var(--charcoal-light)', flexWrap: 'wrap' }}>
                    {pattonArticles[0].authors?.length > 0 && <span>By {pattonArticles[0].authors.join(', ')}</span>}
                    <span>•</span>
                    <span>{pattonArticles[0].date}</span>
                    <span>•</span>
                    <span>{pattonArticles[0].category}</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Articles Grid */}
          <section>
            <h2 style={{ marginBottom: 'var(--space-md)', borderBottom: '2px solid var(--forest-deep)', paddingBottom: 'var(--space-sm)' }}>All Patton Pages</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-md)' }}>
              {pattonArticles.slice(1).map(article => (
                <Link key={article.id} to={`/article/${article.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <article style={{
                    border: '1px solid var(--border-color)',
                    borderTop: '2px solid var(--forest-deep)',
                    borderRadius: 4,
                    overflow: 'hidden',
                    backgroundColor: 'var(--bg-secondary)',
                    transition: 'transform var(--transition-base), box-shadow var(--transition-base)',
                    cursor: 'pointer'
                  }}>
                    {article.image && (
                      <img
                        src={article.image}
                        alt={article.title}
                        style={{ width: '100%', height: 180, objectFit: 'cover' }}
                      />
                    )}
                    <div style={{ padding: 'var(--space-sm)' }}>
                      <h3 style={{ margin: 0, marginBottom: 8, fontSize: 'var(--font-size-lg)', color: 'var(--charcoal)' }}>
                        {article.title}
                      </h3>
                      <p style={{ margin: 0, marginBottom: 12, color: 'var(--charcoal-light)', fontSize: 'var(--font-size-sm)' }}>
                        {article.excerpt}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--font-size-xs)', color: 'var(--charcoal-light)' }}>
                        {article.authors?.length > 0 && <span>By {article.authors.join(', ')}</span>}
                        <span>{article.date}</span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>

            {pattonArticles.length === 0 && (
              <p style={{ color: 'var(--charcoal-light)', textAlign: 'center', padding: 'var(--space-xl)' }}>
                No Patton Pages content available yet.
              </p>
            )}
          </section>

          {/* Photo Gallery Placeholder */}
          <section style={{ marginTop: 'var(--space-md)' }}>
            <h2 style={{ marginBottom: 'var(--space-sm)', borderBottom: '2px solid var(--forest-deep)', paddingBottom: 'var(--space-sm)' }}>Photo Gallery</h2>
            <p style={{ color: 'var(--charcoal-light)', marginBottom: 'var(--space-md)', fontSize: 'var(--font-size-sm)' }}>
              Behind-the-scenes moments and student highlights.
            </p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
            }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} style={{
                  aspectRatio: '1',
                  backgroundColor: 'var(--light-gray)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--charcoal-light)',
                  fontSize: 'var(--font-size-sm)'
                }}>
                  Photo {i}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default PattonPages
