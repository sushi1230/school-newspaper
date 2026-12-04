import { RequireRole, useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useState, useEffect } from 'react'
import { useArticles } from '../hooks/useArticles'
import { useStaff } from '../hooks/useStaff'
import googleDocsService from '../services/googleDocsService'
import { useNavigate, useSearchParams } from 'react-router-dom'
import logger from '../utils/logger'

function EditorWrite() {
  useEffect(() => { document.title = 'Write Article — The Headlight' }, [])
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const articleId = searchParams.get('id')

  const { articles, loading: articlesLoading, createArticle, updateArticle } = useArticles()
  const { staff, loading: staffLoading } = useStaff()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Campus News')
  const [excerpt, setExcerpt] = useState('')
  const [writers, setWriters] = useState([])
  const [editors, setEditors] = useState([])
  const [googleDocId, setGoogleDocId] = useState('')
  const [googleDocLink, setGoogleDocLink] = useState('')
  const [status, setStatus] = useState('Draft')
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)

  // Load existing article if editing
  useEffect(() => {
    if (articleId && articles.length > 0) {
      const article = articles.find(a => a.id === articleId)
      if (article) {
        setTitle(article.title || '')
        setCategory(article.category || 'Campus News')
        setExcerpt(article.excerpt || '')
        setWriters(article.writers || [])
        setEditors(article.editors || [])
        setGoogleDocId(article.googleDocId || '')
        setGoogleDocLink(article.googleDocLink || article.driveDocUrl || '')
        setStatus(article.status || 'Draft')
      }
    }
  }, [articleId, articles])

  const handleCreateGoogleDoc = async () => {
    if (!title.trim()) {
      addToast('Please enter a title first', 'error')
      return
    }

    setCreatingDoc(true)
    try {
      const { docId, link } = await googleDocsService.createArticleDoc(title)
      setGoogleDocId(docId)
      setGoogleDocLink(link)

      // Set up watching for changes
      try {
        await googleDocsService.watchDocument(docId, articleId || 'new')
      } catch (err) {
        logger.warn('Failed to watch document:', err)
      }

      // Auto-share with writers and editors
      const allEmails = [
        ...writers.map(w => staff.find(s => s.name === w)?.email).filter(Boolean),
        ...editors.map(e => staff.find(s => s.name === e)?.email).filter(Boolean)
      ]

      for (const email of allEmails) {
        try {
          await googleDocsService.shareDoc(docId, email, 'writer')
        } catch (err) {
          logger.warn(`Failed to share with ${email}:`, err)
        }
      }
    } catch (error) {
      logger.error('Failed to create Google Doc:', error)
      addToast('Failed to create Google Doc. Please try again.', 'error')
    } finally {
      setCreatingDoc(false)
    }
  }

  const handleSave = async () => {
    if (!title.trim()) {
      addToast('Please enter a title', 'error')
      return
    }

    setSaving(true)
    try {
      const articleData = {
        title: title.trim(),
        category,
        excerpt: excerpt.trim(),
        writers,
        editors,
        googleDocId,
        googleDocLink: googleDocLink,
        driveDocUrl: googleDocLink,
        status,
        authorEmail: user?.email || 'unknown',
        lastModified: new Date()
      }

      if (articleId) {
        await updateArticle(articleId, articleData)
      } else {
        const { article: newArticle } = await createArticle(articleData)
        navigate(`/editor/write?id=${newArticle.id}`, { replace: true })
      }

      setLastSaved(new Date())
    } catch (error) {
      logger.error('Failed to save article:', error)
      addToast('Failed to save article. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleSyncFromDoc = async () => {
    if (!googleDocId) {
      addToast('No Google Doc linked to this article', 'error')
      return
    }

    if (!articleId) {
      addToast('Please save the article first before syncing from Google Docs', 'error')
      return
    }

    setSaving(true)
    try {
      await googleDocsService.syncDocToArticle(googleDocId, articleId)
      addToast('Content synced from Google Doc!', 'success')
      setLastSaved(new Date())
    } catch (error) {
      logger.error('Failed to sync from Google Doc:', error)
      addToast('Failed to sync content. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (articlesLoading || staffLoading) {
    return (
      <RequireRole minRole="editor">
        <main className="main-content">
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div className="loading" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: 12 }}>Loading...</p>
          </div>
        </main>
      </RequireRole>
    )
  }

  return (
    <RequireRole minRole="editor">
      <main className="main-content" style={{ maxWidth: 1200, margin: '0 auto', padding: 32 }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ marginBottom: 8 }}>
            {articleId ? 'Edit Article' : 'Write New Article'}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Create and manage your article with Google Docs integration
          </p>
        </div>

        {/* Article Details Form */}
        <div style={{ display: 'grid', gap: 24 }}>
          {/* Title */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
              Article Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter article title..."
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: 18,
                border: '2px solid var(--border-color)',
                borderRadius: 8,
                fontWeight: 600
              }}
            />
          </div>

          {/* Category and Status */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: 16,
                  border: '2px solid var(--border-color)',
                  borderRadius: 8
                }}
              >
                <option value="Campus News">Campus News</option>
                <option value="Sports & Activities">Sports & Activities</option>
                <option value="Arts & Culture">Arts & Culture</option>
                <option value="Student Life">Student Life</option>
                <option value="Student Profiles">Student Profiles</option>
                <option value="Opinion">Opinion</option>
                <option value="Features">Features</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: 16,
                  border: '2px solid var(--border-color)',
                  borderRadius: 8
                }}
              >
                <option value="Draft">Draft</option>
                <option value="In Progress">In Progress</option>
                <option value="Editing">Editing</option>
                <option value="Ready to Publish">Ready to Publish</option>
                <option value="Published">Published</option>
              </select>
            </div>
          </div>

          {/* Excerpt */}
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
              Excerpt
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Brief summary of the article..."
              rows={3}
              style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: 16,
                border: '2px solid var(--border-color)',
                borderRadius: 8,
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
            />
          </div>

          {/* Writers and Editors */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
                Writers
              </label>
              <select
                multiple
                value={writers}
                onChange={(e) => setWriters(Array.from(e.target.selectedOptions, option => option.value))}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: 14,
                  border: '2px solid var(--border-color)',
                  borderRadius: 8,
                  minHeight: 120
                }}
              >
                {staff.filter(s => s.roles?.includes('Writer')).map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                Hold Ctrl/Cmd to select multiple
              </p>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
                Editors
              </label>
              <select
                multiple
                value={editors}
                onChange={(e) => setEditors(Array.from(e.target.selectedOptions, option => option.value))}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: 14,
                  border: '2px solid var(--border-color)',
                  borderRadius: 8,
                  minHeight: 120
                }}
              >
                {staff.filter(s => s.roles?.includes('Editor')).map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                Hold Ctrl/Cmd to select multiple
              </p>
            </div>
          </div>

          {/* Google Docs Integration */}
          <div style={{
            padding: 24,
            backgroundColor: 'var(--bg-secondary)',
            border: '2px solid var(--border-color)',
            borderRadius: 8
          }}>
            <h3 style={{ marginBottom: 16 }}>📝 Google Docs Integration</h3>

            {googleDocLink ? (
              <div>
                <div style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  marginBottom: 16,
                  padding: 12,
                  backgroundColor: 'var(--success-color)',
                  color: 'white',
                  borderRadius: 6
                }}>
                  <span style={{ fontSize: 24 }}>✓</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      Google Doc Linked
                    </div>
                    <div style={{ fontSize: 14, opacity: 0.9 }}>
                      Document ID: {googleDocId?.slice(0, 20)}...
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <a
                    href={googleDocLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="primary"
                  >
                    📝 Open in Google Docs
                  </a>
                  <button
                    onClick={handleSyncFromDoc}
                    className="secondary"
                    disabled={saving || !articleId}
                    title={!articleId ? 'Save the article first before syncing' : 'Sync content from Google Doc'}
                  >
                    {saving ? 'Syncing...' : '🔄 Sync Content from Doc'}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>
                  Create a Google Doc for this article to enable real-time collaborative editing.
                  The document will be automatically shared with assigned writers and editors.
                </p>
                <button
                  onClick={handleCreateGoogleDoc}
                  className="primary"
                  disabled={creatingDoc || !title.trim()}
                >
                  {creatingDoc ? 'Creating...' : '📝 Create Google Doc'}
                </button>
                {!title.trim() && (
                  <p style={{ fontSize: 14, color: 'var(--warning-color)', marginTop: 8 }}>
                    Enter a title first to create a Google Doc
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            paddingTop: 16,
            borderTop: '2px solid var(--border-color)'
          }}>
            <div>
              {lastSaved && (
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Last saved: {lastSaved.toLocaleTimeString()}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => navigate('/editor')}
                className="secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="primary"
                disabled={saving || !title.trim()}
              >
                {saving ? 'Saving...' : articleId ? 'Update Article' : 'Create Article'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </RequireRole>
  )
}

export default EditorWrite
