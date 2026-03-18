# Google Docs Setup - 10-Minute Quickstart

**Goal:** Get Google Docs working in 10 minutes or less.

---

## 🚀 Option 1: Automated Setup (Recommended)

Run this single command:

```bash
./setup-google-docs.sh
```

The script will:
- ✅ Guide you through each step
- ✅ Open the right pages in your browser
- ✅ Configure everything automatically
- ✅ Verify the setup
- ✅ Deploy Cloud Functions

**Time:** 5-10 minutes (mostly waiting for browser pages to load)

---

## 🔍 Option 2: Verify Existing Setup

If you've already started setup, check what's missing:

```bash
./verify-google-docs.sh
```

This will show:
- ✅ What's configured correctly
- ❌ What needs attention
- 🔧 Commands to fix issues

---

## ✋ Option 3: Manual Setup (If Scripts Don't Work)

### Step 1: Enable APIs (2 minutes)

1. Go to: https://console.cloud.google.com/apis/library
2. Search and enable:
   - ✅ Google Docs API
   - ✅ Google Drive API
   - ✅ Google Sheets API

### Step 2: Create Service Account (3 minutes)

1. Go to: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click **CREATE SERVICE ACCOUNT**
3. Name: `headlight-cms`
4. Role: **Editor**
5. Click **DONE**
6. Click on the new service account
7. Go to **KEYS** tab
8. Click **ADD KEY** → **Create new key** → **JSON**
9. Save the file as `service-account-key.json` in this directory

### Step 3: Create Drive Folder (2 minutes)

1. Go to: https://drive.google.com
2. Create new folder: `Headlight Articles 2026`
3. Right-click folder → **Share**
4. Add the email from `service-account-key.json` (looks like `headlight-cms@PROJECT_ID.iam.gserviceaccount.com`)
5. Give **Editor** permission
6. Copy folder ID from URL: `drive.google.com/drive/folders/FOLDER_ID_HERE`

### Step 4: Configure Firebase (3 minutes)

#### Method A: Using the JSON file (Easiest)

```bash
# If you have jq installed:
cat service-account-key.json | jq -r '.client_email'
cat service-account-key.json | jq -r '.private_key' | sed 's/$/\\n/g' | tr -d '\n'

# Then configure:
firebase functions:config:set \
  google.client_email="PASTE_EMAIL_HERE" \
  google.private_key="PASTE_ESCAPED_KEY_HERE" \
  google.drive_folder_id="PASTE_FOLDER_ID_HERE"
```

#### Method B: Using Firebase Secrets (More Secure)

```bash
# Set each secret:
cat service-account-key.json | jq -r '.client_email' | \
  firebase functions:secrets:set GOOGLE_CLIENT_EMAIL

cat service-account-key.json | jq -r '.private_key' | \
  firebase functions:secrets:set GOOGLE_PRIVATE_KEY

echo "YOUR_FOLDER_ID" | \
  firebase functions:secrets:set DRIVE_FOLDER_ID
```

### Step 5: Update .env

```bash
# Add to .env:
echo "VITE_GOOGLE_DRIVE_FOLDER_ID=YOUR_FOLDER_ID" >> .env
```

### Step 6: Deploy

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

---

## 🧪 Test It

1. Start the app: `npm run dev`
2. Log in as a writer
3. Go to Writer Dashboard
4. Click **"Create Doc"** on any assignment
5. You should see:
   - "Creating..." message
   - Then "Open Doc" button appears
   - Clicking it opens a Google Doc in your Drive folder

---

## 🐛 Troubleshooting

### Error: "Missing Drive credentials"

**Fix:**
```bash
# Check config:
firebase functions:config:get

# Should show:
# {
#   "google": {
#     "client_email": "...",
#     "private_key": "...",
#     "drive_folder_id": "..."
#   }
# }

# If empty, run setup again
```

### Error: "Permission denied"

**Fix:**
1. Go to your Drive folder
2. Share with service account email
3. Verify email matches: `firebase functions:config:get google.client_email`

### Error: "Functions not deployed"

**Fix:**
```bash
cd functions
npm install
cd ..
firebase deploy --only functions

# Verify:
firebase functions:list
# Should show: createArticleDoc, getDocContent, etc.
```

### Error: "Document creation fails silently"

**Fix:**
```bash
# Check logs:
firebase functions:log --only createArticleDoc --limit 10

# Look for errors, they usually indicate:
# - API not enabled
# - Service account doesn't have permission
# - Invalid credentials
```

---

## 📊 Verify Everything Works

Run the verification script:

```bash
./verify-google-docs.sh
```

Expected output:
```
✅ Firebase CLI installed
✅ Logged in to Firebase
✅ Google configuration found
✅ client_email configured
✅ private_key configured
✅ drive_folder_id configured
✅ createArticleDoc deployed
✅ getDocContent deployed
✅ syncDocToArticle deployed
✅ shareDoc deployed
✅ .env file exists
✅ VITE_GOOGLE_DRIVE_FOLDER_ID configured
✅ googleapis installed

🎉 All checks passed! Google Docs integration is ready.
```

---

## 🎯 What Each Part Does

| Component | Purpose | Required? |
|-----------|---------|-----------|
| **Google Docs API** | Read/write document content | ✅ Yes |
| **Google Drive API** | Create documents, manage permissions | ✅ Yes |
| **Service Account** | Server-side authentication | ✅ Yes |
| **Drive Folder** | Store article documents | ✅ Yes |
| **Cloud Functions** | Create docs from app | ✅ Yes |
| **Environment Vars** | Pass credentials to functions | ✅ Yes |

---

## 🔐 Security Notes

### DO:
- ✅ Use Firebase Secrets for production
- ✅ Restrict service account to minimum permissions
- ✅ Keep `service-account-key.json` private
- ✅ Add `.env` and `*.json` to `.gitignore`

### DON'T:
- ❌ Commit service account keys to Git
- ❌ Share service account email publicly
- ❌ Give service account more permissions than needed
- ❌ Use same service account for multiple projects

---

## 📈 Performance Tips

### Make Document Creation Faster:

1. **Use Template Documents:**
   ```javascript
   // In createArticleDoc function:
   const templateId = 'YOUR_TEMPLATE_DOC_ID'
   drive.files.copy({
     fileId: templateId,
     requestBody: { name: title, parents: [folderId] }
   })
   ```

2. **Batch Operations:**
   - Create multiple docs at once
   - Use batch API requests

3. **Cache Folder ID:**
   - Store in environment variable
   - Don't look it up every time

---

## 🚀 Next Steps After Setup

1. **Enable Word Count Sync**
   - See: `WORKFLOW_DEPLOYMENT_GUIDE.md`
   - Automatically track word counts from Google Docs

2. **Set Up Email Notifications**
   - Notify when docs are edited
   - Alert on approaching deadlines

3. **Configure Google Sheets Sync**
   - Track all articles in a spreadsheet
   - Export data for analytics

---

## 📞 Still Stuck?

### Check These:

1. **Firebase Project ID matches Google Cloud Project ID:**
   ```bash
   firebase projects:list
   ```

2. **Service Account has correct role:**
   - Go to IAM & Admin
   - Find service account
   - Should have "Editor" role

3. **APIs are enabled for the CORRECT project:**
   - Check project selector in Google Cloud Console
   - Should match Firebase project

4. **Function logs show actual error:**
   ```bash
   firebase functions:log --only createArticleDoc
   ```

### Common Mistakes:

- ❌ Using personal account instead of service account
- ❌ Forgetting to share Drive folder
- ❌ Missing `\\n` escaping in private key
- ❌ Wrong Firebase project selected
- ❌ APIs enabled in wrong Google Cloud project

---

## ⏱️ Time Breakdown

| Step | Time | Difficulty |
|------|------|------------|
| Enable APIs | 2 min | Easy |
| Create Service Account | 3 min | Easy |
| Download Key | 1 min | Easy |
| Create Drive Folder | 2 min | Easy |
| Configure Firebase | 3 min | Medium |
| Deploy Functions | 2 min | Easy |
| **TOTAL** | **~10 min** | **Easy-Medium** |

---

**Choose your path:**
- 🤖 Quick: `./setup-google-docs.sh`
- 🔍 Check: `./verify-google-docs.sh`
- 📖 Manual: Follow steps above

**You've got this!** 💪
