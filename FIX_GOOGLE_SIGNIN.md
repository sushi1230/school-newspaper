# Fix Google Sign-In Issue

## Common Issues & Solutions

### Issue 1: Google Sign-In Not Enabled

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/providers

1. Find **"Google"** in the sign-in providers list
2. Make sure it shows **"Enabled"** (green)
3. If not:
   - Click on Google
   - Toggle **"Enable"** to ON
   - Select a **Project support email** from the dropdown
   - Click **"Save"**

### Issue 2: Authorized Domains Not Set Up

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/settings

1. Click on the **"Authorized domains"** tab
2. You should see:
   - `localhost` (for local development) ✅
   - `ibwheadlight-ee5a7.web.app` (your Firebase domain) ✅
   - `ibwheadlight-ee5a7.firebaseapp.com` (alternate domain) ✅

3. If you plan to use your custom domain (ibwheadlight.com):
   - Click **"Add domain"**
   - Enter: **ibwheadlight.com**
   - Click **"Add"**

### Issue 3: OAuth Consent Screen Not Configured

If you see an error like "OAuth consent screen not configured", follow these steps:

**Go to:** https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7

1. Select **"External"** user type
2. Click **"Create"**
3. Fill in required fields:
   - **App name**: The Headlight
   - **User support email**: Your email
   - **Developer contact email**: Your email
4. Click **"Save and Continue"**
5. Skip "Scopes" → Click **"Save and Continue"**
6. Skip "Test users" → Click **"Save and Continue"**
7. Review and click **"Back to Dashboard"**

### Issue 4: Popup Blocked by Browser

If the Google sign-in popup doesn't appear:
1. Check if your browser blocked the popup
2. Look for a popup blocker icon in the address bar
3. Allow popups for ibwheadlight-ee5a7.web.app
4. Try again

## What Error Are You Seeing?

### Error: "auth/unauthorized-domain"
**Fix:** Add your domain to authorized domains (Issue 2 above)

### Error: "auth/popup-closed-by-user"
**Not an error:** User closed the popup before signing in

### Error: "auth/cancelled-popup-request"
**Not an error:** User cancelled the sign-in

### Error: "Firebase not configured"
**Fix:** This means you're using mock auth. Make sure your .env file has real Firebase credentials (we already fixed this)

### Error: "OAuth consent screen not configured"
**Fix:** Follow Issue 3 above

## Quick Test

After fixing:
1. Go to: https://ibwheadlight-ee5a7.web.app/login
2. Click **"Sign in with Google"**
3. A popup should appear
4. Select your Google account
5. You should be signed in and redirected

## Alternative: Use Email/Password Instead

If Google sign-in is too complicated for now:
1. Just use the email/password form on the login page
2. Enter the email/password you created in Firebase Authentication
3. Click "Sign In"
4. This should work immediately!

## Need More Help?

Tell me:
1. What error message do you see? (if any)
2. What happens when you click "Sign in with Google"?
   - Nothing?
   - Popup appears then closes?
   - Error message?

I'll help you fix the specific issue!
