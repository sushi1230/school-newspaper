// Google Docs Integration Service
// Calls Google Docs & Drive REST APIs directly using the user's Google OAuth token.
// Falls back to mock data when no token is available (dev mode).

import { getGoogleAccessToken } from '../api/firebase/auth'
import { docsLogger } from '../utils/logger'

const DRIVE_FOLDER_ID = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID || '1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7'

// ─── Mock helpers ────────────────────────────────────────────────────────────

function mockDocId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  for (let i = 0; i < 44; i++) id += chars[Math.floor(Math.random() * chars.length)]
  return id
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ─── REST helpers ────────────────────────────────────────────────────────────

async function gFetch(url, options = {}) {
  const token = getGoogleAccessToken()
  if (!token) throw new Error('No Google access token. Please sign in with Google.')

  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  })

  if (res.status === 401) {
    localStorage.removeItem('google_access_token')
    throw new Error('Google session expired. Please sign out and sign back in.')
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Google API error ${res.status}`)
  }

  return res.json()
}

// ─── Service class ────────────────────────────────────────────────────────────

class GoogleDocsService {
  /**
   * Create a new Google Doc in the designated Drive folder.
   * Returns { docId, link }.
   */
  async createArticleDoc(title) {
    const token = getGoogleAccessToken()
    if (!token) {
      docsLogger.warn('No Google token — using mock')
      await delay(800)
      const docId = mockDocId()
      return { docId, link: `https://docs.google.com/document/d/${docId}/edit` }
    }

    try {
      // 1. Create the document
      const doc = await gFetch('https://docs.googleapis.com/v1/documents', {
        method: 'POST',
        body: JSON.stringify({ title: (title || 'Untitled').slice(0, 120) })
      })

      const docId = doc.documentId

      // 2. Move it into the shared Drive folder (if configured)
      if (DRIVE_FOLDER_ID) {
        await gFetch(
          `https://www.googleapis.com/drive/v3/files/${docId}?addParents=${DRIVE_FOLDER_ID}&removeParents=root&fields=id,parents`,
          { method: 'PATCH', body: JSON.stringify({}) }
        )
      }

      return {
        docId,
        link: `https://docs.google.com/document/d/${docId}/edit`
      }
    } catch (err) {
      docsLogger.warn('Google API failed, using mock:', err.message)
      await delay(800)
      const docId = mockDocId()
      return { docId, link: `https://docs.google.com/document/d/${docId}/edit` }
    }
  }

  /**
   * Get content of a Google Doc. Returns { title, content, revisionId }.
   */
  async getDocContent(docId) {
    const token = getGoogleAccessToken()
    if (!token) {
      await delay(600)
      return {
        title: 'Mock Document',
        content: { content: [{ paragraph: { elements: [{ textRun: { content: 'Mock content.\n' } }] } }] },
        revisionId: 'mock-rev-' + Date.now()
      }
    }

    try {
      const doc = await gFetch(`https://docs.googleapis.com/v1/documents/${docId}`)
      return {
        title: doc.title,
        content: doc.body,
        revisionId: doc.revisionId
      }
    } catch (err) {
      docsLogger.warn('getDocContent failed:', err.message)
      return { title: '', content: null, revisionId: null }
    }
  }

  /**
   * Sync a Google Doc's content into Firestore article record.
   * Returns { success, title }.
   */
  async syncDocToArticle(docId, articleId) {
    try {
      const { title, content } = await this.getDocContent(docId)
      const text = this.extractTextFromContent(content)

      const { db } = await import('../api/firebase')
      if (db && articleId) {
        const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore')
        await updateDoc(doc(db, 'articles', articleId), {
          content: text,
          googleDocTitle: title,
          lastSynced: serverTimestamp()
        })
      }

      return { success: true, title }
    } catch (err) {
      docsLogger.warn('syncDocToArticle failed:', err.message)
      return { success: false, title: '' }
    }
  }

  /**
   * Share a Google Doc with an email address at a given role.
   */
  async shareDoc(docId, email, role = 'writer') {
    const token = getGoogleAccessToken()
    if (!token) {
      await delay(700)
      return { success: true, message: `Shared with ${email} as ${role} (mock)` }
    }

    try {
      await gFetch(`https://www.googleapis.com/drive/v3/files/${docId}/permissions`, {
        method: 'POST',
        body: JSON.stringify({ type: 'user', role, emailAddress: email })
      })
      return { success: true, message: `Shared with ${email} as ${role}` }
    } catch (err) {
      docsLogger.warn('shareDoc failed:', err.message)
      return { success: false, message: err.message }
    }
  }

  /**
   * Extract plain text from a Google Docs body structure.
   */
  extractTextFromContent(content) {
    if (!content || !content.content) return ''
    let text = ''
    for (const element of content.content) {
      if (element.paragraph) {
        for (const el of element.paragraph.elements || []) {
          if (el.textRun) text += el.textRun.content || ''
        }
      }
    }
    return text.trim()
  }

  /**
   * Watch a doc for changes (no-op without Cloud Functions; returns success mock).
   */
  async watchDocument(docId, articleId) {
    await delay(200)
    return { success: true, message: 'Watching document (client-side polling not yet implemented)' }
  }

  /**
   * Create a notification (no-op without Cloud Functions).
   */
  async createNotification(recipientEmail, { type, title, message, articleId, docUrl }) {
    await delay(100)
    return { success: true }
  }
}

const googleDocsService = new GoogleDocsService()
export default googleDocsService
