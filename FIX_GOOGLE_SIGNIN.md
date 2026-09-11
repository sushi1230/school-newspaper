# 🔧 Fix Google Sign-In Issue

## What Happened

When we disabled mock mode, the sign-in page had errors. This is because **Google Sign-In provider is not enabled** in Firebase Console.

---

## ⚠️ Current Status

**Reverted to mock mode temporarily** so you can use the app:
- Mock mode: ✅ Enabled  
- Demo accounts work: ✅ Yes
- Server running: ✅ http://localhost:5173/

**You can use the app now with:**
- editor@theheadlight.edu / password
- writer@theheadlight.edu / password

---

## 🛠️ How to Fix Google Sign-In

### Step 1: Enable Google Sign-In in Firebase

Visit: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/providers

1. Click "Authentication" → "Sign-in method"
2. Find "Google" in the list
3. Click "Enable"
4. Add support email
5. Click "Save"

### Step 2: After Fixing, Disable Mock Mode

Update .env:
VITE_FORCE_MOCK_AUTH=false

Then restart server:
npm run dev

---

## 📊 Summary

Current: Mock mode enabled - app works with demo accounts
To fix: Enable Google provider in Firebase Console
Then: Update .env and restart server
