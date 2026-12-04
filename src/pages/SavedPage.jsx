import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useBookmarks } from '../hooks/useBookmarks'
import ArticleCard from '../components/ArticleCard'

function SavedPage() {
  const { bookmarks, removeBookmark } = useBookmarks()

  useEffect(() => {
    document.title = 'Saved Articles — The Headlight'
  }, [])

  return (
    <main className="main-content">
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, marginBottom: 6 }}>Saved Articles</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              {bookmarks.length} {bookmarks.length === 1 ? 'article' : 'articles'} saved
            </p>
          </div>
          {bookmarks.length > 0 && (
            <button
              className="secondary small"
              onClick={() => { if (window.confirm('Clear all saved articles?')) localStorage.removeItem('headlight-bookmarks'); window.location.reload() }}
            >
              Clear all
            </button>
          )}
        </div>

        {bookmarks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔖</div>
            <h2 style={{ margin: '0 0 8px', color: 'var(--primary-color)' }}>No saved articles yet</h2>
            <p style={{ margin: '0 0 24px', color: 'var(--text-secondary)' }}>
              Hit the bookmark icon on any article to save it for later.
            </p>
            <Link to="/" className="primary" style={{ padding: '10px 24px', borderRadius: 8, display: 'inline-block' }}>
              Browse Articles
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {bookmarks.map(article => (
              <div key={article.id} style={{ position: 'relative' }}>
                <ArticleCard article={{ ...article, writers: article.authors }} />
                <button
                  onClick={() => removeBookmark(article.id)}
                  aria-label="Remove bookmark"
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    background: 'rgba(0,0,0,0.55)',
                    border: 'none',
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white',
                    fontSize: 16,
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default SavedPage
