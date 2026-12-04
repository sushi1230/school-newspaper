import { useEffect, useState } from 'react'
import { db } from '../firebase'
import googleSheetsService from '../services/googleSheetsService'
import { articleLogger } from '../utils/logger'

const ARTICLES = 'articles'
const NOW = () => new Date().toISOString()

async function retryAsync(fn, maxRetries = 3, delayMs = 1000) {
  let lastError
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try { return await fn() } catch (error) {
      lastError = error
      if (attempt < maxRetries) {
        articleLogger.warn(`Attempt ${attempt} failed, retrying in ${delayMs}ms...`, error.message)
        await new Promise(r => setTimeout(r, delayMs))
        delayMs *= 2
      }
    }
  }
  throw lastError
}

// Map Supabase row (snake_case) → article object (camelCase)
function toArticle(row) {
  if (!row) return null
  return {
    id: row.id,
    title: row.title || '',
    excerpt: row.excerpt || '',
    body: row.body || '',
    image: row.image || '',
    imageAlt: row.image_alt || '',
    category: row.category || 'General',
    status: row.status || 'Draft',
    writers: row.writers || [],
    editors: row.editors || [],
    copyEditors: row.copy_editors || [],
    artists: row.artists || [],
    authorEmail: row.author_email || '',
    views: row.views || 0,
    wordCount: row.word_count || 0,
    checklistEnabled: row.checklist_enabled || false,
    checklist: row.checklist || [],
    driveDocUrl: row.drive_doc_url || '',
    googleDocId: row.google_doc_id || '',
    googleDocLink: row.google_doc_link || '',
    sheetsSyncStatus: row.sheets_sync_status || 'pending',
    submittedAt: row.submitted_at,
    submittedBy: row.submitted_by,
    approvedBy: row.approved_by,
    rejectedAt: row.rejected_at,
    rejectedBy: row.rejected_by,
    rejectionReason: row.rejection_reason,
    createdAt: row.created_at,
    publishedAt: row.published_at,
    lastModified: row.updated_at,
  }
}

// Map partial article update (camelCase) → Supabase row (snake_case)
function toRow(article) {
  const row = {}
  if (article.title !== undefined)           row.title = article.title
  if (article.excerpt !== undefined)         row.excerpt = article.excerpt
  if (article.body !== undefined)            row.body = article.body
  if (article.image !== undefined)           row.image = article.image || ''
  if (article.imageAlt !== undefined)        row.image_alt = article.imageAlt || ''
  if (article.category !== undefined)        row.category = article.category || 'General'
  if (article.status !== undefined)          row.status = article.status
  if (article.writers !== undefined)         row.writers = article.writers || []
  if (article.editors !== undefined)         row.editors = article.editors || []
  if (article.copyEditors !== undefined)     row.copy_editors = article.copyEditors || []
  if (article.artists !== undefined)         row.artists = article.artists || []
  if (article.authorEmail !== undefined)     row.author_email = article.authorEmail || ''
  if (article.views !== undefined)           row.views = article.views || 0
  if (article.wordCount !== undefined)       row.word_count = article.wordCount || 0
  if (article.checklistEnabled !== undefined) row.checklist_enabled = article.checklistEnabled
  if (article.checklist !== undefined)       row.checklist = article.checklist || []
  if (article.driveDocUrl !== undefined)     row.drive_doc_url = article.driveDocUrl || ''
  if (article.googleDocId !== undefined)     row.google_doc_id = article.googleDocId || ''
  if (article.googleDocLink !== undefined)   row.google_doc_link = article.googleDocLink || ''
  if (article.publishedAt !== undefined)     row.published_at = article.publishedAt
  if (article.sheetsSyncStatus !== undefined) row.sheets_sync_status = article.sheetsSyncStatus
  if (article.submittedAt !== undefined)     row.submitted_at = article.submittedAt
  if (article.submittedBy !== undefined)     row.submitted_by = article.submittedBy
  if (article.approvedBy !== undefined)      row.approved_by = article.approvedBy
  if (article.rejectedAt !== undefined)      row.rejected_at = article.rejectedAt
  if (article.rejectedBy !== undefined)      row.rejected_by = article.rejectedBy
  if (article.rejectionReason !== undefined) row.rejection_reason = article.rejectionReason
  return row
}

export function useArticles(statusFilter = null) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  useEffect(() => {
    if (!db) {
      setArticles([])
      setLoading(false)
      setError('')
      return () => {}
    }

    let mounted = true

    async function fetchArticles() {
      let q = db.from(ARTICLES).select('*').order('published_at', { ascending: false })
      if (statusFilter) q = q.eq('status', statusFilter)
      const { data, error: err } = await q
      if (!mounted) return
      if (err) { setError(err.message); setLoading(false); return }
      setArticles((data || []).map(toArticle))
      setLoading(false)
      setError('')
    }

    fetchArticles()

    // Unique channel name avoids StrictMode double-run collision
    const channelName = `articles-${statusFilter || 'all'}-${Math.random().toString(36).slice(2)}`
    const channel = db
      .channel(channelName)
      .on('postgres_changes', { event: '*', schema: 'public', table: ARTICLES }, () => {
        if (mounted) fetchArticles()
      })
      .subscribe()

    return () => {
      mounted = false
      channel.unsubscribe().catch(() => {})
      db.removeChannel(channel).catch(() => {})
    }
  }, [statusFilter])

  async function createArticle({
    title, excerpt, image, category,
    authors = [], writers = [], editors = [], copyEditors = [], artists = [],
    driveDocUrl = '', googleDocId = '', googleDocLink = '',
    status = 'Draft', authorEmail = ''
  }) {
    if (!db) return null
    const finalWriters = writers.length ? writers : authors
    const rowData = {
      title,
      excerpt,
      image: image || '',
      category: category || 'General',
      writers: finalWriters,
      editors,
      copy_editors: copyEditors,
      artists,
      drive_doc_url: driveDocUrl,
      google_doc_id: googleDocId || '',
      google_doc_link: googleDocLink || driveDocUrl || '',
      author_email: authorEmail || '',
      views: 0,
      status,
      word_count: 0,
      checklist_enabled: false,
      checklist: [],
      published_at: NOW(),
      sheets_sync_status: 'pending',
    }

    const { data, error: err } = await db.from(ARTICLES).insert(rowData).select().single()
    if (err) { articleLogger.error('Failed to create article', err); return null }

    const articleWithId = toArticle(data)

    let syncStatus = { success: true, error: null }
    try {
      await retryAsync(() => googleSheetsService.syncArticleToSheet(articleWithId), 3, 1000)
      await db.from(ARTICLES).update({ sheets_sync_status: 'synced' }).eq('id', data.id)
    } catch (syncErr) {
      syncStatus = { success: false, error: syncErr.message }
      articleLogger.error('Failed to sync to Sheets', syncErr)
      await db.from(ARTICLES).update({
        sheets_sync_status: 'failed',
        sheets_sync_error: syncErr.message || 'Unknown error',
      }).eq('id', data.id).catch(() => {})
    }

    return { article: articleWithId, syncStatus }
  }

  async function updateArticle(id, updates) {
    if (!db) return { success: false, error: 'Database not initialized' }

    const rowUpdates = { ...toRow(updates), updated_at: NOW(), sheets_sync_status: 'pending' }
    const { error: err } = await db.from(ARTICLES).update(rowUpdates).eq('id', id)
    if (err) return { success: false, error: err.message }

    let syncStatus = { success: true, error: null }
    try {
      const article = await getArticle(id)
      if (article) {
        await retryAsync(() => googleSheetsService.syncArticleToSheet(article), 3, 1000)
        await db.from(ARTICLES).update({ sheets_sync_status: 'synced' }).eq('id', id).catch(() => {})
      }
    } catch (syncErr) {
      syncStatus = { success: false, error: syncErr.message }
      await db.from(ARTICLES).update({ sheets_sync_status: 'failed' }).eq('id', id).catch(() => {})
    }

    return syncStatus
  }

  async function removeArticle(id) {
    if (!db) return
    await db.from(ARTICLES).delete().eq('id', id)
  }

  async function incrementViews(id) {
    if (!db) return
    // Use atomic RPC if available, otherwise fetch-then-update
    const { error } = await db.rpc('increment_views', { article_id: id })
    if (error) {
      // Fallback: fetch then update
      const { data } = await db.from(ARTICLES).select('views').eq('id', id).single()
      if (data) await db.from(ARTICLES).update({ views: (data.views || 0) + 1 }).eq('id', id)
    }
  }

  async function getArticle(id) {
    if (!db) return null
    const { data, error: err } = await db.from(ARTICLES).select('*').eq('id', id).maybeSingle()
    if (err) return null
    return toArticle(data)
  }

  async function setStatus(id, status) {
    if (!db) return
    await db.from(ARTICLES).update({ status, updated_at: NOW() }).eq('id', id)
  }

  async function setWordCount(id, wordCount) {
    if (!db) return
    await db.from(ARTICLES).update({ word_count: Number(wordCount) || 0, updated_at: NOW() }).eq('id', id)
  }

  async function setChecklistEnabled(id, enabled) {
    if (!db) return
    await db.from(ARTICLES).update({ checklist_enabled: !!enabled, updated_at: NOW() }).eq('id', id)
  }

  async function setChecklist(id, items) {
    if (!db) return
    await db.from(ARTICLES).update({ checklist: items, updated_at: NOW() }).eq('id', id)
  }

  async function toggleChecklistItem(id, index, done) {
    if (!db) return
    const current = await getArticle(id)
    const items = Array.isArray(current?.checklist) ? [...current.checklist] : []
    if (items[index]) items[index] = { ...items[index], done }
    await setChecklist(id, items)
  }

  async function submitArticle(id, submitterEmail) {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    await db.from(ARTICLES).update({
      status: 'Submitted',
      submitted_at: NOW(),
      submitted_by: submitterEmail,
      updated_at: NOW(),
    }).eq('id', id)

    const editorEmails = article.editors || []
    const notifications = editorEmails.map(recipientEmail => ({
      type: 'submission',
      title: 'New Article Submitted',
      message: `"${article.title}" has been submitted for review by ${submitterEmail}`,
      recipient_email: recipientEmail,
      article_id: id,
      doc_url: article.googleDocLink || '',
      read: false,
      created_at: NOW(),
    }))
    if (notifications.length) await db.from('notifications').insert(notifications)
  }

  async function approveArticle(id, approverEmail) {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    await db.from(ARTICLES).update({
      status: 'Published',
      published_at: NOW(),
      approved_by: approverEmail,
      updated_at: NOW(),
    }).eq('id', id)

    const writerEmails = [...(article.writers || []), article.authorEmail].filter(Boolean)
    const notifications = writerEmails.map(recipientEmail => ({
      type: 'approval',
      title: 'Article Approved',
      message: `Your article "${article.title}" has been approved and published!`,
      recipient_email: recipientEmail,
      article_id: id,
      doc_url: article.googleDocLink || '',
      read: false,
      created_at: NOW(),
    }))
    if (notifications.length) await db.from('notifications').insert(notifications)
  }

  async function rejectArticle(id, rejectorEmail, reason = '') {
    if (!db) return
    const article = await getArticle(id)
    if (!article) throw new Error('Article not found')

    await db.from(ARTICLES).update({
      status: 'Revision Requested',
      rejected_at: NOW(),
      rejected_by: rejectorEmail,
      rejection_reason: reason,
      updated_at: NOW(),
    }).eq('id', id)

    const writerEmails = [...(article.writers || []), article.authorEmail].filter(Boolean)
    const message = reason
      ? `Your article "${article.title}" needs revisions: ${reason}`
      : `Your article "${article.title}" has been sent back for revisions.`
    const notifications = writerEmails.map(recipientEmail => ({
      type: 'revision_requested',
      title: 'Revision Requested',
      message,
      recipient_email: recipientEmail,
      article_id: id,
      doc_url: article.googleDocLink || '',
      read: false,
      created_at: NOW(),
    }))
    if (notifications.length) await db.from('notifications').insert(notifications)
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
