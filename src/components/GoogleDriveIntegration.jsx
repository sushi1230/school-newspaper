import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { collection, query, where, getDocs, addDoc, updateDoc, doc, serverTimestamp, orderBy, limit } from 'firebase/firestore'
import googleDocsService from '../services/googleDocsService'
import { useAuth } from '../context/AuthContext'

function GoogleDriveIntegration() {
  const { currentUser } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [syncingDoc, setSyncingDoc] = useState(null)

  useEffect(() => {
    loadArticles()
  }, [currentUser])

  const loadArticles = async () => {
    if (!db) {
      setError('Firebase not configured')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Get recent articles, prioritizing those with Google Docs
      const articlesRef = collection(db, 'articles')
      const q = query(
        articlesRef,
        orderBy('createdAt', 'desc'),
        limit(20)
      )

      const snapshot = await getDocs(q)
      const articlesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))

      setArticles(articlesData)
    } catch (error) {
      console.error('Failed to load articles:', error)
      setError('Failed to load articles')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateNewArticleDoc = async () => {
    const title = prompt('Enter article title:')
    if (!title) return

    try {
      setCreatingDoc(true)
      setError(null)

      // Create the Google Doc
      const { docId, link } = await googleDocsService.createArticleDoc(title)

      // Create article in Firestore
      const articleRef = await addDoc(collection(db, 'articles'), {
        title,
        content: '',
        author: currentUser?.uid || 'anonymous',
        authorEmail: currentUser?.email || 'anonymous',
        createdAt: serverTimestamp(),
        googleDocId: docId,
        googleDocLink: link,
        status: 'draft',
        views: 0
      })

      alert(`Article "${title}" created successfully!\n\nOpening Google Doc...`)

      // Open the Google Doc in a new tab
      window.open(link, '_blank')

      // Reload articles
      await loadArticles()
    } catch (error) {
      console.error('Failed to create article doc:', error)
      setError(error.message || 'Failed to create article document')
      alert(`Error: ${error.message || 'Failed to create article document'}`)
    } finally {
      setCreatingDoc(false)
    }
  }

  const handleSyncDocToArticle = async (article) => {
    if (!article.googleDocId) {
      alert('This article is not linked to a Google Doc')
      return
    }

    try {
      setSyncingDoc(article.id)
      setError(null)

      // Sync the Google Doc content to Firestore
      const result = await googleDocsService.syncDocToArticle(
        article.googleDocId,
        article.id
      )

      alert(`Successfully synced "${result.title}"`)

      // Reload articles to show updated content
      await loadArticles()
    } catch (error) {
      console.error('Failed to sync doc:', error)
      setError(error.message || 'Failed to sync document')
      alert(`Error: ${error.message || 'Failed to sync document'}`)
    } finally {
      setSyncingDoc(null)
    }
  }

  const handleShareDoc = async (article) => {
    if (!article.googleDocId) {
      alert('This article is not linked to a Google Doc')
      return
    }

    const email = prompt('Enter email address to share with:')
    if (!email) return

    const role = prompt('Enter role (writer/commenter/reader):', 'writer')
    if (!role || !['writer', 'commenter', 'reader'].includes(role)) {
      alert('Invalid role. Must be writer, commenter, or reader')
      return
    }

    try {
      setError(null)
      await googleDocsService.shareDoc(article.googleDocId, email, role)
      alert(`Successfully shared with ${email} as ${role}`)
    } catch (error) {
      console.error('Failed to share doc:', error)
      setError(error.message || 'Failed to share document')
      alert(`Error: ${error.message || 'Failed to share document'}`)
    }
  }

  const handleLinkExistingDoc = async (article) => {
    const docId = prompt('Enter Google Doc ID (from the URL):')
    if (!docId) return

    try {
      setError(null)

      // Update article with Google Doc info
      await updateDoc(doc(db, 'articles', article.id), {
        googleDocId: docId,
        googleDocLink: `https://docs.google.com/document/d/${docId}/edit`
      })

      alert('Google Doc linked successfully!')
      await loadArticles()
    } catch (error) {
      console.error('Failed to link doc:', error)
      setError(error.message || 'Failed to link document')
      alert(`Error: ${error.message || 'Failed to link document'}`)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div>Loading articles...</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Header */}
      <div style={{
        padding: 20,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 8,
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0, marginBottom: 4 }}>Google Docs Integration</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
              Create and manage article Google Docs, sync content, and collaborate with your team
            </p>
          </div>
          <button
            onClick={handleCreateNewArticleDoc}
            disabled={creatingDoc || !currentUser}
            className="primary"
            style={{ padding: '8px 16px', fontSize: 14, whiteSpace: 'nowrap' }}
          >
            {creatingDoc ? 'Creating...' : '+ New Article Doc'}
          </button>
        </div>

        {!currentUser && (
          <div style={{
            padding: 12,
            backgroundColor: 'var(--warning-bg)',
            color: 'var(--warning-color)',
            borderRadius: 4,
            fontSize: 14
          }}>
            Please sign in to create and manage Google Docs
          </div>
        )}

        {error && (
          <div style={{
            padding: 12,
            backgroundColor: 'var(--error-bg)',
            color: 'var(--error-color)',
            borderRadius: 4,
            fontSize: 14,
            marginTop: 12
          }}>
            {error}
          </div>
        )}
      </div>

      {/* How It Works */}
      <div style={{
        padding: 16,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 8,
        border: '1px solid var(--border-color)'
      }}>
        <h4 style={{ margin: 0, marginBottom: 12 }}>How It Works</h4>
        <div style={{ display: 'grid', gap: 12, fontSize: 14 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ minWidth: 24 }}>1.</span>
            <span>Click "New Article Doc" to create a Google Doc and article entry</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ minWidth: 24 }}>2.</span>
            <span>Edit the article in Google Docs with full collaborative features</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ minWidth: 24 }}>3.</span>
            <span>Click "Sync from Doc" to pull the latest content into the website</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ minWidth: 24 }}>4.</span>
            <span>Share docs with editors and writers for collaboration</span>
          </div>
        </div>
      </div>

      {/* Articles List */}
      <div style={{
        padding: 16,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 8,
        border: '1px solid var(--border-color)'
      }}>
        <h4 style={{ margin: 0, marginBottom: 12 }}>Articles ({articles.length})</h4>

        {articles.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: 32,
            color: 'var(--text-secondary)',
            fontSize: 14
          }}>
            No articles yet. Create your first article with Google Docs!
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {articles.map((article) => (
              <div
                key={article.id}
                style={{
                  padding: 16,
                  backgroundColor: 'var(--bg-primary)',
                  borderRadius: 8,
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h5 style={{ margin: 0, fontSize: 16 }}>{article.title}</h5>
                      {article.googleDocId && (
                        <span style={{
                          fontSize: 11,
                          padding: '2px 6px',
                          backgroundColor: 'var(--success-bg)',
                          color: 'var(--success-color)',
                          borderRadius: 4
                        }}>
                          Linked to Google Doc
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                      By {article.authorEmail || 'Unknown'} • {article.status || 'draft'}
                      {article.lastSynced && (
                        <> • Last synced: {new Date(article.lastSynced?.toDate()).toLocaleString()}</>
                      )}
                    </div>
                    {article.content && (
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {article.content.substring(0, 150)}
                        {article.content.length > 150 && '...'}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 120 }}>
                    {article.googleDocId ? (
                      <>
                        <button
                          onClick={() => window.open(article.googleDocLink, '_blank')}
                          className="secondary"
                          style={{ fontSize: 12, padding: '6px 10px' }}
                        >
                          Open Doc
                        </button>
                        <button
                          onClick={() => handleSyncDocToArticle(article)}
                          disabled={syncingDoc === article.id}
                          className="primary"
                          style={{ fontSize: 12, padding: '6px 10px' }}
                        >
                          {syncingDoc === article.id ? 'Syncing...' : 'Sync from Doc'}
                        </button>
                        <button
                          onClick={() => handleShareDoc(article)}
                          className="secondary"
                          style={{ fontSize: 12, padding: '6px 10px' }}
                        >
                          Share
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleLinkExistingDoc(article)}
                        className="secondary"
                        style={{ fontSize: 12, padding: '6px 10px' }}
                      >
                        Link Doc
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Setup Instructions */}
      <div style={{
        padding: 16,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 8,
        border: '1px solid var(--border-color)',
        fontSize: 13
      }}>
        <h4 style={{ margin: 0, marginBottom: 12 }}>Setup Required</h4>
        <p style={{ margin: 0, marginBottom: 8, color: 'var(--text-secondary)' }}>
          To use Google Docs integration, administrators must configure:
        </p>
        <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--text-secondary)' }}>
          <li>Google Cloud service account with Drive and Docs API access</li>
          <li>Firebase Functions environment variables (GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, DRIVE_FOLDER_ID)</li>
          <li>Deployed Firebase Cloud Functions</li>
        </ul>
        <p style={{ margin: '12px 0 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
          See GOOGLE_DOCS_INTEGRATION.md for detailed setup instructions
        </p>
      </div>
    </div>
  )
}

export default GoogleDriveIntegration
