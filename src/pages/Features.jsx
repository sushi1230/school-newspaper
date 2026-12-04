import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { articles as mockArticles } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'

function Features() {
  const { articles: liveArticles } = useArticles('published')
  const articles = liveArticles.length > 0 ? liveArticles : mockArticles
  const [activeFilter, setActiveFilter] = useState('all')

  useEffect(() => {
    document.title = 'Features — The Headlight'
  }, [])

  const featureArticles = useMemo(() =>
    articles.filter(article =>
      article.category === 'Features' ||
      article.category === 'Student Profiles' ||
      article.category === 'Opinion' ||
      article.title.toLowerCase().includes('investigation') ||
      article.title.toLowerCase().includes('spotlight')
    ), [articles])

  const filters = [
    { key: 'all', label: 'All Features' },
    { key: 'spotlight', label: 'Spotlight' },
    { key: 'investigations', label: 'Investigations' },
    { key: 'editorials', label: 'Editorials' }
  ]

  const filteredArticles = activeFilter === 'all' 
    ? featureArticles 
    : featureArticles.filter(article => 
        article.title.toLowerCase().includes(activeFilter.slice(0, -1)) ||
        article.category.toLowerCase().includes(activeFilter.slice(0, -1))
      )

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Features</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Human-interest stories, special reports, and opinion columns that go beyond the headlines.
        </p>
        
        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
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

      <div style={{ display: 'grid', gap: 32 }}>
          {/* Hero Feature */}
          {filteredArticles.length > 0 && (
            <section style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: 32,
              alignItems: 'center',
              padding: 32,
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 12,
              border: '1px solid var(--border-color)'
            }}>
              <div>
                <div style={{ 
                  display: 'inline-block', 
                  backgroundColor: 'var(--accent-color)', 
                  color: 'white', 
                  padding: '4px 12px', 
                  borderRadius: 4, 
                  fontSize: 12, 
                  fontWeight: 'bold',
                  marginBottom: 16
                }}>
                  FEATURED STORY
                </div>
                <h2 style={{ margin: 0, marginBottom: 16, fontSize: 28 }}>
                  <Link to={`/article/${filteredArticles[0].id}`} style={{ color: 'inherit' }}>
                    {filteredArticles[0].title}
                  </Link>
                </h2>
                <p style={{ margin: 0, marginBottom: 20, fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {filteredArticles[0].excerpt}
                </p>
                <div style={{ display: 'flex', gap: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
                  <span>By {(filteredArticles[0].writers || filteredArticles[0].authors || []).join(', ')}</span>
                  <span>•</span>
                  <span>{filteredArticles[0].date || formatDate(filteredArticles[0].publishedAt)}</span>
                </div>
              </div>
              {filteredArticles[0].image && (
                <img 
                  src={filteredArticles[0].image} 
                  alt={filteredArticles[0].title}
                  style={{ width: '100%', borderRadius: 8, maxHeight: 400, objectFit: 'cover' }}
                />
              )}
            </section>
          )}

          {/* Magazine-Style Grid */}
          <section>
            <h2>All Features</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 24 }}>
              {filteredArticles.slice(1).map((article, index) => (
                <article key={article.id} style={{ 
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: '1px solid var(--border-color)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}>
                  {article.image && (
                    <div style={{ position: 'relative' }}>
                      <img 
                        src={article.image} 
                        alt={article.title}
                        style={{ width: '100%', height: 200, objectFit: 'cover' }}
                      />
                      <div style={{ 
                        position: 'absolute', 
                        top: 12, 
                        left: 12, 
                        backgroundColor: 'rgba(0,0,0,0.7)', 
                        color: 'white', 
                        padding: '4px 8px', 
                        borderRadius: 4, 
                        fontSize: 12, 
                        fontWeight: 'bold' 
                      }}>
                        {article.category}
                      </div>
                    </div>
                  )}
                  <div style={{ padding: 20 }}>
                    <h3 style={{ margin: 0, marginBottom: 12, fontSize: 20 }}>
                      <Link to={`/article/${article.id}`} style={{ color: 'inherit' }}>
                        {article.title}
                      </Link>
                    </h3>
                    <p style={{ margin: 0, marginBottom: 16, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {article.excerpt}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
                      <span>By {(article.writers || article.authors || []).join(', ')}</span>
                      <span>{article.date || formatDate(article.publishedAt)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Special Sections */}
          <section style={{ marginTop: 32 }}>
            <h2>Special Sections</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              <div style={{ 
                padding: 24, 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                <h3 style={{ margin: 0, marginBottom: 12 }}>Investigations</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  In-depth reporting and investigative journalism that uncovers important stories.
                </p>
              </div>
              
              <div style={{ 
                padding: 24, 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>⭐</div>
                <h3 style={{ margin: 0, marginBottom: 12 }}>Spotlight</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Highlighting exceptional students, teachers, and community members.
                </p>
              </div>
              
              <div style={{ 
                padding: 24, 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>✍️</div>
                <h3 style={{ margin: 0, marginBottom: 12 }}>Editorials</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Opinion pieces and editorial commentary on important issues.
                </p>
              </div>
            </div>
          </section>
        </div>
    </main>
  )
}

export default Features
