# 🚀 Deploy Instructions for Tech Helper

**Time needed:** 15 minutes
**Difficulty:** Easy (just copy-paste commands)

---

## 📋 Overview

You're helping deploy a school newspaper CMS. All the code is written - you just need to run deployment commands.

---

## ✅ Prerequisites Check

Make sure you have:
- [ ] Access to this project folder
- [ ] Internet connection
- [ ] Google account for Firebase

---

## 🎯 Step-by-Step Commands

### Step 1: Open Terminal

**On Mac:**
- Press `Cmd + Space`
- Type "Terminal"
- Press Enter

**On Windows:**
- Press `Win + R`
- Type "cmd"
- Press Enter

**Navigate to project:**
```bash
cd /Users/wfagan5911/school-newspaper
```

---

### Step 2: Authenticate with Firebase (~1 min)

```bash
npx firebase login
```

**What happens:**
1. Browser opens automatically
2. Sign in with Google account
3. Click "Allow" when asked for permissions
4. Return to terminal
5. You'll see "✔ Success! Logged in as YOUR_EMAIL"

**If already logged in:** You'll see "Already logged in"

---

### Step 3: Select Firebase Project (~1 min)

```bash
npx firebase use --add
```

**What happens:**
1. Shows list of Firebase projects
2. Use arrow keys to select the project
3. Press Enter
4. Type an alias (e.g., "default")
5. Press Enter

**If no projects exist:**
- Go to https://console.firebase.google.com
- Click "Add project"
- Name it (e.g., "school-newspaper")
- Accept terms, click "Continue"
- Disable Google Analytics (optional)
- Wait for project to be created
- Come back and run this command again

---

### Step 4: Install Dependencies (~2 min)

```bash
cd functions
npm install
cd ..
```

**What happens:**
- Installs packages needed for Cloud Functions
- You'll see progress bars
- Might show some warnings (ignore them)
- Should end with "added XXX packages"

---

### Step 5: Deploy Everything (~5 min)

```bash
npx firebase deploy
```

**What happens:**
- Uploads Cloud Functions (12 functions)
- Deploys Firestore security rules
- Deploys website to Firebase Hosting
- Takes 3-5 minutes
- Shows progress for each step

**Expected output:**
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/YOUR_PROJECT
Hosting URL: https://YOUR_PROJECT.web.app
```

**⚠️ IMPORTANT:** Copy the "Hosting URL" - this is the live website!

---

### Step 6: Configure Google Docs Integration (~10 min)

#### 6.1: Enable Google APIs (~3 min)

1. Open: https://console.cloud.google.com/apis/library
2. Make sure you're on the correct project (top nav bar)
3. Search "Google Docs API" → Click → Enable
4. Search "Google Drive API" → Click → Enable
5. Search "Google Sheets API" → Click → Enable

#### 6.2: Create Service Account (~3 min)

1. Open: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click "CREATE SERVICE ACCOUNT"
3. Name: `headlight-cms`
4. Click "CREATE AND CONTINUE"
5. Role: Select "Editor" from dropdown
6. Click "CONTINUE" → "DONE"

#### 6.3: Download Service Account Key (~1 min)

1. Click on the service account you just created
2. Go to "KEYS" tab
3. Click "ADD KEY" → "Create new key"
4. Choose "JSON" format
5. Click "CREATE"
6. File downloads as `PROJECT-NAME-xxxxx.json`
7. **Move this file to the project folder**
8. **Rename it to:** `service-account-key.json`

#### 6.4: Create Google Drive Folder (~2 min)

1. Open: https://drive.google.com
2. Click "New" → "Folder"
3. Name: `Headlight Articles 2026`
4. Right-click the folder → "Share"
5. Open `service-account-key.json` in a text editor
6. Find the `"client_email"` line (looks like `headlight-cms@PROJECT.iam.gserviceaccount.com`)
7. Copy that email
8. Paste into Share dialog
9. Change permission to "Editor"
10. Click "Share"
11. **Copy the folder ID from the URL:**
    ```
    https://drive.google.com/drive/folders/COPY_THIS_PART_IS_THE_ID
    ```
12. Save this ID somewhere!

#### 6.5: Configure Firebase (~2 min)

**Option A: Using the automated script (recommended):**

```bash
chmod +x setup-google-docs.sh
./setup-google-docs.sh
```

Follow the prompts!

**Option B: Manual configuration:**

Open `service-account-key.json` and find:
- `client_email`: The service account email
- `private_key`: The long private key (starts with `-----BEGIN PRIVATE KEY-----`)

Run this command (replace YOUR_VALUES):

```bash
npx firebase functions:config:set \
  google.client_email="SERVICE_ACCOUNT_EMAIL_HERE" \
  google.private_key="PRIVATE_KEY_HERE_WITH_\n_FOR_NEWLINES" \
  google.drive_folder_id="FOLDER_ID_FROM_STEP_6.4"
```

**Example:**
```bash
npx firebase functions:config:set \
  google.client_email="headlight-cms@my-project.iam.gserviceaccount.com" \
  google.private_key="-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg...\n-----END PRIVATE KEY-----" \
  google.drive_folder_id="1a2b3c4d5e6f7g8h9i0j"
```

**Update .env file:**
```bash
echo "VITE_GOOGLE_DRIVE_FOLDER_ID=YOUR_FOLDER_ID" >> .env
```

#### 6.6: Redeploy Functions (~3 min)

```bash
npx firebase deploy --only functions
```

Wait for completion.

---

## ✅ Verification

### Test 1: Check Deployment
```bash
npx firebase functions:list
```

**Should show:** 12 functions including `createArticleDoc`, `sendEmailNotification`, etc.

### Test 2: Check Configuration
```bash
npx firebase functions:config:get
```

**Should show:**
```json
{
  "google": {
    "client_email": "headlight-cms@...",
    "private_key": "-----BEGIN...",
    "drive_folder_id": "..."
  }
}
```

### Test 3: Open the Website

1. Copy the Hosting URL from Step 5
2. Open in browser
3. You should see the newspaper website!

---

## 📝 Information to Give Back

**Please provide this info to the person who asked you:**

1. **Hosting URL:** `https://YOUR_PROJECT.web.app`
2. **Firebase Project ID:** (shown in `npx firebase use`)
3. **Service Account Email:** (from service-account-key.json)
4. **Drive Folder ID:** (from Step 6.4)
5. **Drive Folder URL:** `https://drive.google.com/drive/folders/FOLDER_ID`

**Optional - Save these somewhere secure:**
- Copy of `service-account-key.json`
- Screenshot of Firebase Console
- Screenshot of Drive folder

---

## 🐛 Troubleshooting

### Error: "Firebase CLI not found"
**Fix:**
```bash
npm install -g firebase-tools
```

### Error: "Not authenticated"
**Fix:**
```bash
npx firebase login --reauth
```

### Error: "No project selected"
**Fix:**
```bash
npx firebase use --add
```

### Error: "Permission denied"
**Fix:**
- Make sure Drive folder is shared with service account email
- Check service account has "Editor" role

### Error: "API not enabled"
**Fix:**
- Go to https://console.cloud.google.com/apis/library
- Enable required APIs (Docs, Drive, Sheets)

### Check Logs:
```bash
npx firebase functions:log --limit 20
```

---

## ⏱️ Time Breakdown

| Step | Time | Status |
|------|------|--------|
| Authenticate | 1 min | □ |
| Select project | 1 min | □ |
| Install dependencies | 2 min | □ |
| Deploy | 5 min | □ |
| Enable APIs | 3 min | □ |
| Create service account | 3 min | □ |
| Create Drive folder | 2 min | □ |
| Configure Firebase | 2 min | □ |
| Redeploy | 3 min | □ |
| **TOTAL** | **~15 min** | |

---

## 🎯 Success Criteria

You're done when:
- ✅ `npx firebase functions:list` shows 12 functions
- ✅ Website is live at the Hosting URL
- ✅ Configuration is set (`npx firebase functions:config:get` shows data)
- ✅ No errors in `npx firebase functions:log`

---

## 📞 Questions?

If you get stuck:

1. **Check the logs:**
   ```bash
   npx firebase functions:log
   ```

2. **Run verification:**
   ```bash
   ./verify-google-docs.sh
   ```

3. **Check these docs:**
   - `GOOGLE_DOCS_FIX.md` - Troubleshooting
   - `15-MINUTE-SETUP.md` - Detailed setup
   - `WORKFLOW_DEPLOYMENT_GUIDE.md` - Full guide

---

## ✨ Thank You!

You just helped deploy a full newspaper CMS! 🎉

The person who asked you will be able to:
- Submit articles via Google Docs
- Approve/reject with notifications
- Track everything in real-time
- Run their entire newspaper for free

**You're awesome!** 🙌

---

**End of instructions. Good luck!** 🚀
