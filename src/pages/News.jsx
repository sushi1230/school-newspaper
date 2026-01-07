import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'

function News() {
  const [newsArticles, setNewsArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'News — The Headlight'
    
    setTimeout(() => {
      const news = articles.filter(article => 
        article.category === 'News' || 
        article.category === 'Campus News' ||
        article.category === 'Community'
      )
      setNewsArticles(news)
      setLoading(false)
    }, 500)
  }, [])

  return (
    <main className="main-content">
      <div style={{ marginBottom: 32 }}>
        <h1>News</h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 24 }}>
          Latest updates, announcements, and journalism pieces from campus and community.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading news articles...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {newsArticles.map(article => (
            <article key={article.id} style={{ 
              display: 'grid', 
              gridTemplateColumns: 'auto 1fr', 
              gap: 20, 
              padding: 20,
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              {article.imageUrl && (
                <img 
                  src={article.imageUrl} 
                  alt={article.title}
                  style={{ width: 200, height: 150, objectFit: 'cover', borderRadius: 8 }}
                />
              )}
              <div>
                <h3 style={{ margin: 0, marginBottom: 8 }}>
                  <Link to={`/article/${article.id}`} style={{ color: 'inherit' }}>
                    {article.title}
                  </Link>
                </h3>
                <p style={{ margin: 0, marginBottom: 12, color: 'var(--text-secondary)' }}>
                  {article.excerpt}
                </p>
                <div style={{ display: 'flex', gap: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
                  <span>By {article.author}</span>
                  <span>•</span>
                  <span>{article.publishedDate}</span>
                  <span>•</span>
                  <span>{article.category}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default News
