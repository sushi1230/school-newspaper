# Firebase Authentication Setup Guide

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Add project"** or select existing project
3. Follow the setup wizard
4. Note your **Project ID**

## Step 2: Enable Google Authentication

1. In Firebase Console, click **Authentication** in sidebar
2. Click **"Get started"** button
3. Go to **"Sign-in method"** tab
4. Find **Google** in the list
5. Click **Google** row
6. Toggle **"Enable"** switch
7. Select a **Project support email**
8. Click **"Save"**

## Step 3: Register Web App

1. Click **Project Settings** (gear icon) in Firebase Console
2. Scroll to **"Your apps"** section
3. Click **</>** (Web platform icon)
4. Enter app nickname: `school-newspaper`
5. Check **"Also set up Firebase Hosting"** (optional)
6. Click **"Register app"**

## Step 4: Get Configuration

You'll see a `firebaseConfig` object like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 5: Update .env File

Copy the values from above into your `.env` file:

```bash
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# Remove or set to false for production
VITE_USE_FIREBASE_EMULATORS=false
```

## Step 6: Restart Dev Server

```bash
npm run dev
```

## Step 7: Test Authentication

1. Open http://localhost:5173
2. Find the login/sign-in button
3. Click to sign in with Google
4. Should open Google account selector
5. After signing in, you should be authenticated

## Troubleshooting

### "Firebase not configured" warning
- Check that all env variables in `.env` match your Firebase config
- Restart the dev server after changing `.env`

### Google sign-in popup blocked
- Allow popups in your browser for localhost
- Or check browser console for errors

### "auth/unauthorized-domain" error
- In Firebase Console → Authentication → Settings → Authorized domains
- Add `localhost` to the authorized domains list

## Next Steps

Once authentication works:
- Set up Firestore security rules
- Configure storage rules
- Add user profiles/roles if needed
