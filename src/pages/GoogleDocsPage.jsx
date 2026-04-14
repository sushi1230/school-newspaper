import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function GoogleDocsPage() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([
    {
      id: 1,
      title: 'Sample Article 1',
      author: 'John Doe',
      googleDocId: null,
      googleDocLink: null,
      status: 'Draft'
    }
  ])
  const [newTitle, setNewTitle] = useState('')

  const createGoogleDoc = async (articleId) => {
    // For now, create a mock Google Doc
    const mockDocId = 'mock_' + Date.now()
    const mockLink = `https://docs.google.com/document/d/${mockDocId}/edit`

    setArticles(articles.map(article =>
      article.id === articleId
        ? { ...article, googleDocId: mockDocId, googleDocLink: mockLink }
        : article
    ))

    alert('Google Doc created! (Mock mode - add real credentials to create actual docs)')
  }

  const addNewArticle = () => {
    if (!newTitle.trim()) return

    const newArticle = {
      id: Date.now(),
      title: newTitle,
      author: user?.email || 'Unknown',
      googleDocId: null,
      googleDocLink: null,
      status: 'Draft'
    }

    setArticles([...articles, newArticle])
    setNewTitle('')
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 40 }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, marginBottom: 8 }}>📝 Google Docs Integration</h1>
        <p style={{ fontSize: 18, color: '#666' }}>
          Create and manage Google Docs for your articles
        </p>
      </div>

      {/* Create New Article Section */}
      <div style={{
        background: 'white',
        border: '2px solid #e5e7eb',
        borderRadius: 12,
        padding: 24,
        marginBottom: 32
      }}>
        <h2 style={{ marginTop: 0, marginBottom: 16 }}>Create New Article with Google Doc</h2>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Enter article title..."
            style={{
              flex: 1,
              padding: '12px 16px',
              fontSize: 16,
              border: '2px solid #e5e7eb',
              borderRadius: 8
            }}
          />
          <button
            onClick={addNewArticle}
            style={{
              padding: '12px 24px',
              fontSize: 16,
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Add Article
          </button>
        </div>
      </div>

      {/* Articles List */}
      <div style={{
        background: 'white',
        border: '2px solid #e5e7eb',
        borderRadius: 12,
        padding: 24
      }}>
        <h2 style={{ marginTop: 0, marginBottom: 20 }}>Your Articles</h2>

        {articles.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666', padding: 40 }}>
            No articles yet. Create one above to get started!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {articles.map(article => (
              <div
                key={article.id}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 8,
                  padding: 20,
                  background: '#f9fafb'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                  <div>
                    <h3 style={{ margin: 0, marginBottom: 4, fontSize: 20 }}>
                      {article.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: 14, color: '#666' }}>
                      By {article.author} • {article.status}
                    </p>
                  </div>
                  {article.googleDocId && (
                    <span style={{
                      background: '#10b981',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: 6,
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      ✓ Doc Created
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                  {article.googleDocLink ? (
                    <>
                      <a
                        href={article.googleDocLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: '10px 20px',
                          background: '#3b82f6',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: 6,
                          fontSize: 14,
                          fontWeight: 600
                        }}
                      >
                        📝 Open Google Doc
                      </a>
                      <button
                        style={{
                          padding: '10px 20px',
                          background: '#10b981',
                          color: 'white',
                          border: 'none',
                          borderRadius: 6,
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        🔄 Sync Content
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => createGoogleDoc(article.id)}
                      style={{
                        padding: '10px 20px',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      📝 Create Google Doc
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <div style={{
        marginTop: 32,
        padding: 20,
        background: '#fef3c7',
        border: '2px solid #f59e0b',
        borderRadius: 12
      }}>
        <h3 style={{ marginTop: 0, marginBottom: 8 }}>ℹ️ Setup Required</h3>
        <p style={{ margin: 0, fontSize: 14, color: '#92400e' }}>
          Currently in <strong>mock mode</strong>. To create real Google Docs, add your OAuth credentials to the .env file:
        </p>
        <ul style={{ marginTop: 8, marginBottom: 0, color: '#92400e', fontSize: 14 }}>
          <li>VITE_GOOGLE_API_KEY</li>
          <li>VITE_GOOGLE_CLIENT_ID</li>
        </ul>
      </div>
    </div>
  )
}

export default GoogleDocsPage
