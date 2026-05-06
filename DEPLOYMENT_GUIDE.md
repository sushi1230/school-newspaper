# Backend Deployment Guide

**Follow these steps to deploy your backend**

---

## Step 1: Create Google Service Account ⚙️

### Why You Need This
Your backend needs a service account to access Google Drive, Docs, and Sheets on behalf of your application.

### Instructions

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Select project: `ibwheadlight-ee5a7`

2. **Enable Required APIs**
   - Go to: APIs & Services > Library
   - Enable these APIs:
     - ✅ Google Drive API
     - ✅ Google Docs API
     - ✅ Google Sheets API

3. **Create Service Account**
   - Go to: IAM & Admin > Service Accounts
   - Click "Create Service Account"
   - Name: `headlight-cms-backend`
   - Description: `Backend service for CMS operations`
   - Click "Create and Continue"
   - Skip role assignment (click "Continue")
   - Click "Done"

4. **Create Key**
   - Click on the service account you just created
   - Go to "Keys" tab
   - Click "Add Key" > "Create new key"
   - Select "JSON"
   - Click "Create"
   - **IMPORTANT:** Save this file securely!

5. **Share Google Drive Folder**
   - Create a folder in Google Drive for articles
   - Right-click > Share
   - Add the service account email (looks like: `headlight-cms-backend@ibwheadlight-ee5a7.iam.gserviceaccount.com`)
   - Give it "Editor" access
   - Copy the folder ID from URL (between `/folders/` and `?`)

6. **Create Google Sheet**
   - Create a new Google Sheet named "Article Tracking"
   - Share it with the service account email (Editor access)
   - Copy the spreadsheet ID from URL (between `/d/` and `/edit`)

---

## Step 2: Extract Credentials from JSON

Open the downloaded JSON file. You'll need these values:

```json
{
  "client_email": "headlight-cms-backend@ibwheadlight-ee5a7.iam.gserviceaccount.com",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
}
```

**Copy these exactly as they appear!**

---

## Step 3: Configure Firebase Secrets

Run these commands and paste the values when prompted:

```bash
# Set service account email
firebase functions:secrets:set GOOGLE_CLIENT_EMAIL
# Paste: headlight-cms-backend@ibwheadlight-ee5a7.iam.gserviceaccount.com

# Set private key (keep the \n characters!)
firebase functions:secrets:set GOOGLE_PRIVATE_KEY
# Paste the entire private key including -----BEGIN/END-----

# Set Drive folder ID
firebase functions:secrets:set DRIVE_FOLDER_ID
# Paste: [your folder ID from step 1.5]

# Set Spreadsheet ID
firebase functions:secrets:set ARTICLES_SPREADSHEET_ID
# Paste: [your spreadsheet ID from step 1.6]
```

---

## Step 4: Deploy Functions

```bash
# Deploy all functions
firebase deploy --only functions

# This will take 3-5 minutes
```

**Expected Output:**
```
✔ functions[createArticleDoc(us-central1)] Successful create operation.
✔ functions[getDocContent(us-central1)] Successful create operation.
... (25 functions total)
✔ Deploy complete!
```

---

## Step 5: Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

---

## Step 6: Deploy Everything

```bash
# Build the frontend
npm run build

# Deploy hosting + all services
firebase deploy
```

---

## Step 7: Initialize Spreadsheet

Once deployed, run this in your browser console:

```javascript
import { getFunctions, httpsCallable } from 'firebase/functions'
const functions = getFunctions()
const init = httpsCallable(functions, 'initializeArticlesSpreadsheet')
await init()
```

Or create a test file to run it.

---

## Troubleshooting

### "Permission denied" errors
- Check that service account has access to Drive folder and Sheet
- Verify APIs are enabled in Google Cloud Console

### "Missing credentials" errors
- Check that secrets are set: `firebase functions:secrets:access GOOGLE_CLIENT_EMAIL`
- Verify the private key includes `\n` characters (newlines)

### Functions not deploying
- Check Node version: `node --version` (should be 18+)
- Check billing: Scheduled functions require Blaze plan
- View logs: `firebase functions:log`

### Rate limiting
- Google APIs have quotas
- Drive API: 20,000 requests/day (free)
- Docs API: 300 requests/minute

---

## Optional: Email Notifications

To enable email notifications:

```bash
# Set up Gmail SMTP
firebase functions:config:set email.user="your-email@gmail.com"
firebase functions:config:set email.pass="your-app-password"

# Re-deploy
firebase deploy --only functions
```

**Getting Gmail App Password:**
1. Enable 2FA on your Google account
2. Visit: https://myaccount.google.com/apppasswords
3. Create an app password
4. Use that password (not your regular password)

---

## Verification Checklist

After deployment, verify:

- [ ] Functions appear in Firebase Console
- [ ] Can create Google Doc from admin panel
- [ ] Article tracking spreadsheet updates
- [ ] User roles work correctly
- [ ] Comments can be added
- [ ] View tracking increments
- [ ] Notifications appear

---

## Next Steps

1. Test each function manually
2. Monitor logs for errors: `firebase functions:log`
3. Set up monitoring alerts in Firebase Console
4. Consider upgrading to Blaze plan for scheduled functions

---

## Quick Reference

```bash
# View deployed functions
firebase functions:list

# View logs (live)
firebase functions:log

# Delete a function
firebase functions:delete functionName

# Deploy single function
firebase deploy --only functions:createArticleDoc

# Run emulators (for testing)
firebase emulators:start
```

---

**Questions?** Check BACKEND_STATUS_REPORT.md for detailed API documentation.
