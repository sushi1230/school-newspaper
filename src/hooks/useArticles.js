import { useEffect, useMemo, useState } from 'react'
import { db } from '../firebase'
import { addDoc, collection, deleteDoc, doc, getDoc, increment, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore'
import googleSheetsService from '../services/googleSheetsService'
import { articleLogger } from '../utils/logger'

const ARTICLES = 'articles'

/**
 * Retry helper for async operations
 * @param {Function} fn - Async function to retry
 * @param {number} maxRetries - Maximum number of retry attempts
 * @param {number} delayMs - Delay between retries in milliseconds
 * @returns {Promise} - Result of the function or throws after max retries
 */
async function retryAsync(fn, maxRetries = 3, delayMs = 1000) {
  let lastError
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      if (attempt < maxRetries) {
        articleLogger.warn(`Attempt ${attempt} failed, retrying in ${delayMs}ms...`, error.message)
        await new Promise(resolve => setTimeout(resolve, delayMs))
        // Exponential backoff
        delayMs *= 2
      }
    }
  }
  throw lastError
}

export function useArticles() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db) {
      // No Firebase in dev; keep hooks functional with empty data.
      setArticles([])
      setLoading(false)
      setError('')
      return () => {}
    }
    const q = query(collection(db, ARTICLES), orderBy('publishedAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      const rows = []
      snap.forEach((d) => {
        rows.push({ id: d.id, ...d.data() })
      })
      setArticles(rows)
      setLoading(false)
      setError('')
    }, (err) => {
      setError(err?.message || 'Failed to load articles')
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function createArticle({ title, excerpt, image, category, authors = [], writers = [], editors = [], copyEditors = [], artists = [], driveDocUrl = '', googleDocId = '', googleDocLink = '', status = 'Draft', authorEmail = '' }) {
    if (!db) return null
    const finalWriters = writers.length ? writers : authors
    const articleData = {
      title,
      excerpt,
      image: image || '',
      category: category || 'General',
      writers: finalWriters,
      editors,
      copyEditors,
      artists,
      driveDocUrl,
      googleDocId: googleDocId || '',
      googleDocLink: googleDocLink || driveDocUrl || '',
      authorEmail: authorEmail || '',
      views: 0,
      status: status,
      wordCount: 0,
      checklistEnabled: false,
      checklist: [], // items: { label, done }
      createdAt: serverTimestamp(),
      publishedAt: serverTimestamp(),
      lastModified: serverTimestamp(),
      sheetsSyncStatus: 'pending' // Track sync status
    }

    // Create article in Firestore first (this is the source of truth)
    const ref = await addDoc(collection(db, ARTICLES), articleData)
    const articleWithId = { ...articleData, id: ref.id }

    // Try to sync to Google Sheets with retry logic
    let syncStatus = { success: true, error: null }
    try {
      await retryAsync(
        () => googleSheetsService.syncArticleToSheet(articleWithId),
        3, // 3 retry attempts
        1000 // 1 second initial delay
      )
      // Mark sync as successful
      await updateDoc(doc(db, ARTICLES, ref.id), { sheetsSyncStatus: 'synced' }).catch(() => {})
      articleLogger.info('Article synced to Google Sheets successfully', { id: ref.id })
    } catch (err) {
      syncStatus = { success: false, error: err.message || 'Failed to sync to Google Sheets' }
      articleLogger.error('Failed to sync article to Sheets after retries', err)
      // Mark sync as failed but don't block article creation
      try {
        await updateDoc(doc(db, ARTICLES, ref.id), {
          sheetsSyncStatus: 'failed',
          sheetsSyncError: err.message || 'Unknown error'
        })
      } catch (updateErr) {
        articleLogger.error('Failed to update sync status', updateErr)
      }
      // Note: We don't throw here - article creation should succeed even if Sheets sync fails
    }

    return { article: articleWithId, syncStatus }
  }

  async function updateArticle(id, updates) {
    if (!db) return { success: false, error: 'Database not initialized' }

    const updatedData = {
      ...updates,
      lastModified: serverTimestamp(),
      sheetsSyncStatus: 'pending'
    }

    // Update in Firestore first
    await updateDoc(doc(db, ARTICLES, id), updatedData)

    // Try to sync to Google Sheets with retry logic
    let syncStatus = { success: true, error: null }
    try {
      const article = await getArticle(id)
      if (article) {
        await retryAsync(
          () => googleSheetsService.syncArticleToSheet({ ...article, ...updatedData }),
          3, // 3 retry attempts
          1000 // 1 second initial delay
        )
        // Mark sync as successful
        await updateDoc(doc(db, ARTICLES, id), { sheetsSyncStatus: 'synced' }).catch(() => {})
      }
    } catch (err) {
      syncStatus = { success: false, error: err.message || 'Failed to sync to Google Sheets' }
      articleLogger.error('Failed to sync article update to Sheets after retries', err)
      // Mark sync as failed but don't block the update
      try {
        await updateDoc(doc(db, ARTICLES, id), {
          sheetsSyncStatus: 'failed',
          sheetsSyncError: err.message || 'Unknown error'
        })
      } catch (updateErr) {
        articleLogger.error('Failed to update sync status', updateErr)
      }
    }

    return syncStatus
  }

  async function removeArticle(id) {
    if (!db) return
    await deleteDoc(doc(db, ARTICLES, id))
  }

  async function incrementViews(id) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { views: increment(1) })
  }

  async function getArticle(id) {
    if (!db) return null
    const d = await getDoc(doc(db, ARTICLES, id))
    return d.exists() ? { id: d.id, ...d.data() } : null
  }

  // Progress helpers
  async function setStatus(id, status) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { status })
  }

  async function setWordCount(id, wordCount) {
    if (!db) return
    const parsed = Number(wordCount) || 0
    await updateDoc(doc(db, ARTICLES, id), { wordCount: parsed })
  }

  async function setChecklistEnabled(id, enabled) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { checklistEnabled: !!enabled })
  }

  async function setChecklist(id, items) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { checklist: items })
  }

  async function toggleChecklistItem(id, index, done) {
    if (!db) return
    const current = await getArticle(id)
    const items = Array.isArray(current?.checklist) ? [...current.checklist] : []
    if (items[index]) items[index] = { ...items[index], done }
    await setChecklist(id, items)
  }

  // Workflow functions
  async function submitArticle(id, submitterEmail) {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    // Update status to Submitted
    await updateDoc(doc(db, ARTICLES, id), {
      status: 'Submitted',
      submittedAt: serverTimestamp(),
      submittedBy: submitterEmail,
      lastModified: serverTimestamp()
    })

    // Create notification for editors
    const editorEmails = article.editors || []
    const notificationPromises = editorEmails.map(editorEmail =>
      addDoc(collection(db, 'notifications'), {
        type: 'submission',
        title: 'New Article Submitted',
        message: `"${article.title}" has been submitted for review by ${submitterEmail}`,
        recipientEmail: editorEmail,
        articleId: id,
        docUrl: article.googleDocLink || '',
        read: false,
        createdAt: serverTimestamp()
      })
    )

    await Promise.all(notificationPromises)
    articleLogger.info('Article submitted', { id, title: article.title })
  }

  async function approveArticle(id, approverEmail) {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    // Update status to Published
    await updateDoc(doc(db, ARTICLES, id), {
      status: 'Published',
      publishedAt: serverTimestamp(),
      approvedBy: approverEmail,
      lastModified: serverTimestamp()
    })

    // Notify writer(s)
    const writerEmails = [...(article.writers || []), article.authorEmail].filter(Boolean)
    const notificationPromises = writerEmails.map(writerEmail =>
      addDoc(collection(db, 'notifications'), {
        type: 'approval',
        title: 'Article Approved',
        message: `Your article "${article.title}" has been approved and published!`,
        recipientEmail: writerEmail,
        articleId: id,
        docUrl: article.googleDocLink || '',
        read: false,
        createdAt: serverTimestamp()
      })
    )

    await Promise.all(notificationPromises)
    articleLogger.info('Article approved', { id, title: article.title })
  }

  async function rejectArticle(id, rejectorEmail, reason = '') {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    // Update status to Revision Requested
    await updateDoc(doc(db, ARTICLES, id), {
      status: 'Revision Requested',
      rejectedAt: serverTimestamp(),
      rejectedBy: rejectorEmail,
      rejectionReason: reason,
      lastModified: serverTimestamp()
    })

    // Notify writer(s)
    const writerEmails = [...(article.writers || []), article.authorEmail].filter(Boolean)
    const message = reason
      ? `Your article "${article.title}" needs revisions: ${reason}`
      : `Your article "${article.title}" has been sent back for revisions.`

    const notificationPromises = writerEmails.map(writerEmail =>
      addDoc(collection(db, 'notifications'), {
        type: 'revision_requested',
        title: 'Revision Requested',
        message,
        recipientEmail: writerEmail,
        articleId: id,
        docUrl: article.googleDocLink || '',
        read: false,
        createdAt: serverTimestamp()
      })
    )

    await Promise.all(notificationPromises)
    articleLogger.info('Article rejected', { id, title: article.title, reason })
  }

  return {
    articles,
    loading,
    error,
    createArticle,
    updateArticle,
    removeArticle,
    incrementViews,
    getArticle,
    setStatus,
    setWordCount,
    setChecklistEnabled,
    setChecklist,
    toggleChecklistItem,
    submitArticle,
    approveArticle,
    rejectArticle,
  }
}
