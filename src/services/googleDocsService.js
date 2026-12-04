// Google Docs Integration Service
// Calls Cloud Functions (service account, correct Drive/Docs scopes) first,
// then falls back to direct REST API if the user has a Drive-scoped token,
// then falls back to mock data for development.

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

// ─── Cloud Function caller ────────────────────────────────────────────────────
// Cloud Functions use a service account with the proper Drive/Docs/Sheets scopes.
// This is the correct approach — Firebase's signInWithGoogle only grants
// openid/email/profile scopes, NOT Drive or Docs write access.

let _fns = null
async function callFunction(name, data) {
  try {
    if (!_fns) {
      const { app } = await import('../firebase')
      if (!app) return null
      const { getFunctions } = await import('firebase/functions')
      _fns = getFunctions(app)
    }
    const { httpsCallable } = await import('firebase/functions')
    const fn = httpsCallable(_fns, name)
    const result = await fn(data)
    return result.data
  } catch (err) {
    docsLogger.warn(`Cloud Function "${name}" unavailable:`, err.message)
    return null
  }
}

// ─── REST helpers (fallback only) ────────────────────────────────────────────

async function gFetch(url, options = {}) {
  const token = getGoogleAccessToken()
  if (!token) throw new Error('No Google access token.')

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
    throw new Error('Google session expired.')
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
   * Order: Cloud Function → direct API → mock
   */
  async createArticleDoc(title) {
    // 1. Cloud Function (service account — no user token needed)
    const cfResult = await callFunction('createArticleDoc', { title })
    if (cfResult?.docId) {
      docsLogger.info('Doc created via Cloud Function:', cfResult.docId)
      return cfResult
    }

    // 2. Direct REST API via Drive (creates a Google Doc in the user's Drive)
    const token = getGoogleAccessToken()
    if (token) {
      try {
        // Create doc in root first (always succeeds if token is valid)
        const file = await gFetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
          method: 'POST',
          body: JSON.stringify({
            name: (title || 'Untitled').slice(0, 120),
            mimeType: 'application/vnd.google-apps.document',
          })
        })
        const docId = file.id
        // Optionally move into shared folder — silently skip if no access
        if (DRIVE_FOLDER_ID) {
          await gFetch(
            `https://www.googleapis.com/drive/v3/files/${docId}?addParents=${DRIVE_FOLDER_ID}&fields=id`,
            { method: 'PATCH', body: JSON.stringify({}) }
          ).catch(() => {})
        }
        return { docId, link: file.webViewLink || `https://docs.google.com/document/d/${docId}/edit` }
      } catch (err) {
        docsLogger.warn('Direct Drive API failed:', err.message)
      }
    }

    // 3. No auth available — return null so caller can save the article without a fake link
    docsLogger.warn('No Google auth token and no Cloud Functions — article will be saved without a linked doc.')
    await delay(400)
    return { docId: null, link: null }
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
      return { title: doc.title, content: doc.body, revisionId: doc.revisionId }
    } catch (err) {
      docsLogger.warn('getDocContent failed:', err.message)
      return { title: '', content: null, revisionId: null }
    }
  }

  /**
   * Sync a Google Doc's content into a Firestore article record.
   * Returns { success, title }.
   * Order: Cloud Function (preserves rich HTML) → client-side → mock
   */
  async syncDocToArticle(docId, articleId) {
    // 1. Cloud Function (preserves bold/italic/headings as HTML)
    if (articleId) {
      const cfResult = await callFunction('syncDocToArticle', { docId, articleId })
      if (cfResult?.success) {
        docsLogger.info('Doc synced via Cloud Function:', cfResult.title)
        return cfResult
      }
    }

    // 2. Client-side fallback (plain text only)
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
   * Order: Cloud Function → direct API → mock
   */
  async shareDoc(docId, email, role = 'writer') {
    // 1. Cloud Function
    const cfResult = await callFunction('shareDoc', { docId, email, role })
    if (cfResult?.success) return cfResult

    // 2. Direct API
    const token = getGoogleAccessToken()
    if (token) {
      try {
        await gFetch(`https://www.googleapis.com/drive/v3/files/${docId}/permissions`, {
          method: 'POST',
          body: JSON.stringify({ type: 'user', role, emailAddress: email })
        })
        return { success: true, message: `Shared with ${email} as ${role}` }
      } catch (err) {
        docsLogger.warn('shareDoc direct API failed:', err.message)
      }
    }

    // 3. Mock
    await delay(700)
    return { success: true, message: `Shared with ${email} as ${role} (mock)` }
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
   * Watch a doc for changes via Cloud Function.
   */
  async watchDocument(docId, articleId) {
    const result = await callFunction('watchDocument', { docId, articleId })
    if (result) return result
    await delay(200)
    return { success: true, message: 'Document watch recorded' }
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
