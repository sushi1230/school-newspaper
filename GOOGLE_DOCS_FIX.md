# Google Docs Integration - Quick Fix Guide

## Problem: "Google Docs feature does not work"

The Google Docs integration requires Cloud Functions with Google API credentials. Here's how to fix it:

---

## ⚡ Quick Fix (5 Minutes)

### 1. Enable Google APIs

```bash
# Go to Google Cloud Console
open https://console.cloud.google.com
```

Enable these APIs:
- ✅ Google Docs API
- ✅ Google Drive API
- ✅ Google Sheets API

### 2. Create Service Account

1. Go to **IAM & Admin → Service Accounts**
2. Click **Create Service Account**
3. Name: `headlight-cms`
4. Role: **Editor**
5. Click **Create Key** → JSON
6. **Save this JSON file securely**

### 3. Create Drive Folder

1. Create folder in Google Drive: "Headlight Articles"
2. Copy folder ID from URL: `drive.google.com/drive/folders/FOLDER_ID`
3. Share with service account email: `headlight-cms@PROJECT_ID.iam.gserviceaccount.com`
4. Give **Editor** permission

### 4. Configure Firebase Functions

```bash
# Extract values from the service account JSON file you downloaded
# Then run:

firebase functions:config:set \
  google.client_email="YOUR_SERVICE_ACCOUNT_EMAIL" \
  google.private_key="YOUR_PRIVATE_KEY_WITH_NEWLINES_ESCAPED" \
  google.drive_folder_id="YOUR_FOLDER_ID"

# Example:
# firebase functions:config:set \
#   google.client_email="headlight-cms@my-project.iam.gserviceaccount.com" \
#   google.private_key="-----BEGIN PRIVATE KEY-----\nMII...KEY...HERE...\n-----END PRIVATE KEY-----" \
#   google.drive_folder_id="1a2b3c4d5e6f7g8h9i0j"
```

**IMPORTANT:** The private key must have `\\n` instead of actual newlines:
```bash
# Convert newlines:
cat service-account-key.json | jq -r '.private_key' | sed 's/$/\\n/g' | tr -d '\n'
```

### 5. Deploy Functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

### 6. Test It

1. Go to Writer Dashboard
2. Click "Create Doc" on an assignment
3. Check your Google Drive folder for the new document

---

## 🔍 What's Happening Behind the Scenes

```
Writer clicks "Create Doc"
    ↓
Client calls googleDocsService.createArticleDoc()
    ↓
Calls Firebase Cloud Function: createArticleDoc
    ↓
Function uses Service Account to create Google Doc
    ↓
Returns docId and link to client
    ↓
Writer dashboard shows "Open Doc" button
```

---

## 🚨 Common Issues

### Issue: "Missing Drive credentials"
**Fix:** Run `firebase functions:config:get` to verify config is set

### Issue: "Permission denied"
**Fix:** Share the Drive folder with your service account email

### Issue: "Failed to create doc"
**Fix:** Check Cloud Functions logs:
```bash
firebase functions:log --only createArticleDoc
```

### Issue: Functions not deployed
**Fix:**
```bash
firebase deploy --only functions
npm run firebase:deploy
```

### Issue: Environment variables not set
**Fix:** Make sure you're setting config on the right Firebase project:
```bash
firebase use --add  # Select your project
firebase functions:config:set google.client_email="..."
```

---

## 📋 Quick Verification Checklist

Run these commands to verify setup:

```bash
# 1. Check you're on the right Firebase project
firebase use

# 2. Verify functions config is set
firebase functions:config:get

# 3. Check if functions are deployed
firebase functions:list

# 4. Test function locally (optional)
firebase emulators:start --only functions
```

Expected output from `firebase functions:config:get`:
```json
{
  "google": {
    "client_email": "headlight-cms@your-project.iam.gserviceaccount.com",
    "private_key": "-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----",
    "drive_folder_id": "1a2b3c4d..."
  }
}
```

---

## 🎯 Alternative: Use Mock Data (For Testing)

If you want to test the workflow WITHOUT fixing Google Docs:

The app already has fallback mock data! Just:
1. Deploy the Cloud Functions
2. The `googleDocsService.js` will use mock Google Doc IDs
3. You can still test the submission workflow

The mock URLs won't actually open Google Docs, but the workflow will still work.

---

## 📞 Still Not Working?

If you're still having issues, check:

1. **Firebase Project ID matches Google Cloud Project ID**
   ```bash
   firebase projects:list
   ```

2. **Service Account has correct permissions**
   - Editor role at minimum
   - Access to Drive API

3. **Cloud Functions are deployed**
   ```bash
   firebase functions:list
   # Should show: createArticleDoc, getDocContent, etc.
   ```

4. **Check the browser console**
   - Open DevTools (F12)
   - Look for error messages when clicking "Create Doc"

---

## 🚀 Pro Tip: Use Firebase Extensions

Firebase has a pre-built extension for Google Docs integration:

```bash
firebase ext:install googlecloud/firestore-google-docs-sync
```

This might be easier than manual setup!

---

Need help? Check the Cloud Functions logs:
```bash
firebase functions:log --limit 50
```
