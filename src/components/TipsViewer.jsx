import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore'

const STATUS_FILTERS = ['all', 'new', 'read', 'archived']

const STATUS_COLORS = {
  new: { bg: '#dcfce7', color: '#166534' },
  read: { bg: '#f1f5f9', color: '#475569' },
  archived: { bg: '#fef9c3', color: '#854d0e' },
}

function TipsViewer() {
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('new')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (!db) {
      setLoading(false)
      return
    }
    const q = query(collection(db, 'tips'), orderBy('submitted_at', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      setTips(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    }, () => setLoading(false))
    return unsub
  }, [])

  const markAs = async (id, status) => {
    if (!db) return
    await updateDoc(doc(db, 'tips', id), { status })
  }

  const visible = filter === 'all' ? tips : tips.filter(t => t.status === filter)
  const counts = { new: 0, read: 0, archived: 0 }
  tips.forEach(t => { if (counts[t.status] !== undefined) counts[t.status]++ })

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>Loading tips…</div>
  }

  if (!db) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
        <p style={{ margin: 0 }}>Tips are stored in Firestore. Connect Firebase to view submitted tips.</p>
      </div>
    )
  }

  return (
    <div>
      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {STATUS_FILTERS.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: '6px 16px',
              borderRadius: 20,
              border: '1px solid var(--border-color)',
              backgroundColor: filter === s ? 'var(--accent-color)' : 'var(--bg-secondary)',
              color: filter === s ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
            {s !== 'all' && counts[s] > 0 && (
              <span style={{ marginLeft: 6, backgroundColor: filter === s ? 'rgba(255,255,255,0.3)' : 'var(--light-gray)', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>
                {counts[s]}
              </span>
            )}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div style={{ padding: '48px 24px', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
          No {filter === 'all' ? '' : filter} tips yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {visible.map(tip => (
            <div
              key={tip.id}
              style={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              {/* Header row */}
              <div
                onClick={() => setExpanded(expanded === tip.id ? null : tip.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', cursor: 'pointer' }}
              >
                <span style={{
                  padding: '2px 10px',
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  backgroundColor: STATUS_COLORS[tip.status]?.bg || '#f1f5f9',
                  color: STATUS_COLORS[tip.status]?.color || '#475569',
                  flexShrink: 0,
                }}>
                  {tip.status || 'new'}
                </span>
                <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--accent-color)', flexShrink: 0 }}>
                  [{tip.category || 'Other'}]
                </span>
                <span style={{ flex: 1, fontSize: 14, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {tip.message}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', flexShrink: 0 }}>
                  {tip.submitted_at
                    ? new Date(tip.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    : ''}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{expanded === tip.id ? '▲' : '▼'}</span>
              </div>

              {/* Expanded body */}
              {expanded === tip.id && (
                <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', marginTop: 14, marginBottom: 14 }}>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>From</span>
                      <p style={{ margin: '2px 0 0', fontSize: 14, color: 'var(--text-primary)' }}>{tip.name || 'Anonymous'}</p>
                    </div>
                    {tip.contact && (
                      <div>
                        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>Contact</span>
                        <p style={{ margin: '2px 0 0', fontSize: 14, color: 'var(--text-primary)' }}>{tip.contact}</p>
                      </div>
                    )}
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>Tip</span>
                    <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{tip.message}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {tip.status !== 'read' && (
                      <button className="secondary small" onClick={() => markAs(tip.id, 'read')}>Mark as Read</button>
                    )}
                    {tip.status !== 'new' && (
                      <button className="secondary small" onClick={() => markAs(tip.id, 'new')}>Mark as New</button>
                    )}
                    {tip.status !== 'archived' && (
                      <button className="secondary small" onClick={() => markAs(tip.id, 'archived')}>Archive</button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TipsViewer
