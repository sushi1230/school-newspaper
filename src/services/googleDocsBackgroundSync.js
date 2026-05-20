/**
 * Google Docs Background Sync Service (Client-Side Workaround)
 *
 * This service provides background syncing functionality WITHOUT requiring
 * Firebase Cloud Functions (Blaze plan). It runs in the browser and provides:
 *
 * - Automatic periodic syncing of Google Docs to Firestore
 * - Document change detection
 * - Notification system
 * - Background polling when user is active
 *
 * Usage:
 *   import { startBackgroundSync, stopBackgroundSync } from './googleDocsBackgroundSync'
 *   startBackgroundSync()  // Start when user signs in
 *   stopBackgroundSync()   // Stop when user signs out
 */

import googleDocsService from './googleDocsService'
import { db } from '../api/firebase'
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore'
import { docsLogger } from '../utils/logger'

class GoogleDocsBackgroundSyncService {
  constructor() {
    this.syncInterval = null
    this.isRunning = false
    this.syncIntervalMinutes = 5 // Sync every 5 minutes
    this.documentsToWatch = new Map() // docId -> articleId
  }

  /**
   * Start background syncing for all articles with linked Google Docs
   */
  start() {
    if (this.isRunning) {
      docsLogger.info('Background sync already running')
      return
    }

    docsLogger.info(`Starting background sync (every ${this.syncIntervalMinutes} minutes)`)
    this.isRunning = true

    // Run initial sync
    this.syncAllDocuments()

    // Set up periodic syncing
    this.syncInterval = setInterval(() => {
      this.syncAllDocuments()
    }, this.syncIntervalMinutes * 60 * 1000)

    // Listen for visibility changes to pause/resume when tab is hidden
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this))
  }

  /**
   * Stop background syncing
   */
  stop() {
    if (!this.isRunning) return

    docsLogger.info('Stopping background sync')
    this.isRunning = false

    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }

    document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this))
    this.documentsToWatch.clear()
  }

  /**
   * Handle tab visibility changes - pause syncing when tab is hidden
   */
  handleVisibilityChange() {
    if (document.hidden) {
      docsLogger.info('Tab hidden - pausing sync')
      if (this.syncInterval) {
        clearInterval(this.syncInterval)
        this.syncInterval = null
      }
    } else {
      docsLogger.info('Tab visible - resuming sync')
      if (this.isRunning && !this.syncInterval) {
        this.syncInterval = setInterval(() => {
          this.syncAllDocuments()
        }, this.syncIntervalMinutes * 60 * 1000)
      }
    }
  }

  /**
   * Sync all documents that have Google Docs linked
   */
  async syncAllDocuments() {
    if (!db) {
      docsLogger.warn('Firestore not available - skipping sync')
      return
    }

    try {
      docsLogger.info('Starting sync cycle...')

      // Query for all articles with Google Docs that are in draft or review status
      const articlesRef = collection(db, 'articles')
      const q = query(
        articlesRef,
        where('googleDocId', '!=', null)
      )

      const snapshot = await getDocs(q)
      const articlesToSync = []

      snapshot.forEach(docSnap => {
        const article = docSnap.data()
        if (article.googleDocId && (article.status === 'draft' || article.status === 'in_review')) {
          articlesToSync.push({
            id: docSnap.id,
            googleDocId: article.googleDocId,
            title: article.title
          })
        }
      })

      docsLogger.info(`Found ${articlesToSync.length} documents to sync`)

      // Sync each document
      let successCount = 0
      let errorCount = 0

      for (const article of articlesToSync) {
        try {
          const result = await googleDocsService.syncDocToArticle(article.googleDocId, article.id)
          if (result.success) {
            successCount++
            docsLogger.info(`✓ Synced: ${article.title}`)
          } else {
            errorCount++
            docsLogger.warn(`✗ Failed: ${article.title}`)
          }

          // Add small delay between syncs to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500))
        } catch (error) {
          errorCount++
          docsLogger.error(`Error syncing ${article.title}:`, error)
        }
      }

      docsLogger.info(`Sync cycle complete: ${successCount} success, ${errorCount} errors`)

      // Show notification to user if there were updates
      if (successCount > 0) {
        this.showNotification(`Synced ${successCount} document(s) from Google Docs`)
      }

    } catch (error) {
      docsLogger.error('Error during sync cycle:', error)
    }
  }

  /**
   * Sync a specific document immediately
   */
  async syncDocument(googleDocId, articleId) {
    try {
      docsLogger.info(`Manual sync requested for article ${articleId}`)
      const result = await googleDocsService.syncDocToArticle(googleDocId, articleId)

      if (result.success) {
        this.showNotification(`Synced: ${result.title}`, 'success')
        return true
      } else {
        this.showNotification('Sync failed', 'error')
        return false
      }
    } catch (error) {
      docsLogger.error('Error syncing document:', error)
      this.showNotification('Sync error: ' + error.message, 'error')
      return false
    }
  }

  /**
   * Watch a specific document for changes (add to sync list)
   */
  watchDocument(googleDocId, articleId) {
    this.documentsToWatch.set(googleDocId, articleId)
    docsLogger.info(`Now watching document ${googleDocId} for article ${articleId}`)
  }

  /**
   * Stop watching a document
   */
  unwatchDocument(googleDocId) {
    this.documentsToWatch.delete(googleDocId)
    docsLogger.info(`Stopped watching document ${googleDocId}`)
  }

  /**
   * Show browser notification (requires permission)
   */
  async showNotification(message, type = 'info') {
    // Try to use browser notifications if available
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('The Headlight - Google Docs', {
        body: message,
        icon: '/favicon.ico'
      })
    } else {
      // Fallback to console log and potentially a toast notification
      docsLogger.info(`Notification: ${message}`)

      // Dispatch custom event that UI components can listen to
      window.dispatchEvent(new CustomEvent('google-docs-notification', {
        detail: { message, type }
      }))
    }
  }

  /**
   * Request notification permission from user
   */
  async requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission()
      docsLogger.info(`Notification permission: ${permission}`)
      return permission === 'granted'
    }
    return Notification.permission === 'granted'
  }

  /**
   * Get sync status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      syncIntervalMinutes: this.syncIntervalMinutes,
      documentsWatched: this.documentsToWatch.size,
      nextSyncIn: this.syncInterval ? 'Active' : 'Paused'
    }
  }

  /**
   * Update sync interval
   */
  setSyncInterval(minutes) {
    this.syncIntervalMinutes = minutes
    if (this.isRunning) {
      this.stop()
      this.start()
    }
    docsLogger.info(`Sync interval updated to ${minutes} minutes`)
  }
}

// Export singleton instance
const backgroundSyncService = new GoogleDocsBackgroundSyncService()

export default backgroundSyncService

// Convenience exports
export const startBackgroundSync = () => backgroundSyncService.start()
export const stopBackgroundSync = () => backgroundSyncService.stop()
export const syncDocumentNow = (docId, articleId) => backgroundSyncService.syncDocument(docId, articleId)
export const watchDocument = (docId, articleId) => backgroundSyncService.watchDocument(docId, articleId)
export const getSyncStatus = () => backgroundSyncService.getStatus()
