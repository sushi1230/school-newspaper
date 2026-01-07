import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'

function PattonPages() {
  const [pattonArticles, setPattonArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'Patton Pages — The Headlight'
    
    // Filter articles for Patton-specific content
    // In real implementation, this would filter by category or tags
    setTimeout(() => {
      const pattonContent = articles.filter(article => 
        article.category === 'Opinion' || 
        article.title.toLowerCase().includes('patton') ||
        article.category === 'Features'
      )
      setPattonArticles(pattonContent)
      setLoading(false)
    }, 500)
  }, [])

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>Patton Pages</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Dedicated coverage of Patton-specific stories, long-form journalism, and community features.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading Patton Pages content...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* Featured Patton Story */}
          {pattonArticles.length > 0 && (
            <section style={{ 
              border: '2px solid var(--accent-color)', 
              borderRadius: 12, 
              padding: 24,
              backgroundColor: 'var(--bg-secondary)'
            }}>
              <h2 style={{ margin: 0, marginBottom: 12, color: 'var(--accent-color)' }}>
                Featured Patton Story
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20, alignItems: 'center' }}>
                {pattonArticles[0].imageUrl && (
                  <img 
                    src={pattonArticles[0].imageUrl} 
                    alt={pattonArticles[0].title}
                    style={{ width: '100%', borderRadius: 8, maxHeight: 200, objectFit: 'cover' }}
                  />
                )}
                <div>
                  <h3 style={{ margin: 0, marginBottom: 8 }}>
                    <Link to={`/article/${pattonArticles[0].id}`} style={{ color: 'inherit' }}>
                      {pattonArticles[0].title}
                    </Link>
                  </h3>
                  <p style={{ margin: 0, marginBottom: 12, color: 'var(--text-secondary)' }}>
                    {pattonArticles[0].excerpt}
                  </p>
                  <div style={{ display: 'flex', gap: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
                    <span>By {pattonArticles[0].author}</span>
                    <span>•</span>
                    <span>{pattonArticles[0].publishedDate}</span>
                    <span>•</span>
                    <span>{pattonArticles[0].category}</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Patton Pages Grid */}
          <section>
            <h2>All Patton Pages</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {pattonArticles.slice(1).map(article => (
                <article key={article.id} style={{ 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 8, 
                  overflow: 'hidden',
                  backgroundColor: 'var(--bg-secondary)',
                  transition: 'transform 0.2s ease'
                }}>
                  {article.imageUrl && (
                    <img 
                      src={article.imageUrl} 
                      alt={article.title}
                      style={{ width: '100%', height: 200, objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ padding: 16 }}>
                    <h3 style={{ margin: 0, marginBottom: 8, fontSize: 18 }}>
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
          </section>

          {/* Photo Gallery Section */}
          <section style={{ marginTop: 32 }}>
            <h2>Patton Photo Gallery</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
              Behind-the-scenes moments and student highlights from Patton coverage.
            </p>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: 16,
              padding: 20,
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} style={{ 
                  aspectRatio: '1',
                  backgroundColor: 'var(--border-color)',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  fontSize: 14
                }}>
                  Photo {i}
                </div>
              ))}
            </div>
          </section>

          {/* Community Highlights */}
          <section style={{ marginTop: 32 }}>
            <h2>Community Highlights</h2>
            <div style={{ display: 'grid', gap: 16 }}>
              <div style={{ 
                padding: 20, 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: 8,
                border: '1px solid var(--border-color)'
              }}>
                <h3 style={{ margin: 0, marginBottom: 8 }}>Student Spotlight</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Featuring outstanding Patton students and their achievements.
                </p>
              </div>
              <div style={{ 
                padding: 20, 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: 8,
                border: '1px solid var(--border-color)'
              }}>
                <h3 style={{ margin: 0, marginBottom: 8 }}>Community Events</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                  Coverage of local events and community initiatives.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default PattonPages
