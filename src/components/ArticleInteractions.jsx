import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import {
  collection, addDoc, onSnapshot, query, where, orderBy,
  doc, updateDoc, increment, getDoc, serverTimestamp
} from 'firebase/firestore'
import { formatDate } from '../utils/timestamp'
import logger from '../utils/logger'
import { useToast } from '../context/ToastContext'

export default function ArticleInteractions({ articleId }) {
  const { addToast } = useToast()
  const [likes, setLikes] = useState(0)
  const [liked, setLiked] = useState(false)
  const [comments, setComments] = useState([])
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const likeKey = `liked_${articleId}`

  // Load like count + liked state
  useEffect(() => {
    if (!db || !articleId) return
    setLiked(localStorage.getItem(likeKey) === '1')
    const unsub = onSnapshot(doc(db, 'articles', articleId), snap => {
      if (snap.exists()) setLikes(snap.data().likeCount || 0)
    })
    return () => unsub()
  }, [articleId])

  // Load approved comments
  useEffect(() => {
    if (!db || !articleId) return
    const q = query(
      collection(db, 'comments'),
      where('articleId', '==', articleId),
      where('approved', '==', true),
      orderBy('createdAt', 'asc')
    )
    const unsub = onSnapshot(q, snap => {
      setComments(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    })
    return () => unsub()
  }, [articleId])

  async function handleLike() {
    if (!db || liked) return
    try {
      await updateDoc(doc(db, 'articles', articleId), { likeCount: increment(1) })
      localStorage.setItem(likeKey, '1')
      setLiked(true)
    } catch (e) {
      logger.error('Like failed', e)
    }
  }

  async function handleComment(e) {
    e.preventDefault()
    if (!text.trim() || !name.trim() || !db) return
    setSubmitting(true)
    try {
      await addDoc(collection(db, 'comments'), {
        articleId,
        authorName: name.trim(),
        text: text.trim(),
        approved: false,
        createdAt: serverTimestamp(),
      })
      setText('')
      setName('')
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 4000)
    } catch (e) {
      addToast('Failed to submit comment. Try again.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ marginTop: 48, borderTop: '2px solid var(--border-color)', paddingTop: 32 }}>
      {/* Likes */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 }}>
        <button
          onClick={handleLike}
          disabled={liked || !db}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', borderRadius: 999,
            border: `2px solid ${liked ? 'var(--accent-color)' : 'var(--border-color)'}`,
            backgroundColor: liked ? 'var(--accent-color)' : 'transparent',
            color: liked ? 'white' : 'var(--text-primary)',
            fontWeight: 600, fontSize: 15, cursor: liked ? 'default' : 'pointer',
            transition: 'all 0.15s',
          }}
        >
          <span style={{ fontSize: 20 }}>{liked ? '❤️' : '🤍'}</span>
          {likes} {likes === 1 ? 'Like' : 'Likes'}
        </button>
        {liked && <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Thanks for the love!</span>}
      </div>

      {/* Comments */}
      <div>
        <h3 style={{ marginBottom: 20, fontSize: 18 }}>
          Comments {comments.length > 0 && <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: 14 }}>({comments.length})</span>}
        </h3>

        {/* Comment list */}
        {comments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>No comments yet. Be the first!</p>
        ) : (
          <div style={{ display: 'grid', gap: 16, marginBottom: 32 }}>
            {comments.map(c => (
              <div key={c.id} style={{
                padding: '14px 16px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                  <strong style={{ fontSize: 14 }}>{c.authorName}</strong>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {formatDate(c.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{c.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* Comment form */}
        {submitted ? (
          <div style={{ padding: '16px 20px', backgroundColor: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, color: '#166534', fontSize: 14 }}>
            ✅ Comment submitted! It will appear after an editor approves it.
          </div>
        ) : (
          <form onSubmit={handleComment} style={{ display: 'grid', gap: 12 }}>
            <h4 style={{ margin: 0, fontSize: 15 }}>Leave a Comment</h4>
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              maxLength={60}
              style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14 }}
            />
            <textarea
              placeholder="Write your comment..."
              value={text}
              onChange={e => setText(e.target.value)}
              required
              maxLength={500}
              rows={4}
              style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Comments are reviewed before appearing.</span>
              <button
                type="submit"
                disabled={submitting || !text.trim() || !name.trim()}
                className="primary"
                style={{ fontSize: 13, padding: '8px 18px' }}
              >
                {submitting ? 'Submitting...' : 'Submit Comment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
