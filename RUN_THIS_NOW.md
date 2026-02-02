# 🚀 Run These Commands to Complete Firebase Setup

Copy and paste these commands **in order** in your terminal.

## Step 1: Login to Firebase (opens browser)
```bash
cd /Users/wfagan5911/school-newspaper
npx firebase login
```

## Step 2: Link Firebase Project

**Option A - If you have an existing Firebase project:**
```bash
npx firebase use --add
```
(Select your project from the list)

**Option B - If you need to create a new project:**
1. Open browser: https://console.firebase.google.com
2. Click "Add project"
3. Name it: `school-newspaper`
4. Follow wizard to create
5. Then run: `npx firebase use --add`

## Step 3: Add a Web App (if you haven't already)

1. Go to: https://console.firebase.google.com
2. Select your project
3. Click ⚙️ (gear icon) → Project Settings
4. Scroll to "Your apps" section
5. Click `</>` (web icon)
6. Register app name: `school-newspaper`
7. Click "Register app"

## Step 4: Run the Automated Setup Script
```bash
./firebase-setup-interactive.sh
```

This will:
- Get your Firebase config automatically
- Update your `.env` file
- Deploy Firestore rules
- Deploy Storage rules
- Deploy Cloud Functions

## Step 5: Enable Google Authentication (Manual - 2 minutes)

Open this link (replace YOUR-PROJECT-ID with your actual project ID):
```
https://console.firebase.google.com/project/YOUR-PROJECT-ID/authentication/providers
```

1. Click "Get Started" (if first time)
2. Click "Google" provider
3. Toggle "Enable"
4. Enter your email as support email
5. Click "Save"

## Step 6: Add Authorized Domain

Still in Authentication section:
1. Go to "Settings" tab
2. Under "Authorized domains", click "Add domain"
3. Add: `ibwheadlight.com`
4. Click "Add"

## Step 7: Create Firestore Database (if not exists)

```
https://console.firebase.google.com/project/YOUR-PROJECT-ID/firestore
```

1. Click "Create database"
2. Select "Production mode"
3. Choose location: `us-east1` (or closest to you)
4. Click "Enable"

## ✅ You're Done!

Restart your dev server:
```bash
npm run dev
```

Then go to: http://localhost:5173/login

Click "Sign in with Google" and it should work!

---

## 🆘 If You Get Stuck

**Project ID**: Find it in Firebase Console → Project Settings → Project ID

**Can't find web app?**: Firebase Console → Project Settings → Scroll to "Your apps" → Should see your web app

**Functions won't deploy?**: Make sure you're on Node 18:
```bash
node --version  # Should show v18.x.x
```
