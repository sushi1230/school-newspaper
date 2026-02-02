# Firebase Authentication Setup Guide

This guide will help you set up Firebase Authentication for the school newspaper project.

## 🎯 Overview

Your project already has:
- ✅ Firebase SDK integrated
- ✅ Authentication context and hooks
- ✅ Login page with Google Sign-In
- ✅ Role-based access control (Reader, Writer, Editor, Admin)
- ✅ Firestore security rules
- ✅ Cloud Functions for user management
- ✅ Storage security rules

## 🚀 Quick Setup (Automated)

Run the automated setup script:

```bash
cd /Users/wfagan5911/school-newspaper
./setup-firebase.sh
```

This script will:
1. Log you into Firebase CLI
2. Link your Firebase project
3. Get Firebase configuration
4. Update your `.env` file automatically
5. Deploy Firestore rules, indexes, storage rules, and Cloud Functions

**After running the script**, complete the manual steps in the Firebase Console (see below).

## 📋 Manual Setup (Step-by-Step)

If you prefer to set up Firebase manually, follow these steps:

### Step 1: Firebase Login

```bash
npx firebase login
```

### Step 2: Link Firebase Project

```bash
# List your projects
npx firebase projects:list

# Use existing project
npx firebase use <your-project-id>

# OR create and link new project
npx firebase use --add
```

### Step 3: Get Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Click ⚙️ (Settings) → **Project Settings**
4. Scroll to "Your apps" → Select your web app
5. Copy the `firebaseConfig` values

### Step 4: Update .env File

Edit `/Users/wfagan5911/school-newspaper/.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### Step 5: Enable Google Authentication

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Build** → **Authentication**
4. Click **Get Started** (if first time)
5. Go to **Sign-in method** tab
6. Click **Google** provider
7. Toggle **Enable**
8. Enter **Project support email** (your email)
9. Click **Save**

### Step 6: Add Authorized Domains

1. Still in **Authentication** section
2. Go to **Settings** tab
3. Scroll to **Authorized domains**
4. Click **Add domain**
5. Add these domains:
   - `ibwheadlight.com`
   - `www.ibwheadlight.com`
   - `localhost` (should already be there)

### Step 7: Create Firestore Database

1. Go to **Build** → **Firestore Database**
2. Click **Create database**
3. Choose **Production mode**
4. Select location (e.g., `us-east1`)
5. Click **Enable**

### Step 8: Deploy Firebase Configuration

```bash
# Deploy Firestore rules and indexes
npx firebase deploy --only firestore

# Deploy Storage rules
npx firebase deploy --only storage

# Install function dependencies and deploy
cd functions && npm install && cd ..
npx firebase deploy --only functions
```

## 🔐 How Authentication Works

### User Flow

1. **User visits `/login`**
   - Sees email/password form (demo accounts)
   - Sees "Sign in with Google" button

2. **User clicks "Sign in with Google"**
   - Google popup opens
   - User authenticates with Google account
   - Returns to app

3. **Cloud Function triggers** (`onUserCreate`)
   - Creates user document in Firestore
   - Assigns default role: `reader`
   - Sets custom claims

4. **User redirected based on role**
   - Admin → `/admin`
   - Editor → `/editor`
   - Writer → `/writer`
   - Reader → `/`

### Roles and Permissions

| Role | Access Level |
|------|-------------|
| **Reader** | View published articles only |
| **Writer** | Submit articles, view own submissions |
| **Editor** | Manage articles, publish content, review submissions |
| **Admin** | Full access, manage users, system settings |

### Changing User Roles

Admins can update user roles via the Admin Panel at `/admin` or by calling the Cloud Function:

```javascript
import { getFunctions, httpsCallable } from 'firebase/functions'

const functions = getFunctions()
const updateRole = httpsCallable(functions, 'updateUserRole')

await updateRole({ uid: 'user-id', role: 'editor' })
```

## 📁 Project Structure

```
school-newspaper/
├── src/
│   ├── api/firebase/
│   │   ├── config.js          # Firebase initialization
│   │   ├── auth.js            # Authentication functions
│   │   ├── firestore.js       # Database operations
│   │   └── storage.js         # File storage operations
│   ├── context/
│   │   └── AuthContext.jsx    # Auth state management
│   └── pages/
│       └── Login.jsx          # Login page
├── functions/
│   └── index.js               # Cloud Functions (user management, etc.)
├── firestore.rules            # Database security rules
├── storage.rules              # Storage security rules
├── firestore.indexes.json     # Database indexes
├── firebase.json              # Firebase configuration
└── .env                       # Environment variables (Firebase credentials)
```

## 🔧 Cloud Functions

### User Management Functions

| Function | Purpose | Caller |
|----------|---------|--------|
| `onUserCreate` | Auto-assigns role on signup | Triggered automatically |
| `updateUserRole` | Update user role | Admin only |
| `getUserRole` | Get user role | Authenticated users |
| `listUsers` | List all users with roles | Admin only |

### Usage Example

```javascript
import { getFunctions, httpsCallable } from 'firebase/functions'

const functions = getFunctions()

// Get current user's role
const getUserRole = httpsCallable(functions, 'getUserRole')
const { data } = await getUserRole()
console.log(data.role) // 'reader', 'writer', 'editor', or 'admin'

// Update user role (admin only)
const updateRole = httpsCallable(functions, 'updateUserRole')
await updateRole({ uid: 'user-123', role: 'editor' })

// List all users (admin only)
const listUsers = httpsCallable(functions, 'listUsers')
const { data: { users } } = await listUsers()
```

## 🧪 Testing Authentication

### 1. Start Development Server

```bash
npm run dev
```

### 2. Test Google Sign-In

1. Navigate to `http://localhost:5173/login`
2. Click "Sign in with Google"
3. Authenticate with your Google account
4. You should be redirected based on your role

### 3. Test Demo Accounts

The app includes demo accounts for testing:

- **Admin**: `admin@theheadlight.edu` / `admin123`
- **Editor**: `editor@theheadlight.edu` / `editor123`
- **Writer**: `writer@theheadlight.edu` / `writer123`

**Note**: Demo accounts use localStorage and won't create Firebase users.

### 4. Verify Cloud Functions

```bash
# Check deployed functions
npx firebase functions:list

# View function logs
npx firebase functions:log
```

## 🛡️ Security Rules

### Firestore Rules

The `firestore.rules` file defines who can read/write data:

```javascript
// Example: Only editors can publish articles
match /articles/{articleId} {
  allow read: if true;  // Anyone can read
  allow write: if isEditor();  // Only editors can write
}
```

### Storage Rules

The `storage.rules` file controls file uploads:

```javascript
// Example: Users can only upload to their own folder
match /uploads/{userId}/{file} {
  allow write: if request.auth.uid == userId;
}
```

## 🚨 Troubleshooting

### Firebase Not Configured

**Error**: `Firebase not configured - Google sign-in disabled`

**Solution**: Make sure your `.env` file has all Firebase credentials filled in.

### Authentication Popup Blocked

**Error**: Google sign-in popup doesn't open

**Solution**: Enable popups for localhost in your browser settings.

### Permission Denied

**Error**: `permission-denied` when accessing Firestore

**Solution**:
1. Check that Firestore rules are deployed: `npx firebase deploy --only firestore`
2. Verify user has the correct role in Firestore

### Custom Claims Not Working

**Error**: Role-based access not working

**Solution**:
1. Ensure Cloud Functions are deployed: `npx firebase deploy --only functions`
2. Sign out and sign back in (custom claims are set on token refresh)
3. Check function logs: `npx firebase functions:log`

### Function Deployment Fails

**Error**: `Error: Failed to deploy functions`

**Solution**:
1. Install function dependencies: `cd functions && npm install`
2. Check Node version (requires Node 18): `node --version`
3. Review function logs for errors

## 📞 Support

If you encounter issues:

1. Check the [Firebase Documentation](https://firebase.google.com/docs)
2. Review function logs: `npx firebase functions:log`
3. Check browser console for errors
4. Verify `.env` file has correct credentials

## ✅ Setup Checklist

- [ ] Firebase CLI logged in
- [ ] Firebase project linked
- [ ] `.env` file updated with Firebase credentials
- [ ] Google Authentication enabled in Firebase Console
- [ ] Authorized domains added (ibwheadlight.com)
- [ ] Firestore Database created
- [ ] Firestore rules deployed
- [ ] Storage rules deployed
- [ ] Cloud Functions deployed
- [ ] Tested Google sign-in
- [ ] Verified role assignment

---

**Setup complete!** Your Firebase Authentication is now ready to use. 🎉
