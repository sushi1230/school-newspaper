import * as functions from 'firebase-functions'
import admin from 'firebase-admin'
import { google } from 'googleapis'

admin.initializeApp()

// Creates a Google Doc in a Drive folder when an article is created.
// Expects: { title: string }
export const createArticleDoc = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }
  const title = (data?.title || 'Untitled').toString().slice(0, 120)

  // Service account must have Drive API enabled and delegated access/permissions.
  // Provide these env vars via `firebase functions:config:set` or secret manager.
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  const driveFolderId = process.env.DRIVE_FOLDER_ID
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

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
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

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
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

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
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

    // Extract text content from document
    let content = ''
    if (doc.data.body && doc.data.body.content) {
      for (const element of doc.data.body.content) {
        if (element.paragraph) {
          for (const textElement of element.paragraph.elements || []) {
            if (textElement.textRun) {
              content += textElement.textRun.content || ''
            }
          }
        }
      }
    }

    // Update Firestore article
    const db = admin.firestore()
    await db.collection('articles').doc(articleId).update({
      title: doc.data.title,
      content: content.trim(),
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

  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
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


