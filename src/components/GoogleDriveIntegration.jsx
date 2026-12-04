import { useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import googleDocsService from '../services/googleDocsService'

// Map Supabase snake_case row → camelCase object
function toArticle(row) {
  return {
    id: row.id,
    title: row.title,
    authorEmail: row.author_email,
    status: row.status,
    googleDocId: row.google_doc_id,
    googleDocLink: row.google_doc_link,
    googleDocTitle: row.google_doc_title,
    lastSynced: row.last_synced,
    content: row.content,
    createdAt: row.created_at,
  }
}

function GoogleDriveIntegration() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [creatingDoc, setCreatingDoc] = useState(false)
  const [syncingId, setSyncingId] = useState(null)
  const [linkingId, setLinkingId] = useState(null)
  const [linkInput, setLinkInput] = useState('')
  const [shareId, setShareId] = useState(null)
  const [shareEmail, setShareEmail] = useState('')
  const [shareRole, setShareRole] = useState('writer')
  const [newTitle, setNewTitle] = useState('')
  const [showNewForm, setShowNewForm] = useState(false)
  const [toast, setToast] = useState(null)
  const [error, setError] = useState(null)
  const [expandedId, setExpandedId] = useState(null)

  function showToast(msg, type = 'success') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Load articles from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }
    supabase
      .from('gdoc_articles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (!err && data) setArticles(data.map(toArticle))
      })
      .finally(() => setLoading(false))
  }, [])

  // Create new article + Google Doc
  async function handleCreateDoc() {
    if (!newTitle.trim()) { setError('Enter a title first.'); return }
    setCreatingDoc(true)
    setError(null)
    try {
      const { docId, link } = await googleDocsService.createArticleDoc(newTitle.trim())
      const row = {
        title: newTitle.trim(),
        author_email: user?.email || '',
        status: 'draft',
        google_doc_id: docId || null,
        google_doc_link: link || null,
        last_synced: null,
        content: '',
      }

      let newId = 'local-' + Date.now()
      if (isSupabaseConfigured && supabase) {
        const { data, error: err } = await supabase
          .from('gdoc_articles')
          .insert(row)
          .select()
          .single()
        if (!err && data) newId = data.id
      }

      setArticles(prev => [toArticle({ id: newId, ...row, created_at: new Date().toISOString() }), ...prev])
      setNewTitle('')
      setShowNewForm(false)
      showToast(docId
        ? 'Google Doc created and linked.'
        : 'Article saved. Paste a real Google Doc URL using "Link Doc" to connect it.')
    } catch (err) {
      setError(err.message || 'Failed to create doc.')
    } finally {
      setCreatingDoc(false)
    }
  }

  // Sync Google Doc content → Supabase article
  async function handleSync(article) {
    setSyncingId(article.id)
    setError(null)
    try {
      const { success, title } = await googleDocsService.syncDocToArticle(article.googleDocId, article.id)
      const synced = new Date().toLocaleString()
      if (isSupabaseConfigured && supabase && !article.id.startsWith('local-')) {
        await supabase
          .from('gdoc_articles')
          .update({ last_synced: synced, google_doc_title: title })
          .eq('id', article.id)
      }
      setArticles(prev => prev.map(a =>
        a.id === article.id ? { ...a, lastSynced: synced } : a
      ))
      showToast(`Synced "${article.title}"`)
    } catch (err) {
      setError(err.message || 'Sync failed.')
    } finally {
      setSyncingId(null)
    }
  }

  // Share Google Doc with someone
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

  // Link an existing Google Doc by URL or ID
  async function handleLink(article) {
    const raw = linkInput.trim()
    if (!raw) { setError('Paste a Doc ID or URL.'); return }
    const match = raw.match(/\/document\/d\/([^/]+)/)
    const docId = match ? match[1] : raw
    const link = `https://docs.google.com/document/d/${docId}/edit`
    if (isSupabaseConfigured && supabase && !article.id.startsWith('local-')) {
      await supabase
        .from('gdoc_articles')
        .update({ google_doc_id: docId, google_doc_link: link })
        .eq('id', article.id)
    }
    setArticles(prev => prev.map(a =>
      a.id === article.id ? { ...a, googleDocId: docId, googleDocLink: link } : a
    ))
    setLinkingId(null)
    setLinkInput('')
    showToast('Google Doc linked.')
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>

      {toast && (
        <div style={{
          padding: '10px 16px', borderRadius: 6,
          backgroundColor: toast.type === 'success' ? 'var(--success-color)' : 'var(--error-color)',
          color: 'white', fontSize: 14, fontWeight: 600
        }}>
          {toast.type === 'success' ? '✓' : '✗'} {toast.msg}
        </div>
      )}

      {error && (
        <div style={{ padding: '10px 16px', borderRadius: 6, backgroundColor: 'var(--error-color)', color: 'white', fontSize: 14 }}>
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
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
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
        <div style={{ display: 'grid', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
          {[
            { step: 'Each article gets its own Google Doc — one doc per story, not one doc for everything.', note: null },
            { step: 'Click "+ New Article Doc" to register a story. Give it a title, then click "Link a Google Doc" and paste your existing Google Doc URL.', note: null },
            { step: 'Multiple writers and editors can collaborate on the same doc at the same time — just share the Google Doc link with your teammates directly in Google Docs.', note: null },
            { step: 'When the article is ready to publish, click "Sync" to pull the latest content from the doc into the website.', note: null },
            { step: 'An editor then approves and publishes it from the Editorial Dashboard.', note: null },
          ].map(({ step, note }, i) => (
            <div key={i} style={{ display: 'flex', gap: 8 }}>
              <span style={{ fontWeight: 700, color: 'var(--accent-color)', minWidth: 20, flexShrink: 0 }}>{i + 1}.</span>
              <span>{step}{note && <span style={{ display: 'block', marginTop: 2, fontSize: 12, color: 'var(--charcoal-light)', fontStyle: 'italic' }}>{note}</span>}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, padding: '10px 12px', backgroundColor: 'var(--light-gray)', borderRadius: 6, fontSize: 13, color: 'var(--charcoal-light)' }}>
          <strong style={{ color: 'var(--charcoal)' }}>Tip:</strong> You can also paste a Google Doc URL you already have — you don't need to create a new one from scratch.
        </div>
      </div>

      {/* Article list */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: 0 }}>Articles ({articles.length})</h4>
        </div>

        {loading && (
          <p style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)', margin: 0 }}>Loading…</p>
        )}

        {!loading && articles.length === 0 && (
          <p style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)', margin: 0 }}>
            No articles yet. Create your first one above.
          </p>
        )}

        <div style={{ display: 'grid' }}>
          {articles.map(article => (
            <div key={article.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ padding: '14px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                <h5 style={{ margin: 0, fontSize: 15 }}>{article.title}</h5>
                {article.googleDocId && (
                  <span style={{ fontSize: 11, padding: '2px 6px', backgroundColor: 'var(--success-color)', color: 'white', borderRadius: 4, fontWeight: 'bold' }}>
                    Linked
                  </span>
                )}
                <span style={{ fontSize: 11, padding: '2px 6px', border: '1px solid var(--border-color)', borderRadius: 4, color: 'var(--text-secondary)' }}>
                  {article.status}
                </span>
              </div>

              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
                {article.authorEmail && <>By {article.authorEmail} • </>}
                Created {typeof article.createdAt === 'string' ? article.createdAt.slice(0, 10) : new Date().toLocaleDateString()}
                {article.lastSynced && <> • Synced {article.lastSynced}</>}
              </div>

              {/* Share form */}
              {shareId === article.id && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 10, padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ flex: '1 1 180px' }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>Email</label>
                    <input type="email" value={shareEmail} onChange={e => setShareEmail(e.target.value)} placeholder="name@school.edu"
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: 13, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                  </div>
                  <div style={{ width: 110 }}>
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

              {/* Link doc form */}
              {linkingId === article.id && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 10, padding: '10px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ flex: '1 1 280px' }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>
                      Paste Google Doc URL or ID
                    </label>
                    <input type="text" value={linkInput} onChange={e => setLinkInput(e.target.value)} placeholder="https://docs.google.com/document/d/…/edit"
                      style={{ width: '100%', padding: '6px 8px', borderRadius: 4, border: '1px solid var(--border-color)', fontSize: 13, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                  </div>
                  <button className="primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => handleLink(article)}>Link</button>
                  <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => { setLinkingId(null); setLinkInput('') }}>Cancel</button>
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {article.googleDocId && article.googleDocLink ? (
                  <>
                    <button
                      className="primary"
                      style={{ fontSize: 12, padding: '6px 12px' }}
                      onClick={() => setExpandedId(expandedId === article.id ? null : article.id)}
                    >
                      {expandedId === article.id ? 'Close Doc' : 'Open in App'}
                    </button>
                    <a href={article.googleDocLink} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: 12, padding: '6px 12px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: 4, color: 'var(--charcoal)', fontWeight: 600 }}>
                      Open in Drive ↗
                    </a>
                    <button className="secondary" style={{ fontSize: 12 }} disabled={syncingId === article.id} onClick={() => handleSync(article)}>
                      {syncingId === article.id ? 'Syncing…' : 'Sync'}
                    </button>
                    {shareId !== article.id && (
                      <button className="secondary" style={{ fontSize: 12 }} onClick={() => { setShareId(article.id); setError(null) }}>
                        Share
                      </button>
                    )}
                    {linkingId !== article.id && (
                      <button className="secondary" style={{ fontSize: 12 }} onClick={() => { setLinkingId(article.id); setError(null) }}>
                        Replace Doc
                      </button>
                    )}
                  </>
                ) : (
                  linkingId !== article.id && (
                    <button className="primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => { setLinkingId(article.id); setError(null) }}>
                      Link a Google Doc
                    </button>
                  )
                )}
              </div>
              </div>

              {/* Inline embedded Google Doc */}
              {expandedId === article.id && article.googleDocLink && (
                <div style={{ borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ padding: '8px 20px', backgroundColor: 'var(--off-white)', fontSize: 12, color: 'var(--charcoal-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Editing live in Google Docs — collaborators see your changes in real time.</span>
                    <span style={{ fontSize: 11, color: 'var(--forest-medium)', fontWeight: 600 }}>To get edit notifications: Docs → Tools → Notification settings → turn on email alerts</span>
                  </div>
                  <iframe
                    src={`${article.googleDocLink.replace(/[?&]usp=[^&]*/g, '').replace(/\/edit$/, '')}/edit?embedded=true&rm=minimal`}
                    width="100%"
                    height="680"
                    frameBorder="0"
                    title={article.title}
                    style={{ display: 'block' }}
                    allow="clipboard-read; clipboard-write"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default GoogleDriveIntegration
