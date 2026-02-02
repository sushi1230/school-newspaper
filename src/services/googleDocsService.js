// Google Docs Integration Service
// Wraps Firebase Cloud Functions for Google Docs operations

import { getFunctions, httpsCallable } from 'firebase/functions'
import { app } from '../firebase'

class GoogleDocsService {
  constructor() {
    this.functions = getFunctions(app)
  }

  /**
   * Create a new Google Doc in the designated Drive folder
   * @param {string} title - Title of the document
   * @returns {Promise<{docId: string, link: string}>}
   */
  async createArticleDoc(title) {
    try {
      const createDoc = httpsCallable(this.functions, 'createArticleDoc')
      const result = await createDoc({ title })
      return result.data
    } catch (error) {
      console.error('Error creating article doc:', error)
      throw this._formatError(error)
    }
  }

  /**
   * Get the content of a Google Doc
   * @param {string} docId - Document ID
   * @returns {Promise<{title: string, content: object, revisionId: string}>}
   */
  async getDocContent(docId) {
    try {
      const getDoc = httpsCallable(this.functions, 'getDocContent')
      const result = await getDoc({ docId })
      return result.data
    } catch (error) {
      console.error('Error getting doc content:', error)
      throw this._formatError(error)
    }
  }

  /**
   * Update Google Doc content using batch requests
   * @param {string} docId - Document ID
   * @param {Array} requests - Array of Google Docs API requests
   * @returns {Promise<{success: boolean, replies: Array}>}
   */
  async updateDocContent(docId, requests) {
    try {
      const updateDoc = httpsCallable(this.functions, 'updateDocContent')
      const result = await updateDoc({ docId, requests })
      return result.data
    } catch (error) {
      console.error('Error updating doc content:', error)
      throw this._formatError(error)
    }
  }

  /**
   * Sync Google Doc content to Firestore article
   * @param {string} docId - Document ID
   * @param {string} articleId - Firestore article ID
   * @returns {Promise<{success: boolean, title: string}>}
   */
  async syncDocToArticle(docId, articleId) {
    try {
      const syncDoc = httpsCallable(this.functions, 'syncDocToArticle')
      const result = await syncDoc({ docId, articleId })
      return result.data
    } catch (error) {
      console.error('Error syncing doc to article:', error)
      throw this._formatError(error)
    }
  }

  /**
   * Share Google Doc with a user
   * @param {string} docId - Document ID
   * @param {string} email - Email address to share with
   * @param {string} role - 'writer', 'commenter', or 'reader'
   * @returns {Promise<{success: boolean, message: string}>}
   */
  async shareDoc(docId, email, role = 'writer') {
    try {
      const share = httpsCallable(this.functions, 'shareDoc')
      const result = await share({ docId, email, role })
      return result.data
    } catch (error) {
      console.error('Error sharing doc:', error)
      throw this._formatError(error)
    }
  }

  /**
   * Extract plain text from Google Docs content structure
   * @param {object} content - Google Docs body content
   * @returns {string}
   */
  extractTextFromContent(content) {
    if (!content || !content.content) return ''

    let text = ''
    for (const element of content.content) {
      if (element.paragraph) {
        for (const textElement of element.paragraph.elements || []) {
          if (textElement.textRun) {
            text += textElement.textRun.content || ''
          }
        }
      }
    }
    return text.trim()
  }

  /**
   * Format Firebase Functions errors into user-friendly messages
   * @private
   */
  _formatError(error) {
    const errorMessages = {
      'unauthenticated': 'Please sign in to continue',
      'failed-precondition': 'Google Docs integration is not configured. Please contact administrator.',
      'not-found': 'Document not found or you don\'t have access',
      'invalid-argument': 'Invalid parameters provided',
      'permission-denied': 'You don\'t have permission to perform this action',
      'internal': 'An error occurred. Please try again.'
    }

    const message = errorMessages[error.code] || error.message || 'An unknown error occurred'
    return new Error(message)
  }
}

// Create singleton instance
const googleDocsService = new GoogleDocsService()

export default googleDocsService
