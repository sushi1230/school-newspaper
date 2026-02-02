# Complete Firebase Authentication Setup

Firebase Authentication code is implemented. Complete setup with ONE command:

## Option 1: Automatic Setup (Recommended - 2 minutes)

Open your terminal in this directory and run:

```bash
./setup-firebase-now.sh
```

This script will:
1. Authenticate you with Firebase
2. Get your project credentials automatically
3. Update your .env file
4. Open Firebase Console to enable Google Auth

## Option 2: Manual Setup (5 minutes)

### Step 1: Open Terminal and Login
```bash
cd /Users/wfagan5911/school-newspaper
npx firebase-tools login
```

### Step 2: Get Your Config
```bash
npx firebase-tools apps:sdkconfig web --project demo-school-newspaper
```

### Step 3: Copy Values to .env
Update these in `.env`:
- VITE_FIREBASE_API_KEY
- VITE_FIREBASE_AUTH_DOMAIN
- VITE_FIREBASE_MESSAGING_SENDER_ID
- VITE_FIREBASE_APP_ID

### Step 4: Enable Google Auth
1. Go to: https://console.firebase.google.com/project/demo-school-newspaper/authentication/providers
2. Click "Google"
3. Toggle "Enable"
4. Select support email
5. Save

### Step 5: Restart Dev Server
```bash
npm run dev
```

## Test Authentication

Open: http://localhost:5173/login

---

**Current Status:** Mock authentication is working. Real Firebase needs credentials in .env file.
