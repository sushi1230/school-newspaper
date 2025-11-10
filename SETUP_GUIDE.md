# Complete Firebase & Google Setup Guide

This guide walks you through setting up **Firebase** and **Google Cloud** integration for the School Newspaper app.

## Table of Contents
1. [Firebase Setup](#firebase-setup)
2. [Google Cloud Setup](#google-cloud-setup)
3. [Environment Variables](#environment-variables)
4. [Testing Connection](#testing-connection)
5. [Firestore Database Setup](#firestore-database-setup)
6. [Firebase Storage Rules](#firebase-storage-rules)

---

## Firebase Setup

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Add project"**
3. Enter project name: `school-newspaper` (or your preferred name)
4. Choose your location
5. Click **"Create project"** and wait for it to complete

### Step 2: Register Your Web App

1. In the Firebase Console, click the **"Web"** icon (looks like `</>`).
2. Register your app with a name like `school-newspaper-web`
3. Firebase will show you a config object - **Copy this carefully**

### Step 3: Get Firebase Configuration Values

Your Firebase config will look like this:
```javascript
{
  apiKey: "AIzaSy...",
  authDomain: "school-newspaper.firebaseapp.com",
  projectId: "school-newspaper",
  storageBucket: "school-newspaper.appspot.com",
  messagingSenderId: "123456789...",
  appId: "1:123456789:web:abcdef...",
}
```

**Copy each value to your `.env` file:**
- `apiKey` → `VITE_FIREBASE_API_KEY`
- `authDomain` → `VITE_FIREBASE_AUTH_DOMAIN`
- `projectId` → `VITE_FIREBASE_PROJECT_ID`
- `storageBucket` → `VITE_FIREBASE_STORAGE_BUCKET`
- `messagingSenderId` → `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `appId` → `VITE_FIREBASE_APP_ID`

### Step 4: Enable Google Authentication

1. In Firebase Console, go to **Authentication** (left sidebar)
2. Click **"Get Started"**
3. Click **Google** sign-in method
4. Click **"Enable"**
5. Select a project support email
6. Click **"Save"**

### Step 5: Configure Authorized Domains

1. Still in Authentication, go to **Settings** tab
2. Scroll down to **Authorized domains**
3. Add these domains:
   - `localhost` (for local development)
   - `127.0.0.1`
   - Your deployment domain (e.g., `your-username.github.io`)

---

## Google Cloud Setup

### Step 1: Create or Select a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. At the top, click the project dropdown
3. Click **"NEW PROJECT"**
4. Name it `school-newspaper` (can be same as Firebase)
5. Click **"Create"**

### Step 2: Enable Required APIs

1. In the search bar at the top, search for **"Google Drive API"**
2. Click on it and click **"ENABLE"**
3. Go back and search for **"Google Sheets API"**
4. Click on it and click **"ENABLE"**

### Step 3: Create OAuth 2.0 Credentials

1. Go to **"Credentials"** in the left sidebar
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. If prompted, click **"Configure Consent Screen"** first:
   - Choose **"External"**
   - Fill in the app name: `School Newspaper`
   - Add your email as developer contact
   - Click **"Save and Continue"** through the steps
   - Skip optional scopes
   - Add test users (your emails)

4. After consent screen is done, go back to **"Create Credentials"** → **"OAuth client ID"**
5. Choose **"Web application"**
6. Add Authorized redirect URIs:
   - `http://localhost:5173` (Vite default dev server)
   - `http://127.0.0.1:5173`
   - Your deployed URL (e.g., `https://your-username.github.io`)
7. Click **"Create"**
8. A popup shows your **Client ID** - **Copy this**

### Step 4: Create API Key

1. Back in **Credentials**, click **"+ CREATE CREDENTIALS"** → **"API Key"**
2. A dialog shows your API Key - **Copy this**
3. Click on the key to edit restrictions:
   - Set **Key restriction** to "HTTP referrers (web sites)"
   - Add your domains

### Step 5: Add Values to `.env`

```env
VITE_GOOGLE_API_KEY=your_api_key_here
VITE_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
```

---

## Environment Variables

### Create `.env` File

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` with your actual values (don't use `.example` - that's just a template)

3. **Never commit `.env` to Git** - it has secrets!

Your `.env` should look like:
```env
VITE_FIREBASE_API_KEY=AIzaSyDxHBwYzw9...
VITE_FIREBASE_AUTH_DOMAIN=school-newspaper.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=school-newspaper
VITE_FIREBASE_STORAGE_BUCKET=school-newspaper.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789012
VITE_FIREBASE_APP_ID=1:123456789012:web:abc123def456...

VITE_GOOGLE_API_KEY=AIzaSyDxHBwYzw9...
VITE_GOOGLE_CLIENT_ID=123456789012-abcdefg1234567890.apps.googleusercontent.com

VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=1aBcDeFgHiJkLmNoPqRsT...
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=1XyZaBcDeFgHiJkLmNoP...
VITE_GOOGLE_DRIVE_FOLDER_ID=1FolderID123456789...
```

---

## Testing Connection

### Test Firebase Connection

```bash
npm run dev
```

Then navigate to `http://localhost:5173` and:
1. Look at the browser console (F12 → Console tab)
2. If Firebase is working, you should see:
   ```
   ✓ Firebase initialized successfully
   ```
3. If something is wrong, you'll see an error message

### Test Google APIs

1. Go to the Writer Dashboard (`/writer`)
2. Try clicking "Sign in with Google"
3. If it works, you should see Google's sign-in popup
4. If there's an issue, check the console for error details

---

## Firestore Database Setup

### Step 1: Create Firestore Database

1. In Firebase Console, go to **Firestore Database** (left sidebar)
2. Click **"Create Database"**
3. Choose **"Start in test mode"** (for development)
4. Select your region (us-central1 is default)
5. Click **"Create"**

### Step 2: Create Collections

In Firestore, create these collections:

#### 1. `articles` collection
```
articles/
├── articleId1/
│   ├── title: "Article Title"
│   ├── author: "Writer Name"
│   ├── content: "Article content..."
│   ├── category: "News"
│   ├── status: "published" | "draft" | "submitted"
│   ├── createdAt: timestamp
│   ├── publishedAt: timestamp
│   └── imageUrl: "url-to-image"
```

#### 2. `submissions` collection
```
submissions/
├── submissionId1/
│   ├── authorId: "user-id"
│   ├── authorName: "Writer Name"
│   ├── title: "Article Title"
│   ├── content: "Draft content..."
│   ├── status: "draft" | "submitted" | "approved" | "rejected"
│   ├── assignmentId: "assignment-id"
│   ├── wordCount: 650
│   ├── submittedAt: timestamp
│   └── feedback: "Editor feedback..."
```

#### 3. `users` collection
```
users/
├── userId1/
│   ├── email: "user@example.com"
│   ├── name: "User Name"
│   ├── role: "reader" | "writer" | "editor" | "admin"
│   ├── joinedAt: timestamp
│   └── isActive: true
```

#### 4. `videos` collection
```
videos/
├── videoId1/
│   ├── title: "Video Title"
│   ├── embedUrl: "youtube-embed-url"
│   ├── thumbnailUrl: "thumbnail-url"
│   ├── description: "Video description"
│   ├── category: "News"
│   ├── publishedAt: timestamp
│   └── featured: false
```

---

## Firebase Storage Rules

### Update Storage Rules

1. In Firebase Console, go to **Storage** → **Rules** tab
2. Replace the default rules with this:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // User uploads (articles, images, etc)
    match /uploads/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
      allow delete: if request.auth != null && request.auth.uid == userId;
    }

    // Public media (published images)
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.role in ['editor', 'admin'];
    }

    // Submissions folder
    match /submissions/{userId}/{allPaths=**} {
      allow read: if request.auth != null && (
        request.auth.uid == userId ||
        request.auth.token.role in ['editor', 'admin']
      );
      allow write: if request.auth != null && request.auth.uid == userId;
      allow delete: if request.auth != null && request.auth.token.role in ['editor', 'admin'];
    }
  }
}
```

---

## Firestore Security Rules

### Set Up Firestore Rules

1. In Firebase Console, go to **Firestore Database** → **Rules** tab
2. Replace with these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }

    function isEditor() {
      return isSignedIn() && request.auth.token.role in ['editor', 'admin'];
    }

    function isAdmin() {
      return isSignedIn() && request.auth.token.role == 'admin';
    }

    function isAuthor(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

    // Articles: Everyone can read, editors can write
    match /articles/{document=**} {
      allow read: if true;
      allow write: if isEditor();
      allow delete: if isEditor();
    }

    // Submissions: Authors can read/write their own, editors can read all
    match /submissions/{document=**} {
      allow read: if isSignedIn() && (
        isAuthor(resource.data.authorId) || isEditor()
      );
      allow create: if isSignedIn() && request.resource.data.authorId == request.auth.uid;
      allow update: if isSignedIn() && (
        isAuthor(resource.data.authorId) || isEditor()
      );
      allow delete: if isEditor();
    }

    // Users: Can read own profile, admins can read all
    match /users/{userId} {
      allow read: if isSignedIn() && (
        request.auth.uid == userId || isAdmin()
      );
      allow create: if isSignedIn() && request.auth.uid == userId;
      allow update: if isSignedIn() && (
        request.auth.uid == userId || isAdmin()
      );
    }

    // Videos: Everyone can read, editors can write
    match /videos/{document=**} {
      allow read: if true;
      allow write: if isEditor();
      allow delete: if isEditor();
    }
  }
}
```

---

## Google Sheets Integration

### Create Your Sheets

#### 1. Assignments Sheet
Create a Google Sheet named "Writer Assignments" with columns:
- A: Title
- B: Deadline
- C: Status
- D: Priority
- E: Assigned Writer
- F: Notes

#### 2. Submissions Sheet
Create a Google Sheet named "Editorial Submissions" with columns:
- A: Title
- B: Author
- C: Submission Date
- D: Status
- E: Word Count
- F: Category
- G: Notes
- H: Editor Assigned

### Get Sheet IDs

1. Open your Google Sheet
2. Look at the URL: `https://docs.google.com/spreadsheets/d/SHEET_ID/edit`
3. Copy the `SHEET_ID` part
4. Add to `.env`:
```env
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=your_sheet_id
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=your_sheet_id
```

### Share with Your Service Account

1. You'll need to share these sheets with your Google Cloud service account email
2. For now, just ensure they're shared with the Google account you're using for testing

---

## Next Steps

1. ✅ Create Firebase project
2. ✅ Create Google Cloud project
3. ✅ Set up `.env` file
4. ✅ Create Firestore collections
5. ✅ Set up security rules
6. ✅ Create Google Sheets
7. Run `npm run dev` and test the app!

---

## Troubleshooting

### "Firebase not configured" Error
- Check that `.env` file exists and is in the root directory
- Verify all Firebase values are correct (no extra spaces)
- Restart the dev server: `npm run dev`

### "Google APIs not initialized" Error
- Check that Google API Key and Client ID are correct
- Make sure you enabled Drive and Sheets APIs
- Clear browser cache and try again

### "Permission denied" Errors
- Check Firestore/Storage rules (look at browser console for specifics)
- Make sure user has correct role assigned
- Try signing out and back in

### Google Sheets not updating
- Make sure the sheet is shared with your Google account
- Check that the SHEET_ID in `.env` is correct
- Verify you're in the correct cell range (e.g., `Assignments!A:F`)

---

## Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Google Drive API Docs](https://developers.google.com/drive/api/guides/about-sdk)
- [Google Sheets API Docs](https://developers.google.com/sheets/api)
- [Firestore Rules Documentation](https://firebase.google.com/docs/rules)

---

**You're all set! Your newspaper app is ready to connect to Firebase and Google.** 🚀
