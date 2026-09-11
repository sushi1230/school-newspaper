import { useState, useEffect } from 'react'
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../api/firebase'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/timestamp'
import logger from '../utils/logger'

function Comments({ articleId }) {
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const { currentUser } = useAuth()

  // Load comments
  useEffect(() => {
    async function loadComments() {
      // Check if Firebase is initialized
      if (!db) {
        logger.warn('Firebase not initialized, comments unavailable')
        setLoading(false)
        return
      }

      try {
        const q = query(
          collection(db, 'comments'),
          where('articleId', '==', articleId),
          where('approved', '==', true),
          orderBy('createdAt', 'desc')
        )

        const snapshot = await getDocs(q)
        const loadedComments = []

        snapshot.forEach(doc => {
          loadedComments.push({ id: doc.id, ...doc.data() })
        })

        setComments(loadedComments)
      } catch (error) {
        logger.error('Error loading comments:', error)
      } finally {
        setLoading(false)
      }
    }

    loadComments()
  }, [articleId])

  // Submit comment
  async function handleSubmit(e) {
    e.preventDefault()

    if (!db) {
      alert('Comments are currently unavailable. Please try again later.')
      return
    }

    if (!currentUser) {
      alert('Please sign in to comment')
      return
    }

    if (!newComment.trim()) return

    setSubmitting(true)

    try {
      await addDoc(collection(db, 'comments'), {
        articleId,
        content: newComment.trim(),
        authorId: currentUser.uid,
        authorEmail: currentUser.email,
        authorName: currentUser.displayName || 'Anonymous',
        createdAt: serverTimestamp(),
        approved: false, // Requires moderation
        likes: 0
      })

      setNewComment('')
      alert('Comment submitted! It will appear after moderation.')
    } catch (error) {
      logger.error('Error submitting comment:', error)
      alert('Failed to submit comment. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      marginTop: '48px',
      paddingTop: '32px',
      borderTop: '2px solid var(--border-color)'
    }}>
      <h3 style={{ fontSize: '1.8em', marginBottom: '24px', color: 'var(--primary-color)' }}>
        Comments ({comments.length})
      </h3>

      {/* Comment Form */}
      {currentUser ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: '32px' }}>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            rows="4"
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid var(--border-color)',
              borderRadius: '8px',
              fontSize: '16px',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
            maxLength={1000}
          />
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--secondary-color)' }}>
              {newComment.length}/1000
            </span>
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              style={{ minWidth: '120px' }}
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div style={{
          padding: '20px',
          backgroundColor: 'var(--light-gray)',
          borderRadius: '8px',
          marginBottom: '32px',
          textAlign: 'center'
        }}>
          <p style={{ color: 'var(--secondary-color)' }}>
            Please sign in to leave a comment
          </p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading"></div>
        </div>
      ) : comments.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {comments.map(comment => (
            <div
              key={comment.id}
              style={{
                padding: '20px',
                backgroundColor: 'white',
                border: '1px solid var(--border-color)',
                borderRadius: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <strong style={{ color: 'var(--primary-color)' }}>
                  {comment.authorName}
                </strong>
                <span style={{ fontSize: '14px', color: 'var(--secondary-color)' }}>
                  {formatDate(comment.createdAt) || 'Just now'}
                </span>
              </div>
              <p style={{ color: 'var(--text-color)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          backgroundColor: 'var(--light-gray)',
          borderRadius: '8px'
        }}>
          <p style={{ color: 'var(--secondary-color)' }}>
            No comments yet. Be the first to share your thoughts!
          </p>
        </div>
      )}
    </div>
  )
}

export default Comments
