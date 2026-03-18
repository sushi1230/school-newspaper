import { useState } from 'react'
import googleDocsService from '../services/googleDocsService'

const seedArticles = [
  {
    id: 'gdoc-1',
    title: 'School Board Meeting – Budget Discussion',
    authorEmail: 'sarah.johnson@school.edu',
    status: 'in_progress',
    createdAt: '2025-01-20',
    googleDocId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms',
    googleDocLink: 'https://docs.google.com/document/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit',
    lastSynced: null,
    content: ''
  },
  {
    id: 'gdoc-2',
    title: 'Winter Sports Season Preview',
    authorEmail: 'emma.rodriguez@school.edu',
    status: 'draft',
    createdAt: '2025-01-22',
    googleDocId: '1mNOCdZTf97eReBdEA2ARpTxT5mpOZVqWzMk3JVfYT9wQiEOB2IGZ3Cu8NeIpJ',
    googleDocLink: 'https://docs.google.com/document/d/1mNOCdZTf97eReBdEA2ARpTxT5mpOZVqWzMk3JVfYT9wQiEOB2IGZ3Cu8NeIpJ/edit',
    lastSynced: null,
    content: ''
  },
  {
    id: 'gdoc-3',
    title: 'Student Council Election Coverage',
    authorEmail: 'david.kim@school.edu',
    status: 'draft',
    createdAt: '2025-01-25',
    googleDocId: null,
    googleDocLink: null,
    lastSynced: null,
    content: ''
  }
]

function GoogleDriveIntegration() {
  const [articles, setArticles] = useState(seedArticles)
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [syncingId, setSyncingId] = useState(null)
  const [linkingId, setLinkingId] = useState(null)
  const [linkInput, setLinkInput] = useState('')
  const [shareId, setShareId] = useState(null)
  const [shareEmail, setShareEmail] = useState('')
  const [shareRole, setShareRole] = useState('writer')
  const [newTitle, setNewTitle] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [toast, setToast] = useState(null) // { msg, type: 'success'|'error' }
  const [error, setError] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // ── Create new article + doc ─────────────────────────────────────────────
  async function handleCreateDoc() {
    if (!newTitle.trim()) { setError('Enter a title first.'); return }
    setCreatingDoc(true)
    setError(null)
    try {
      const { docId, link } = await googleDocsService.createArticleDoc(newTitle.trim())
      setArticles(prev => [
        {
          id: 'gdoc-' + Date.now(),
          title: newTitle.trim(),
          authorEmail: 'you@school.edu',
          status: 'draft',
          createdAt: new Date().toISOString().slice(0, 10),
          googleDocId: docId,
          googleDocLink: link,
          lastSynced: null,
          content: ''
        },
        ...prev
      ])
      setNewTitle('')
      setShowNewForm(false)
      showToast('Google Doc created and linked.')
    } catch (err) {
      setError(err.message || 'Failed to create doc.')
    } finally {
      setCreatingDoc(false)
    }
  }

  // ── Sync doc → article ───────────────────────────────────────────────────
  async function handleSync(article) {
    setSyncingId(article.id)
    setError(null)
    try {
      await googleDocsService.syncDocToArticle(article.googleDocId, article.id)
      setArticles(prev => prev.map(a =>
        a.id === article.id
          ? { ...a, lastSynced: new Date().toLocaleString(), content: 'Synced content from Google Docs.' }
          : a
      ))
      showToast(`Synced "${article.title}"`)
    } catch (err) {
      setError(err.message || 'Sync failed.')
    } finally {
      setSyncingId(null)
    }
  }

  // ── Share doc ────────────────────────────────────────────────────────────
  async function handleShare(article) {
    if (!shareEmail.trim()) { setError('Enter an email.'); return }
    setError(null)
    try {
      await googleDocsService.shareDoc(article.googleDocId, shareEmail.trim(), shareRole)
      showToast(`Shared with ${shareEmail.trim()} as ${shareRole}.`)
      setShareId(null)
      setShareEmail('')
      setShareRole('writer')
    } catch (err) {
      setError(err.message || 'Share failed.')
    }
  }

  // ── Link existing doc ────────────────────────────────────────────────────
  function handleLink(article) {
    const raw = linkInput.trim()
    if (!raw) { setError('Paste a Doc ID or URL.'); return }
    // Extract doc ID from a full URL if pasted
    const match = raw.match(/\/document\/d\/([^/]+)/)
    const docId = match ? match[1] : raw
    const link = `https://docs.google.com/document/d/${docId}/edit`
    setArticles(prev => prev.map(a =>
      a.id === article.id ? { ...a, googleDocId: docId, googleDocLink: link } : a
    ))
    setLinkingId(null)
    setLinkInput('')
    showToast('Google Doc linked.')
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>

      {/* Toast notification */}
      {toast && (
        <div style={{
          padding: '10px 16px',
          borderRadius: 6,
          backgroundColor: toast.type === 'success' ? 'var(--success-color)' : 'var(--error-color)',
          color: 'white',
          fontSize: 14,
          fontWeight: 600
        }}>
          {toast.type === 'success' ? '✓' : '✗'} {toast.msg}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          padding: '10px 16px',
          borderRadius: 6,
          backgroundColor: 'var(--error-color)',
          color: 'white',
          fontSize: 14
        }}>
          {error}
        </div>
      )}

      {/* Header + New Doc form */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ margin: 0, marginBottom: 2 }}>Google Docs Integration</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 13 }}>
              Create docs, sync content, and collaborate with your team.
            </p>
          </div>
          {!showNewForm && (
            <button className="primary" style={{ fontSize: 13, padding: '8px 14px', whiteSpace: 'nowrap' }} onClick={() => setShowNewForm(true)}>
              + New Article Doc
            </button>
          )}
        </div>

        {showNewForm && (
          <div style={{ borderTop: '1px solid var(--border-color)', padding: '14px 20px', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 240px' }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>Article Title</label>
              <input
                autoFocus
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreateDoc()}
                placeholder="e.g. Spring Dance Recap"
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14 }}
              />
            </div>
            <button className="primary" style={{ fontSize: 13, padding: '8px 14px' }} disabled={creatingDoc} onClick={handleCreateDoc}>
              {creatingDoc ? 'Creating…' : 'Create'}
            </button>
            <button className="secondary" style={{ fontSize: 13, padding: '8px 14px' }} onClick={() => { setShowNewForm(false); setNewTitle('') }}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* How It Works */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: '16px 20px', backgroundColor: 'var(--bg-secondary)' }}>
        <h4 style={{ margin: 0, marginBottom: 10 }}>How It Works</h4>
        <div style={{ display: 'grid', gap: 6, fontSize: 14, color: 'var(--text-secondary)' }}>
          {[
            'Click "+ New Article Doc" to create a Google Doc and an article entry.',
            'Edit the article in Google Docs — share it with teammates for live collaboration.',
            'Click "Sync" to pull the latest content back into the website.',
            'When ready, an editor can publish it from the Editorial Dashboard.'
          ].map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--accent-color)', minWidth: 18 }}>{i + 1}.</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Article list */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: 0 }}>Articles ({articles.length})</h4>
        </div>

        {articles.length === 0 && (
          <p style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)', margin: 0 }}>
            No articles yet. Create your first one above.
          </p>
        )}

        <div style={{ display: 'grid' }}>
          {articles.map(article => (
            <div key={article.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)' }}>
              {/* Title row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                <h5 style={{ margin: 0, fontSize: 15 }}>{article.title}</h5>
                {article.googleDocId && (
                  <span style={{ fontSize: 11, padding: '2px 6px', backgroundColor: 'var(--success-color)', color: 'white', borderRadius: 4, fontWeight: 'bold' }}>
                    📄 Linked
                  </span>
                )}
                <span style={{ fontSize: 11, padding: '2px 6px', border: '1px solid var(--border-color)', borderRadius: 4, color: 'var(--text-secondary)' }}>
                  {article.status}
                </span>
              </div>

              {/* Meta */}
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                By {article.authorEmail} • Created {article.createdAt}
                {article.lastSynced && <> • Synced {article.lastSynced}</>}
              </div>

              {/* Inline share form */}
              {shareId === article.id && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 10, padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ flex: '1 1 180px' }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>Email</label>
                    <input type="email" value={shareEmail} onChange={e => setShareEmail(e.target.value)} placeholder="name@school.edu"
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: 13 }} />
                  </div>
                  <div style={{ width: 100 }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>Role</label>
                    <select value={shareRole} onChange={e => setShareRole(e.target.value)}
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: 13 }}>
                      <option value="writer">Writer</option>
                      <option value="commenter">Commenter</option>
                      <option value="reader">Reader</option>
                    </select>
                  </div>
                  <button className="primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => handleShare(article)}>Share</button>
                  <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => { setShareId(null); setShareEmail(''); setShareRole('writer') }}>Cancel</button>
                </div>
              )}

              {/* Inline link-doc form */}
              {linkingId === article.id && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 10, padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>
                      Paste Google Doc URL or ID
                    </label>
                    <input type="text" value={linkInput} onChange={e => setLinkInput(e.target.value)} placeholder="https://docs.google.com/document/d/…/edit"
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: 13 }} />
                  </div>
                  <button className="primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => handleLink(article)}>Link</button>
                  <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => { setLinkingId(null); setLinkInput('') }}>Cancel</button>
                </div>
              )}

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {article.googleDocId ? (
                  <>
                    <a href={article.googleDocLink} target="_blank" rel="noopener noreferrer" className="primary"
                      style={{ fontSize: 12, padding: '6px 12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                      📝 Open Doc
                    </a>
                    <button className="secondary" style={{ fontSize: 12 }} disabled={syncingId === article.id} onClick={() => handleSync(article)}>
                      {syncingId === article.id ? '🔄 Syncing…' : '🔄 Sync'}
                    </button>
                    {shareId !== article.id && (
                      <button className="secondary" style={{ fontSize: 12 }} onClick={() => { setShareId(article.id); setError(null) }}>
                        👥 Share
                      </button>
                    )}
                  </>
                ) : (
                  linkingId !== article.id && (
                    <button className="secondary" style={{ fontSize: 12 }} onClick={() => { setLinkingId(article.id); setError(null) }}>
                      🔗 Link Doc
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GoogleDriveIntegration
