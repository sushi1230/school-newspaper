import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore'
import { Link } from 'react-router-dom'

const STATUS_COLORS = {
  'Draft': '#94a3b8',
  'In Progress': '#f59e0b',
  'Editing': '#8b5cf6',
  'Ready to Publish': '#10b981',
  'Published': '#3b82f6',
  'Submitted': '#ec4899',
  'Revision Requested': '#ef4444',
}

function CycleManager() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedCycle, setExpandedCycle] = useState(null)

  useEffect(() => {
    if (!db) { setLoading(false); return }
    const q = query(collection(db, 'articles'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, snap => {
      setArticles(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    }, () => setLoading(false))
    return () => unsub()
  }, [])

  const cycles = Array.from({ length: 12 }, (_, i) => i + 1)

  function articlesForCycle(n) {
    return articles.filter(a => (a.cycleNumber || 1) === n)
  }

  const totalArticles = articles.length
  const publishedArticles = articles.filter(a => a.status === 'Published').length

  return (
    <div>
      {/* Summary */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: 'Total Articles', value: totalArticles },
          { label: 'Published', value: publishedArticles },
          { label: 'In Progress', value: articles.filter(a => a.status === 'In Progress').length },
          { label: 'Cycles', value: '12' },
        ].map(s => (
          <div key={s.label} style={{ flex: '1 1 120px', padding: '16px 20px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent-color)' }}>{s.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading && <p style={{ color: 'var(--text-secondary)' }}>Loading articles...</p>}

      {/* Cycle grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {cycles.map(n => {
          const cycleArticles = articlesForCycle(n)
          const isExpanded = expandedCycle === n
          return (
            <div key={n} style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden', backgroundColor: 'var(--bg-secondary)' }}>
              {/* Cycle header */}
              <div
                style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: isExpanded ? '1px solid var(--border-color)' : 'none', backgroundColor: 'var(--bg-primary)' }}
                onClick={() => setExpandedCycle(isExpanded ? null : n)}
              >
                <div>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Cycle {n}</span>
                  <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                    {cycleArticles.length} article{cycleArticles.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Link
                    to={`/editor/write?cycle=${n}`}
                    onClick={e => e.stopPropagation()}
                    style={{ fontSize: 12, padding: '4px 10px', backgroundColor: 'var(--accent-color)', color: 'white', borderRadius: 4, textDecoration: 'none', fontWeight: 600 }}
                  >
                    + Add
                  </Link>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{isExpanded ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Article list */}
              {isExpanded && (
                <div>
                  {cycleArticles.length === 0 ? (
                    <p style={{ padding: '16px', margin: 0, color: 'var(--text-secondary)', fontSize: 13, textAlign: 'center' }}>
                      No articles yet. Click + Add to create one.
                    </p>
                  ) : (
                    cycleArticles.map(article => (
                      <div key={article.id} style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{article.title}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                            {article.writers?.join(', ') || article.authorEmail || '—'}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                          <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, backgroundColor: STATUS_COLORS[article.status] || '#94a3b8', color: 'white', fontWeight: 600 }}>
                            {article.status || 'Draft'}
                          </span>
                          {article.googleDocLink && (
                            <a href={article.googleDocLink} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: 'var(--accent-color)' }}>Doc ↗</a>
                          )}
                          <Link to={`/editor/write?id=${article.id}`} style={{ fontSize: 11, color: 'var(--accent-color)' }}>Edit</Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default CycleManager
