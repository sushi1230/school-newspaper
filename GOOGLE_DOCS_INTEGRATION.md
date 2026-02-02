# Google Docs Integration Guide

## Overview

The school newspaper now has comprehensive Google Docs integration for collaborative article editing. Writers and editors can create, edit, sync, and share Google Docs directly from the platform.

## Backend Functions

All Google Docs functions are implemented as Firebase Cloud Functions in `functions/index.js`.

### 1. Create Article Document

**Function**: `createArticleDoc`

Creates a new Google Doc in the designated Drive folder.

```javascript
const result = await functions().httpsCallable('createArticleDoc')({
  title: 'My Article Title'
});

// Returns: { docId: string, link: string }
```

**Required Environment Variables**:
- `GOOGLE_CLIENT_EMAIL` - Service account email
- `GOOGLE_PRIVATE_KEY` - Service account private key
- `DRIVE_FOLDER_ID` - Target folder ID in Google Drive

### 2. Get Document Content

**Function**: `getDocContent`

Retrieves the content of a Google Doc.

```javascript
const result = await functions().httpsCallable('getDocContent')({
  docId: 'document-id-here'
});

// Returns: { title: string, content: object, revisionId: string }
```

**Permissions**: Requires authentication

### 3. Update Document Content

**Function**: `updateDocContent`

Updates a Google Doc using batch requests.

```javascript
const result = await functions().httpsCallable('updateDocContent')({
  docId: 'document-id-here',
  requests: [
    {
      insertText: {
        location: { index: 1 },
        text: 'New content here'
      }
    }
  ]
});

// Returns: { success: true, replies: array }
```

**Permissions**: Requires authentication

### 4. Sync Document to Article

**Function**: `syncDocToArticle`

Syncs a Google Doc's content to a Firestore article document.

```javascript
const result = await functions().httpsCallable('syncDocToArticle')({
  docId: 'document-id-here',
  articleId: 'firestore-article-id'
});

// Returns: { success: true, title: string }
```

**What it does**:
- Reads the Google Doc content
- Extracts all text from paragraphs
- Updates the Firestore article with:
  - `title`: Document title
  - `content`: Extracted text content
  - `googleDocId`: Document ID
  - `lastSynced`: Timestamp
  - `syncedBy`: User ID

**Permissions**: Requires authentication

### 5. Share Document

**Function**: `shareDoc`

Shares a Google Doc with a specific user by email.

```javascript
const result = await functions().httpsCallable('shareDoc')({
  docId: 'document-id-here',
  email: 'user@example.com',
  role: 'writer' // 'writer', 'commenter', or 'reader'
});

// Returns: { success: true, message: string }
```

**Permissions**: Requires authentication

**Roles**:
- `writer` - Can edit the document
- `commenter` - Can comment but not edit
- `reader` - Read-only access

## Setup Instructions

### 1. Google Cloud Project Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing project
3. Enable the following APIs:
   - Google Drive API
   - Google Docs API

### 2. Create Service Account

1. Navigate to **IAM & Admin** > **Service Accounts**
2. Click **Create Service Account**
3. Give it a name (e.g., "School Newspaper Service Account")
4. Grant it the role: **Project > Editor**
5. Click **Done**

### 3. Generate Service Account Key

1. Click on the created service account
2. Go to **Keys** tab
3. Click **Add Key** > **Create new key**
4. Choose **JSON** format
5. Download the JSON file

### 4. Set Firebase Environment Variables

From the JSON key file, extract the following values:

```bash
firebase functions:config:set \
  google.client_email="service-account@project-id.iam.gserviceaccount.com" \
  google.private_key="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 5. Create Drive Folder

1. In Google Drive, create a folder for articles
2. Share the folder with the service account email (with **Editor** permissions)
3. Copy the folder ID from the URL (the long string after `/folders/`)
4. Set it as environment variable:

```bash
firebase functions:config:set google.drive_folder_id="your-folder-id-here"
```

### 6. Deploy Functions

```bash
cd functions
npm install
firebase deploy --only functions
```

## Usage Examples

### Creating and Syncing an Article

```javascript
// 1. Create a new Google Doc
const { docId, link } = await functions().httpsCallable('createArticleDoc')({
  title: 'Breaking News Story'
});

// 2. Open the link in browser to edit
window.open(link, '_blank');

// 3. After editing, sync to Firestore
const article = await db.collection('articles').add({
  title: 'Breaking News Story',
  author: currentUser.uid,
  createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  status: 'draft'
});

await functions().httpsCallable('syncDocToArticle')({
  docId: docId,
  articleId: article.id
});

// 4. Share with editor
await functions().httpsCallable('shareDoc')({
  docId: docId,
  email: 'editor@school.edu',
  role: 'commenter'
});
```

### Updating Document Content Programmatically

```javascript
// Add text to the end of the document
await functions().httpsCallable('updateDocContent')({
  docId: docId,
  requests: [
    {
      insertText: {
        location: { index: 1 },
        text: 'Article content goes here...\n\n'
      }
    }
  ]
});
```

## Error Handling

All functions throw `HttpsError` with descriptive messages:

```javascript
try {
  const result = await functions().httpsCallable('createArticleDoc')({ title: 'Test' });
} catch (error) {
  if (error.code === 'unauthenticated') {
    console.error('User must be signed in');
  } else if (error.code === 'failed-precondition') {
    console.error('Missing configuration:', error.message);
  } else if (error.code === 'not-found') {
    console.error('Document not found:', error.message);
  } else {
    console.error('Error:', error.message);
  }
}
```

## Security Considerations

1. **Authentication Required**: All functions require user authentication
2. **Service Account Permissions**: Keep the private key secure - use Firebase Functions config, not committed files
3. **Folder Permissions**: Only share the Drive folder with the service account, not publicly
4. **Rate Limiting**: Consider implementing rate limiting for document operations
5. **Input Validation**: All functions validate input parameters before processing

## Troubleshooting

### "Missing Drive credentials"

Ensure environment variables are set:
```bash
firebase functions:config:get
```

### "Permission denied"

1. Check service account has access to the Drive folder
2. Verify API permissions in Google Cloud Console
3. Ensure user is authenticated when calling functions

### "Document not found"

1. Verify the document ID is correct
2. Check service account has access to the document
3. Ensure the document hasn't been deleted

## Best Practices

1. **Sync Regularly**: Call `syncDocToArticle` after significant edits
2. **Handle Errors**: Always wrap function calls in try-catch blocks
3. **Show Loading States**: Document operations can take 1-3 seconds
4. **Offline Support**: Cache article content locally for offline editing
5. **Conflict Resolution**: Implement conflict resolution if multiple editors work simultaneously

## Integration with Existing Components

The Google Docs functions integrate seamlessly with existing components:

- **GoogleDriveIntegration.jsx** - UI for creating and managing docs
- **ArticleAdmin.jsx** - Sync docs to articles
- **EnhancedRichTextEditor.jsx** - Edit content and push to Google Docs
- **WritersDashboard.jsx** - Writers create and edit their docs
- **EditorialDashboard.jsx** - Editors review and approve docs

## Future Enhancements

- [ ] Real-time collaboration notifications
- [ ] Version history and rollback
- [ ] Automatic sync on document changes (webhooks)
- [ ] Conflict detection and resolution
- [ ] Document templates for different article types
- [ ] Batch operations (create multiple docs at once)
- [ ] Export to other formats (PDF, HTML)
