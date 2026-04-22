# Google Authentication Setup Guide

**Status**: Firebase is configured and ready. Follow these steps to enable Google sign-in.

## Current State

✅ Firebase credentials configured in `.env`
✅ Google API credentials set up
✅ Authentication code properly implemented
✅ Google Docs/Drive scopes configured
⚠️ Google sign-in needs to be enabled in Firebase Console

## Quick Setup (5 minutes)

### Step 1: Enable Google Sign-In in Firebase

1. Go to: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/providers

2. Find **"Google"** in the providers list

3. Click on it and toggle **"Enable"**

4. Select your email from the **"Project support email"** dropdown

5. Click **"Save"**

### Step 2: Add Authorized Domains

1. Still in Firebase Console, go to: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/settings

2. Click on the **"Authorized domains"** tab

3. Verify these domains are listed:
   - `localhost` (for development)
   - `ibwheadlight-ee5a7.web.app`
   - `ibwheadlight-ee5a7.firebaseapp.com`

4. If using custom domain `ibwheadlight.com`, add it:
   - Click **"Add domain"**
   - Enter: `ibwheadlight.com`
   - Click **"Add"**

### Step 3: Configure OAuth Consent Screen (if needed)

If you see an error about OAuth consent screen:

1. Go to: https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7

2. Select **"External"** user type

3. Click **"Create"**

4. Fill in required fields:
   - **App name**: The Headlight
   - **User support email**: Your email
   - **Developer contact email**: Your email

5. Click **"Save and Continue"** through all steps

6. Review and click **"Back to Dashboard"**

### Step 4: Enable Required Google APIs

1. Go to: https://console.cloud.google.com/apis/library?project=ibwheadlight-ee5a7

2. Enable these APIs:
   - **Google Docs API** - https://console.cloud.google.com/apis/library/docs.googleapis.com?project=ibwheadlight-ee5a7
   - **Google Drive API** - https://console.cloud.google.com/apis/library/drive.googleapis.com?project=ibwheadlight-ee5a7

3. Click **"Enable"** for each one

## Testing Google Sign-In

### Test Locally

1. Make sure dev server is running:
   ```bash
   npm run dev
   ```

2. Open: http://localhost:5173/login

3. Click **"Sign in with Google"**

4. You should see a Google sign-in popup

5. Select your Google account

6. Accept the permissions request

7. You should be signed in and redirected to your dashboard

### Fix Google Docs Permissions (if needed)

If Google Docs integration doesn't work after signing in:

1. Open: http://localhost:5173/fix-google-scopes.html

2. Follow the steps to sign out and sign back in with proper permissions

## Authentication Methods Available

### 1. Google Sign-In (Real Firebase)
- **Status**: Configured, needs Firebase Console setup
- **Provides**: Full Google Drive/Docs integration
- **Scopes**: Drive API, Docs API
- **Setup**: Follow steps above

### 2. Email/Password Sign-In (Real Firebase)
- **Status**: Ready to use
- **Setup**: Create users in Firebase Console
- **URL**: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/users

### 3. Demo Accounts (Mock Auth)
- **Status**: Always available
- **No setup required**
- **Accounts**:
  - Admin: `admin@theheadlight.edu` / `admin123`
  - Editor: `editor@theheadlight.edu` / `editor123`
  - Writer: `writer@theheadlight.edu` / `writer123`

## Environment Variables

Your `.env` is already configured with:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0
VITE_FIREBASE_AUTH_DOMAIN=ibwheadlight-ee5a7.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=ibwheadlight-ee5a7
VITE_FIREBASE_STORAGE_BUCKET=ibwheadlight-ee5a7.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=956425352524
VITE_FIREBASE_APP_ID=1:956425352524:web:fccfe42b81a95be0d70be9

# Google APIs
VITE_GOOGLE_API_KEY=AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0
VITE_GOOGLE_CLIENT_ID=956425352524-ig34s4v00nush13i38ia43vi6t2vtpg2.apps.googleusercontent.com

# Mock Auth (set to false to use real Firebase)
VITE_FORCE_MOCK_AUTH=false
```

## Troubleshooting

### Error: "auth/unauthorized-domain"
**Fix**: Add your domain to Authorized Domains (Step 2 above)

### Error: "OAuth consent screen not configured"
**Fix**: Configure OAuth consent screen (Step 3 above)

### Error: "Popup closed before completing sign-in"
**Fix**: Allow popups in your browser settings

### Error: "API not enabled"
**Fix**: Enable Google Docs and Drive APIs (Step 4 above)

### Google sign-in works but Docs integration fails
**Fix**: Use the fix-google-scopes.html tool to re-authenticate with proper scopes

## Production Deployment

When deploying to production (ibwheadlight.com):

1. Add `ibwheadlight.com` to Authorized Domains

2. Update OAuth consent screen with production domain

3. Rebuild and deploy:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

## Security Notes

- Never commit `.env` file to git (it's in `.gitignore`)
- API keys are safe to expose in frontend (they're restricted by domain)
- Firestore security rules control actual data access
- User roles stored in Firestore `/users/{uid}` collection

## Next Steps

1. ✅ Complete Firebase Console setup (Steps 1-4 above)
2. ✅ Test Google sign-in locally
3. ✅ Test Google Docs integration
4. ✅ Deploy to production
5. ✅ Test production deployment

## Support

If you encounter issues:
1. Check browser console for error messages
2. Verify all APIs are enabled in Google Cloud Console
3. Confirm authorized domains include your deployment URL
4. Test with demo accounts first to isolate Firebase issues

---

**Your authentication system is well-built and ready to go!** 🚀

Just complete the Firebase Console setup above and you'll have full Google sign-in with Drive/Docs integration.
