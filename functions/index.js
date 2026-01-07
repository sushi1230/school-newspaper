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


