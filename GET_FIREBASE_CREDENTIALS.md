# Get Firebase Credentials in 3 Minutes

## Step 1: Go to Firebase Console
Click this link: https://console.firebase.google.com

## Step 2: Create Project
1. Click "Add project"
2. Name: `school-newspaper`
3. Click Continue
4. Disable Google Analytics (optional)
5. Click "Create project"
6. Wait 30 seconds
7. Click "Continue"

## Step 3: Add Web App
1. Click the `</>` icon (Add web app)
2. App nickname: `school-newspaper`
3. Click "Register app"
4. **COPY THE CONFIG VALUES SHOWN**

## Step 4: Paste Values Below

You'll see something like:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "school-newspaper-abc123.firebaseapp.com",
  projectId: "school-newspaper-abc123",
  storageBucket: "school-newspaper-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 5: Send Me These 6 Values

Copy and reply with:
```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=school-newspaper-abc123.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=school-newspaper-abc123
VITE_FIREBASE_STORAGE_BUCKET=school-newspaper-abc123.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

Then I'll update your .env file and Firebase auth will be 100% complete.

---

**That's it. 3 minutes. Then authentication is fully operational.**
