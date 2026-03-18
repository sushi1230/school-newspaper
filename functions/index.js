import * as functions from 'firebase-functions'
import admin from 'firebase-admin'
import { google } from 'googleapis'

admin.initializeApp()

/**
 * Get environment variable from either:
 * 1. process.env (Firebase Secrets or Cloud Run environment)
 * 2. functions.config() (legacy Firebase config)
 *
 * @param {string} path - Dot notation path (e.g., 'google.client_email')
 * @param {string} envName - Environment variable name (e.g., 'GOOGLE_CLIENT_EMAIL')
 * @returns {string|null} - The config value or null if not found
 */
function getConfig(path, envName) {
  // Try environment variable first (Firebase Secrets)
  if (process.env[envName]) {
    return process.env[envName]
  }

  // Fall back to functions.config() (legacy)
  try {
    const parts = path.split('.')
    let value = functions.config()
    for (const part of parts) {
      value = value?.[part]
    }
    return value || null
  } catch {
    return null
  }
}

/**
 * Safely converts a Firestore Timestamp to ISO string
 * @param {*} timestamp - Firestore Timestamp or other timestamp value
 * @param {string} fallback - Fallback value if timestamp is invalid
 * @returns {string} - ISO 8601 date string
 */
function toISOString(timestamp, fallback = '') {
  if (!timestamp) return fallback || new Date().toISOString()

  try {
    // Firestore Timestamp with toDate method
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      return timestamp.toDate().toISOString()
    }

    // Already a Date object
    if (timestamp instanceof Date) {
      return timestamp.toISOString()
    }

    // Try to parse as date
    const date = new Date(timestamp)
    if (!isNaN(date.getTime())) {
      return date.toISOString()
    }
  } catch (err) {
    console.warn('Failed to convert timestamp:', err)
  }

  return fallback || new Date().toISOString()
}

// Creates a Google Doc in a Drive folder when an article is created.
// Expects: { title: string }
export const createArticleDoc = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }
  const title = (data?.title || 'Untitled').toString().slice(0, 120)

  // Service account must have Drive API enabled and delegated access/permissions.
  // Provide these env vars via `firebase functions:config:set` or Firebase Secrets.
  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  const driveFolderId = getConfig('google.drive_folder_id', 'DRIVE_FOLDER_ID')
  if (!clientEmail || !privateKey || !driveFolderId) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials or folder id')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/drive'],
  })
  const drive = google.drive({ version: 'v3', auth: jwt })

  const file = await drive.files.create({
    requestBody: {
      name: title,
      mimeType: 'application/vnd.google-apps.document',
      parents: [driveFolderId],
    },
    fields: 'id, webViewLink',
  })

  return { docId: file.data.id, link: file.data.webViewLink }
})

// Get Google Doc content
export const getDocContent = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { docId } = data
  if (!docId) {
    throw new functions.https.HttpsError('invalid-argument', 'Document ID required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: [
      'https://www.googleapis.com/auth/documents.readonly',
      'https://www.googleapis.com/auth/drive.readonly'
    ],
  })

  const docs = google.docs({ version: 'v1', auth: jwt })

  try {
    const doc = await docs.documents.get({ documentId: docId })
    return {
      title: doc.data.title,
      content: doc.data.body,
      revisionId: doc.data.revisionId
    }
  } catch (error) {
    throw new functions.https.HttpsError('not-found', `Document not found: ${error.message}`)
  }
})

// Update Google Doc content
export const updateDocContent = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { docId, requests } = data
  if (!docId || !requests) {
    throw new functions.https.HttpsError('invalid-argument', 'Document ID and requests required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/documents'],
  })

  const docs = google.docs({ version: 'v1', auth: jwt })

  try {
    const result = await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: { requests }
    })
    return { success: true, replies: result.data.replies }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to update document: ${error.message}`)
  }
})

// Sync Google Doc to Firestore article
export const syncDocToArticle = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { docId, articleId } = data
  if (!docId || !articleId) {
    throw new functions.https.HttpsError('invalid-argument', 'Document ID and Article ID required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/documents.readonly'],
  })

  const docs = google.docs({ version: 'v1', auth: jwt })

  try {
    // Get document content
    const doc = await docs.documents.get({ documentId: docId })

    // Extract content with formatting from document
    let htmlContent = ''
    let plainContent = ''

    if (doc.data.body && doc.data.body.content) {
      for (const element of doc.data.body.content) {
        if (element.paragraph) {
          const style = element.paragraph.paragraphStyle
          const namedStyleType = style?.namedStyleType

          // Determine HTML tag based on paragraph style
          let openTag = '<p>'
          let closeTag = '</p>'

          if (namedStyleType === 'HEADING_1') {
            openTag = '<h1>'
            closeTag = '</h1>'
          } else if (namedStyleType === 'HEADING_2') {
            openTag = '<h2>'
            closeTag = '</h2>'
          } else if (namedStyleType === 'HEADING_3') {
            openTag = '<h3>'
            closeTag = '</h3>'
          }

          let paragraphHtml = ''
          let paragraphText = ''

          for (const textElement of element.paragraph.elements || []) {
            if (textElement.textRun) {
              const text = textElement.textRun.content || ''
              const textStyle = textElement.textRun.textStyle || {}

              let styledText = text

              // Apply formatting
              if (textStyle.bold) {
                styledText = `<strong>${styledText}</strong>`
              }
              if (textStyle.italic) {
                styledText = `<em>${styledText}</em>`
              }
              if (textStyle.underline) {
                styledText = `<u>${styledText}</u>`
              }
              if (textStyle.link) {
                styledText = `<a href="${textStyle.link.url}">${styledText}</a>`
              }

              paragraphHtml += styledText
              paragraphText += text
            }
          }

          htmlContent += openTag + paragraphHtml + closeTag + '\n'
          plainContent += paragraphText
        }
      }
    }

    // Update Firestore article
    const db = admin.firestore()
    await db.collection('articles').doc(articleId).update({
      title: doc.data.title,
      content: plainContent.trim(), // Plain text for backwards compatibility
      contentHtml: htmlContent.trim(), // Rich HTML content
      googleDocId: docId,
      lastSynced: admin.firestore.FieldValue.serverTimestamp(),
      syncedBy: context.auth.uid
    })

    return { success: true, title: doc.data.title }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to sync document: ${error.message}`)
  }
})

// Share Google Doc with user
export const shareDoc = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { docId, email, role = 'writer' } = data
  if (!docId || !email) {
    throw new functions.https.HttpsError('invalid-argument', 'Document ID and email required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/drive'],
  })

  const drive = google.drive({ version: 'v3', auth: jwt })

  try {
    await drive.permissions.create({
      fileId: docId,
      requestBody: {
        type: 'user',
        role: role, // writer, commenter, or reader
        emailAddress: email,
      },
      sendNotificationEmail: true
    })

    return { success: true, message: `Shared with ${email}` }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to share document: ${error.message}`)
  }
})

// Track article views with efficient batching
export const trackArticleView = functions.https.onCall(async (data, context) => {
  const { articleId } = data
  if (!articleId) {
    throw new functions.https.HttpsError('invalid-argument', 'Article ID required')
  }

  const db = admin.firestore()
  const articleRef = db.collection('articles').doc(articleId)

  // Use Firestore transaction to increment view count
  await db.runTransaction(async (transaction) => {
    const articleDoc = await transaction.get(articleRef)
    if (!articleDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Article not found')
    }

    const currentViews = articleDoc.data().views || 0
    transaction.update(articleRef, {
      views: currentViews + 1,
      lastViewed: admin.firestore.FieldValue.serverTimestamp()
    })
  })

  return { success: true }
})

// Add comment to article
export const addComment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { articleId, content } = data
  if (!articleId || !content) {
    throw new functions.https.HttpsError('invalid-argument', 'Article ID and content required')
  }

  const db = admin.firestore()
  const commentRef = await db.collection('comments').add({
    articleId,
    content: content.toString().slice(0, 1000),
    authorId: context.auth.uid,
    authorEmail: context.auth.token.email || 'anonymous',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    approved: false, // Requires moderation
    likes: 0
  })

  return { commentId: commentRef.id, success: true }
})

// User role management - Set default role on user creation
export const onUserCreate = functions.auth.user().onCreate(async (user) => {
  const db = admin.firestore()

  // Create user document in Firestore with default role
  await db.collection('users').doc(user.uid).set({
    email: user.email,
    displayName: user.displayName || '',
    photoURL: user.photoURL || '',
    role: 'reader', // Default role
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    lastLogin: admin.firestore.FieldValue.serverTimestamp()
  })

  // Set custom claim for role-based access
  await admin.auth().setCustomUserClaims(user.uid, { role: 'reader' })

  return null
})

// Update user role - Only admins can call this
export const updateUserRole = functions.https.onCall(async (data, context) => {
  // Check if caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  // Check if caller is admin
  const callerRole = context.auth.token.role
  if (callerRole !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can update user roles')
  }

  const { uid, role } = data
  const validRoles = ['reader', 'writer', 'editor', 'admin']

  if (!uid || !role) {
    throw new functions.https.HttpsError('invalid-argument', 'User ID and role required')
  }

  if (!validRoles.includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', `Role must be one of: ${validRoles.join(', ')}`)
  }

  const db = admin.firestore()

  try {
    // Update Firestore user document
    await db.collection('users').doc(uid).update({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedBy: context.auth.uid
    })

    // Update custom claims
    await admin.auth().setCustomUserClaims(uid, { role })

    return { success: true, uid, role }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to update role: ${error.message}`)
  }
})

// Get user role
export const getUserRole = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { uid } = data
  const targetUid = uid || context.auth.uid

  const db = admin.firestore()
  const userDoc = await db.collection('users').doc(targetUid).get()

  if (!userDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'User not found')
  }

  return { role: userDoc.data().role, email: userDoc.data().email }
})

// List all users with roles (admin only)
export const listUsers = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  if (context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can list users')
  }

  const db = admin.firestore()
  const usersSnapshot = await db.collection('users').get()

  const users = []
  usersSnapshot.forEach(doc => {
    users.push({
      uid: doc.id,
      ...doc.data()
    })
  })

  return { users }
})

// Daily analytics aggregation (scheduled function)
export const aggregateDailyAnalytics = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async (context) => {
    const db = admin.firestore()
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)

    // Get all articles
    const articlesSnapshot = await db.collection('articles').get()

    let totalViews = 0
    const topArticles = []

    articlesSnapshot.forEach(doc => {
      const data = doc.data()
      const views = data.views || 0
      totalViews += views
      topArticles.push({ id: doc.id, title: data.title, views })
    })

    // Sort and get top 10
    topArticles.sort((a, b) => b.views - a.views)
    const top10 = topArticles.slice(0, 10)

    // Save daily stats
    await db.collection('analytics').doc(yesterday.toISOString().split('T')[0]).set({
      date: yesterday,
      totalViews,
      totalArticles: articlesSnapshot.size,
      topArticles: top10,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    })

    return null
  })

// Watch a Google Doc for changes
export const watchDocument = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { docId, articleId } = data
  if (!docId) {
    throw new functions.https.HttpsError('invalid-argument', 'Document ID required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  if (!clientEmail || !privateKey) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Drive credentials')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  })

  const drive = google.drive({ version: 'v3', auth: jwt })

  try {
    // Store document watch info in Firestore
    const db = admin.firestore()
    await db.collection('documentWatches').doc(docId).set({
      docId,
      articleId: articleId || null,
      watchedBy: context.auth.uid,
      lastChecked: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    })

    return { success: true, message: 'Document watch set up' }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to watch document: ${error.message}`)
  }
})

// Check for document changes (scheduled every 5 minutes)
export const checkDocumentChanges = functions.pubsub
  .schedule('every 5 minutes')
  .onRun(async (context) => {
    const db = admin.firestore()

    const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
    const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
    if (!clientEmail || !privateKey) {
      console.warn('Missing Drive credentials, skipping document check')
      return null
    }

    const jwt = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ['https://www.googleapis.com/auth/documents.readonly'],
    })

    const docs = google.docs({ version: 'v1', auth: jwt })

    try {
      // Get all watched documents
      const watchesSnapshot = await db.collection('documentWatches').get()

      for (const watchDoc of watchesSnapshot.docs) {
        const watchData = watchDoc.data()
        const { docId, articleId, lastChecked } = watchData

        try {
          // Get current document revision
          const doc = await docs.documents.get({ documentId: docId })
          const currentRevisionId = doc.data.revisionId

          // Get article data to check last known revision
          if (articleId) {
            const articleRef = db.collection('articles').doc(articleId)
            const articleDoc = await articleRef.get()

            if (articleDoc.exists) {
              const articleData = articleDoc.data()
              const lastKnownRevision = articleData.lastKnownRevision || null

              // If revision changed, document was edited
              if (lastKnownRevision && lastKnownRevision !== currentRevisionId) {
                // Create notification for document owner and editors
                const authorEmail = articleData.authorEmail || null
                const assignedEditorEmail = articleData.editorEmail || null

                const notificationPromises = []

                // Notify author
                if (authorEmail) {
                  notificationPromises.push(
                    db.collection('notifications').add({
                      type: 'doc_edit',
                      title: 'Document Updated',
                      message: `"${articleData.title}" has been edited`,
                      recipientEmail: authorEmail,
                      articleId,
                      googleDocId: docId,
                      docUrl: `https://docs.google.com/document/d/${docId}/edit`,
                      read: false,
                      createdAt: admin.firestore.FieldValue.serverTimestamp()
                    })
                  )
                }

                // Notify editor
                if (assignedEditorEmail && assignedEditorEmail !== authorEmail) {
                  notificationPromises.push(
                    db.collection('notifications').add({
                      type: 'doc_edit',
                      title: 'Document Updated',
                      message: `"${articleData.title}" has been edited`,
                      recipientEmail: assignedEditorEmail,
                      articleId,
                      googleDocId: docId,
                      docUrl: `https://docs.google.com/document/d/${docId}/edit`,
                      read: false,
                      createdAt: admin.firestore.FieldValue.serverTimestamp()
                    })
                  )
                }

                await Promise.all(notificationPromises)

                // Update article with new revision ID
                await articleRef.update({
                  lastKnownRevision: currentRevisionId,
                  lastEditDetected: admin.firestore.FieldValue.serverTimestamp()
                })
              } else if (!lastKnownRevision) {
                // First time checking, just store the revision
                await articleRef.update({
                  lastKnownRevision: currentRevisionId
                })
              }
            }
          }

          // Update last checked time
          await db.collection('documentWatches').doc(docId).update({
            lastChecked: admin.firestore.FieldValue.serverTimestamp()
          })
        } catch (error) {
          console.error(`Error checking document ${docId}:`, error.message)
        }
      }

      return null
    } catch (error) {
      console.error('Error in checkDocumentChanges:', error)
      return null
    }
  })

// Create notification (callable from client)
export const createNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { recipientEmail, type, title, message, articleId, docUrl } = data

  if (!recipientEmail || !type || !title || !message) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields')
  }

  const db = admin.firestore()

  try {
    const notificationRef = await db.collection('notifications').add({
      type,
      title,
      message,
      recipientEmail,
      articleId: articleId || null,
      docUrl: docUrl || null,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: context.auth.uid
    })

    return { success: true, notificationId: notificationRef.id }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to create notification: ${error.message}`)
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GOOGLE SHEETS INTEGRATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sync article to Google Sheets
 * Creates or updates a row with article tracking information
 */
export const syncArticleToSheet = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { article } = data
  if (!article) {
    throw new functions.https.HttpsError('invalid-argument', 'Article data required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  const spreadsheetId = getConfig('google.spreadsheet_id', 'ARTICLES_SPREADSHEET_ID')

  if (!clientEmail || !privateKey || !spreadsheetId) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Sheets credentials or spreadsheet ID')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth: jwt })

  try {
    // Check if article already exists in sheet
    const getResponse = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Articles!A:A', // Get all article IDs from column A
    })

    const existingRows = getResponse.data.values || []
    const articleIndex = existingRows.findIndex(row => row[0] === article.id)

    // Prepare row data
    const rowData = [
      article.id,
      article.title || '',
      (article.writers || []).join(', '),
      (article.editors || []).join(', '),
      article.status || 'Draft',
      article.category || '',
      article.googleDocId || '',
      article.googleDocLink || '',
      toISOString(article.lastModified),
      toISOString(article.publishedAt, ''),
      article.views || 0
    ]

    if (articleIndex >= 0) {
      // Update existing row (add 2 to account for header row and 0-indexing)
      const rowNumber = articleIndex + 2
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `Articles!A${rowNumber}:K${rowNumber}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      })
    } else {
      // Append new row
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Articles!A:K',
        valueInputOption: 'RAW',
        requestBody: {
          values: [rowData]
        }
      })
    }

    return { success: true, message: 'Article synced to spreadsheet' }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to sync to sheet: ${error.message}`)
  }
})

/**
 * Bulk sync all articles to Google Sheets
 * Useful for initial setup or full refresh
 */
export const syncAllArticlesToSheet = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  if (context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can bulk sync')
  }

  const { articles } = data
  if (!articles || !Array.isArray(articles)) {
    throw new functions.https.HttpsError('invalid-argument', 'Articles array required')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  const spreadsheetId = getConfig('google.spreadsheet_id', 'ARTICLES_SPREADSHEET_ID')

  if (!clientEmail || !privateKey || !spreadsheetId) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Sheets credentials or spreadsheet ID')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth: jwt })

  try {
    // Clear existing data (except header)
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range: 'Articles!A2:K'
    })

    // Prepare all rows
    const rows = articles.map(article => [
      article.id,
      article.title || '',
      (article.writers || []).join(', '),
      (article.editors || []).join(', '),
      article.status || 'Draft',
      article.category || '',
      article.googleDocId || '',
      article.googleDocLink || '',
      toISOString(article.lastModified),
      toISOString(article.publishedAt, ''),
      article.views || 0
    ])

    // Batch update all rows
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Articles!A2:K',
      valueInputOption: 'RAW',
      requestBody: {
        values: rows
      }
    })

    return { success: true, synced: articles.length }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to bulk sync: ${error.message}`)
  }
})

/**
 * Get spreadsheet info
 * Returns the spreadsheet URL and metadata
 */
export const getSpreadsheetInfo = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const spreadsheetId = getConfig('google.spreadsheet_id', 'ARTICLES_SPREADSHEET_ID')

  if (!spreadsheetId) {
    throw new functions.https.HttpsError('failed-precondition', 'Spreadsheet ID not configured')
  }

  return {
    spreadsheetId,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetName: 'Articles'
  }
})

/**
 * Send email notification
 * Uses Gmail API or Nodemailer to send email notifications
 *
 * To use this function, configure email settings:
 * firebase functions:config:set email.user="your-email@gmail.com" email.pass="your-app-password"
 *
 * For Gmail:
 * 1. Enable 2FA on your Google account
 * 2. Generate an App Password: https://myaccount.google.com/apppasswords
 * 3. Use the App Password as email.pass
 */
export const sendEmailNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  const { to, subject, htmlBody, textBody } = data

  if (!to || !subject || (!htmlBody && !textBody)) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required email fields')
  }

  // Check if email credentials are configured
  const emailConfig = functions.config().email
  if (!emailConfig || !emailConfig.user || !emailConfig.pass) {
    console.warn('Email not configured, notification will only be sent in-app')
    return { success: true, message: 'Email config not set, in-app notification sent' }
  }

  try {
    // Dynamic import of nodemailer (install with: npm install nodemailer)
    const nodemailer = await import('nodemailer')

    // Create transporter
    const transporter = nodemailer.default.createTransport({
      service: 'gmail',
      auth: {
        user: emailConfig.user,
        pass: emailConfig.pass
      }
    })

    // Send email
    const mailOptions = {
      from: `The Headlight <${emailConfig.user}>`,
      to,
      subject,
      text: textBody || htmlBody,
      html: htmlBody || textBody
    }

    await transporter.sendMail(mailOptions)
    return { success: true, message: 'Email sent successfully' }
  } catch (error) {
    console.error('Failed to send email:', error)
    // Don't fail the notification completely if email fails
    return { success: false, error: error.message, message: 'Email failed but in-app notification sent' }
  }
})

/**
 * Firestore trigger: Send email when notification is created
 * Automatically sends email for important notifications
 */
export const onNotificationCreated = functions.firestore
  .document('notifications/{notificationId}')
  .onCreate(async (snap, context) => {
    const notification = snap.data()

    // Only send emails for certain notification types
    const emailTypes = ['submission', 'approval', 'revision_requested', 'deadline']
    if (!emailTypes.includes(notification.type)) {
      return null
    }

    // Check if email is configured
    const emailConfig = functions.config().email
    if (!emailConfig || !emailConfig.user || !emailConfig.pass) {
      console.warn('Email not configured, skipping email notification')
      return null
    }

    try {
      const nodemailer = await import('nodemailer')

      const transporter = nodemailer.default.createTransporter({
        service: 'gmail',
        auth: {
          user: emailConfig.user,
          pass: emailConfig.pass
        }
      })

      // Customize email content based on notification type
      let subject = notification.title
      let htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2c5f2d;">${notification.title}</h2>
          <p style="font-size: 16px; line-height: 1.6;">${notification.message}</p>
          ${notification.docUrl ? `
            <p>
              <a href="${notification.docUrl}"
                 style="display: inline-block; padding: 12px 24px; background-color: #2c5f2d;
                        color: white; text-decoration: none; border-radius: 4px; margin-top: 16px;">
                View Document
              </a>
            </p>
          ` : ''}
          <hr style="border: none; border-top: 1px solid #ddd; margin: 24px 0;">
          <p style="font-size: 14px; color: #666;">
            This is an automated notification from The Headlight CMS.
          </p>
        </div>
      `

      const mailOptions = {
        from: `The Headlight <${emailConfig.user}>`,
        to: notification.recipientEmail,
        subject,
        html: htmlBody
      }

      await transporter.sendMail(mailOptions)
      console.log(`Email sent to ${notification.recipientEmail} for ${notification.type}`)

      // Mark notification as emailed
      await snap.ref.update({
        emailSent: true,
        emailSentAt: admin.firestore.FieldValue.serverTimestamp()
      })

      return null
    } catch (error) {
      console.error('Failed to send notification email:', error)
      await snap.ref.update({
        emailSent: false,
        emailError: error.message
      })
      return null
    }
  })

/**
 * Initialize spreadsheet with headers
 * Sets up the spreadsheet structure on first use
 */
export const initializeArticlesSpreadsheet = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }

  if (context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Only admins can initialize spreadsheet')
  }

  const clientEmail = getConfig('google.client_email', 'GOOGLE_CLIENT_EMAIL')
  const privateKey = (getConfig('google.private_key', 'GOOGLE_PRIVATE_KEY') || '').replace(/\\n/g, '\n')
  const spreadsheetId = getConfig('google.spreadsheet_id', 'ARTICLES_SPREADSHEET_ID')

  if (!clientEmail || !privateKey || !spreadsheetId) {
    throw new functions.https.HttpsError('failed-precondition', 'Missing Sheets credentials or spreadsheet ID')
  }

  const jwt = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })

  const sheets = google.sheets({ version: 'v4', auth: jwt })

  try {
    // Set up header row
    const headers = [
      'Article ID',
      'Title',
      'Writers',
      'Editors',
      'Status',
      'Category',
      'Google Doc ID',
      'Google Doc Link',
      'Last Modified',
      'Published At',
      'Views'
    ]

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Articles!A1:K1',
      valueInputOption: 'RAW',
      requestBody: {
        values: [headers]
      }
    })

    // Format header row
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: 0,
                startRowIndex: 0,
                endRowIndex: 1
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.23, green: 0.52, blue: 0.31 },
                  textFormat: {
                    foregroundColor: { red: 1, green: 1, blue: 1 },
                    fontSize: 11,
                    bold: true
                  }
                }
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)'
            }
          },
          {
            updateSheetProperties: {
              properties: {
                sheetId: 0,
                gridProperties: {
                  frozenRowCount: 1
                }
              },
              fields: 'gridProperties.frozenRowCount'
            }
          }
        ]
      }
    })

    return { success: true, message: 'Spreadsheet initialized with headers' }
  } catch (error) {
    throw new functions.https.HttpsError('internal', `Failed to initialize spreadsheet: ${error.message}`)
  }
})


