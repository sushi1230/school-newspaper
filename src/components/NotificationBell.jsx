import { useState, useEffect, useRef } from 'react'
import { db } from '../api/firebase'
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, limit } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

function NotificationBell() {
  const { user, role } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!db || !user || (role !== 'editor' && role !== 'admin')) return
    const q = query(
      collection(db, 'notifications'),
      where('recipientEmail', '==', user.email),
      where('read', '==', false),
      orderBy('createdAt', 'desc'),
      limit(20)
    )
    const unsub = onSnapshot(q, snap => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    }, () => {})
    return () => unsub()
  }, [user, role])

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function markRead(notifId) {
    if (!db) return
    await updateDoc(doc(db, 'notifications', notifId), { read: true }).catch(() => {})
    setNotifications(prev => prev.filter(n => n.id !== notifId))
  }

  async function markAllRead() {
    await Promise.all(notifications.map(n => markRead(n.id)))
    setOpen(false)
  }

  if (role !== 'editor' && role !== 'admin') return null

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', position: 'relative', color: 'var(--text-primary)' }}
        aria-label={`Notifications${notifications.length ? ` (${notifications.length})` : ''}`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {notifications.length > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            backgroundColor: '#ef4444', color: 'white',
            borderRadius: '50%', width: 16, height: 16,
            fontSize: 10, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            lineHeight: 1
          }}>
            {notifications.length > 9 ? '9+' : notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '100%', marginTop: 4,
          width: 320, backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border-color)', borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)', zIndex: 1000, overflow: 'hidden'
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Notifications</span>
            {notifications.length > 0 && (
              <button onClick={markAllRead} style={{ fontSize: 12, color: 'var(--accent-color)', background: 'none', border: 'none', cursor: 'pointer' }}>
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <p style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
              No new notifications
            </p>
          ) : (
            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
              {notifications.map(n => (
                <div key={n.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{n.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{n.message}</div>
                    {n.articleId && (
                      <Link
                        to={`/editor/write?id=${n.articleId}`}
                        onClick={() => { markRead(n.id); setOpen(false) }}
                        style={{ fontSize: 12, color: 'var(--accent-color)', display: 'inline-block', marginTop: 4 }}
                      >
                        Review article →
                      </Link>
                    )}
                  </div>
                  <button onClick={() => markRead(n.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 16, padding: 0, lineHeight: 1 }} aria-label="Dismiss notification">×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationBell
