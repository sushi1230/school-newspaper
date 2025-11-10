# Cloud Functions Setup Guide

This guide helps you set up **Firebase Cloud Functions** for tasks like creating Google Docs, sending emails, and automating workflows.

## Table of Contents
1. [Initial Setup](#initial-setup)
2. [Getting Service Account Key](#getting-service-account-key)
3. [Deploying Functions](#deploying-functions)
4. [Available Functions](#available-functions)

---

## Initial Setup

### Step 1: Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Step 2: Login to Firebase

```bash
firebase login
```

This opens a browser window - sign in with your Google account.

### Step 3: Initialize Functions (if not already done)

```bash
cd /Users/wfagan5911/school-newspaper
firebase init functions
```

When prompted:
- **Select your project**: Choose your `school-newspaper` project
- **Language**: Choose `JavaScript`
- **Use ESLint**: Yes (recommended)
- **Install dependencies**: Yes

---

## Getting Service Account Key

### Step 1: Go to Google Cloud Console

1. Visit [Google Cloud Console](https://console.cloud.google.com)
2. Make sure you're in your `school-newspaper` project
3. Go to **Service Accounts** (search in top bar)

### Step 2: Find Default Service Account

1. Click on the service account that ends with `@appspot.gserviceaccount.com`
2. Go to the **Keys** tab
3. Click **"Add Key"** → **"Create new key"**
4. Choose **JSON** format
5. Click **"Create"** - a JSON file downloads

### Step 3: Set Up Environment Variables

The downloaded JSON file contains all the credentials. You need to set these as environment variables for your Cloud Functions:

```bash
cd functions
```

Open the downloaded JSON file and find these values:
- `client_email` - the service account email
- `private_key` - the private key (keep this secret!)

Set them as environment variables:

```bash
firebase functions:secrets:set GOOGLE_CLIENT_EMAIL
# Paste: your_service_account@appspot.gserviceaccount.com

firebase functions:secrets:set GOOGLE_PRIVATE_KEY
# Paste: -----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
```

For the private key, make sure to include the newlines (they're represented as `\n`).

### Step 4: Set Drive Folder ID

Also set the Google Drive folder where documents will be created:

```bash
firebase functions:secrets:set DRIVE_FOLDER_ID
# Paste: your_folder_id_from_google_drive
```

---

## Deploying Functions

### Deploy All Functions

```bash
firebase deploy --only functions
```

### Deploy Specific Function

```bash
firebase deploy --only functions:createArticleDoc
```

### View Logs

```bash
firebase functions:log
```

---

## Available Functions

### 1. `createArticleDoc` - Create Google Doc

Creates a new Google Doc in your Drive folder for article writing.

**How to use in code:**

```javascript
import { getFunctions, httpsCallable } from 'firebase/functions'
import { app } from './firebase'

const fn = httpsCallable(getFunctions(app), 'createArticleDoc')

try {
  const result = await fn({
    title: 'My Article Title',
    templateText: 'Optional: Pre-filled template text'
  })
  console.log('Created doc:', result.data.documentId)
  console.log('Edit at:', result.data.documentUrl)
} catch (error) {
  console.error('Error creating doc:', error)
}
```

**Example in a React component:**

```jsx
import { useState } from 'react'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { app } from './firebase'

export function CreateDocButton() {
  const [loading, setLoading] = useState(false)

  const handleCreateDoc = async () => {
    setLoading(true)
    try {
      const fn = httpsCallable(getFunctions(app), 'createArticleDoc')
      const result = await fn({
        title: document.getElementById('docTitle').value
      })
      window.open(result.data.documentUrl, '_blank')
    } catch (error) {
      alert('Error: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <input id="docTitle" type="text" placeholder="Article title" />
      <button onClick={handleCreateDoc} disabled={loading}>
        {loading ? 'Creating...' : 'Create Google Doc'}
      </button>
    </>
  )
}
```

---

## Function Code Example

Here's an example Cloud Function for creating articles in Google Drive:

**`functions/index.js`:**

```javascript
const functions = require('firebase-functions')
const { google } = require('googleapis')
const admin = require('firebase-admin')

admin.initializeApp()

// Configure Google Drive API
const auth = new google.auth.JWT({
  email: process.env.GOOGLE_CLIENT_EMAIL,
  key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  scopes: ['https://www.googleapis.com/auth/drive']
})

const drive = google.drive({ version: 'v3', auth })

exports.createArticleDoc = functions.https.onCall(async (data) => {
  const { title, templateText = '' } = data

  try {
    // Create a new Google Doc
    const response = await drive.files.create({
      resource: {
        name: title,
        mimeType: 'application/vnd.google-apps.document',
        parents: [process.env.DRIVE_FOLDER_ID]
      },
      fields: 'id, webViewLink'
    })

    const docId = response.data.id
    const docUrl = response.data.webViewLink

    // If template text provided, add it to the document
    if (templateText) {
      const docs = google.docs({ version: 'v1', auth })
      await docs.documents.batchUpdate({
        documentId: docId,
        requestBody: {
          requests: [
            {
              insertText: {
                text: templateText,
                location: { index: 1 }
              }
            }
          ]
        }
      })
    }

    return {
      documentId: docId,
      documentUrl: docUrl,
      message: 'Document created successfully'
    }
  } catch (error) {
    console.error('Error creating document:', error)
    throw new functions.https.HttpsError('internal', error.message)
  }
})
```

---

## Sharing Documents with Team

To automatically share created documents with writers or editors:

```javascript
// In your Cloud Function:
await drive.permissions.create({
  fileId: docId,
  resource: {
    role: 'writer', // or 'reader', 'commenter'
    type: 'user',
    emailAddress: 'writer@example.com'
  }
})
```

Or share with a group:

```javascript
await drive.permissions.create({
  fileId: docId,
  resource: {
    role: 'writer',
    type: 'group',
    emailAddress: 'writers@theheadlight.edu'
  }
})
```

---

## Troubleshooting

### "Permission denied" Error
- Make sure you shared the Drive folder with the service account email
- Check that Google Drive API is enabled in Cloud Console
- Verify the DRIVE_FOLDER_ID is correct

### "Cannot read property 'key'" Error
- The GOOGLE_PRIVATE_KEY environment variable might not be set correctly
- The newlines might not be properly formatted
- Try again with: `firebase functions:secrets:set GOOGLE_PRIVATE_KEY`

### Function doesn't run
- Check the logs: `firebase functions:log`
- Make sure you've deployed: `firebase deploy --only functions`
- Check that all environment variables are set

### How to share the folder with service account

1. Get the service account email from the JSON file: `client_email`
2. In Google Drive, right-click the folder
3. Click **"Share"**
4. Paste the service account email
5. Give **"Editor"** permission
6. Uncheck **"Notify people"**
7. Click **"Share"**

---

## Next Steps

1. ✅ Install Firebase CLI
2. ✅ Get service account key
3. ✅ Set environment variables
4. ✅ Deploy functions
5. Use functions in your app!

---

**Your Cloud Functions are ready!** 🚀
