import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, onSnapshot, query, where, orderBy, doc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore'
import { formatDateTime } from '../utils/timestamp'

export default function CommentManager() {
  const [pending, setPending] = useState([])
  const [approved, setApproved] = useState([])
  const [articles, setArticles] = useState({})
  const [tab, setTab] = useState('pending')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!db) { setLoading(false); return }
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, snap => {
      const all = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      setPending(all.filter(c => !c.approved))
      setApproved(all.filter(c => c.approved))
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function approve(id) {
    await updateDoc(doc(db, 'comments', id), { approved: true })
  }

  async function remove(id) {
    await deleteDoc(doc(db, 'comments', id))
  }

  function CommentRow({ c, showApprove }) {
    return (
      <div style={{
        padding: '14px 16px',
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
        borderRadius: 8,
        display: 'grid', gap: 8
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ fontSize: 14 }}>{c.authorName}</strong>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>
              on article <code style={{ fontSize: 11 }}>{c.articleId}</code>
            </span>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {formatDateTime(c.createdAt) || 'Just now'}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 14 }}>{c.text}</p>
        <div style={{ display: 'flex', gap: 8 }}>
          {showApprove && (
            <button onClick={() => approve(c.id)} className="primary" style={{ fontSize: 12, padding: '4px 12px' }}>
              ✅ Approve
            </button>
          )}
          <button onClick={() => remove(c.id)} className="secondary" style={{ fontSize: 12, padding: '4px 12px', color: '#ef4444', borderColor: '#ef4444' }}>
            🗑 Delete
          </button>
        </div>
      </div>
    )
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 40 }}><div className="loading" style={{ margin: '0 auto' }} /></div>

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, marginBottom: 4 }}>💬 Comments</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            {pending.length} pending approval
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setTab('pending')} className={tab === 'pending' ? 'primary' : 'secondary'} style={{ fontSize: 13, padding: '6px 14px' }}>
            Pending {pending.length > 0 && <span style={{ marginLeft: 4, backgroundColor: '#ef4444', color: 'white', borderRadius: 999, padding: '1px 6px', fontSize: 11 }}>{pending.length}</span>}
          </button>
          <button onClick={() => setTab('approved')} className={tab === 'approved' ? 'primary' : 'secondary'} style={{ fontSize: 13, padding: '6px 14px' }}>
            Approved ({approved.length})
          </button>
        </div>
      </div>

      {tab === 'pending' && (
        pending.length === 0
          ? <div style={{ padding: 40, textAlign: 'center', border: '2px dashed var(--border-color)', borderRadius: 8, color: 'var(--text-secondary)' }}>No pending comments.</div>
          : <div style={{ display: 'grid', gap: 12 }}>
              {pending.map(c => <CommentRow key={c.id} c={c} showApprove />)}
            </div>
      )}

      {tab === 'approved' && (
        approved.length === 0
          ? <div style={{ padding: 40, textAlign: 'center', border: '2px dashed var(--border-color)', borderRadius: 8, color: 'var(--text-secondary)' }}>No approved comments yet.</div>
          : <div style={{ display: 'grid', gap: 12 }}>
              {approved.map(c => <CommentRow key={c.id} c={c} showApprove={false} />)}
            </div>
      )}
    </div>
  )
}
