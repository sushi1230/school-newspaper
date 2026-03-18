# ⚡ Quick Deploy Cheat Sheet

**For the tech helper - Just copy/paste these commands!**

---

## 📍 Navigate to Project
```bash
cd /Users/wfagan5911/school-newspaper
```

---

## 🔐 Step 1: Login (1 min)
```bash
npx firebase login
```
→ Browser opens, click "Allow"

---

## 📦 Step 2: Select Project (1 min)
```bash
npx firebase use --add
```
→ Choose project from list

If no project: Create at https://console.firebase.google.com

---

## 📥 Step 3: Install Dependencies (2 min)
```bash
cd functions
npm install
cd ..
```

---

## 🚀 Step 4: Deploy (5 min)
```bash
npx firebase deploy
```
→ **SAVE THE HOSTING URL!**

---

## 🔧 Step 5: Google Docs Setup (10 min)

### Quick Option (Automated):
```bash
./setup-google-docs.sh
```
→ Follow prompts

### Manual Option:

**A. Enable APIs** (3 min)
- https://console.cloud.google.com/apis/library
- Enable: Docs API, Drive API, Sheets API

**B. Create Service Account** (3 min)
- https://console.cloud.google.com/iam-admin/serviceaccounts
- Name: `headlight-cms`
- Role: `Editor`
- Download JSON key → save as `service-account-key.json`

**C. Create Drive Folder** (2 min)
- https://drive.google.com
- New folder: "Headlight Articles 2026"
- Share with service account email (from JSON)
- Copy folder ID from URL

**D. Configure** (2 min)
```bash
npx firebase functions:config:set \
  google.client_email="EMAIL_FROM_JSON" \
  google.private_key="KEY_FROM_JSON" \
  google.drive_folder_id="FOLDER_ID"

echo "VITE_GOOGLE_DRIVE_FOLDER_ID=FOLDER_ID" >> .env

npx firebase deploy --only functions
```

---

## ✅ Verify
```bash
npx firebase functions:list
```
→ Should show 12 functions

```bash
npx firebase functions:config:get
```
→ Should show Google config

---

## 📝 Give Back to Requester

1. **Website URL:** (from Step 4)
2. **Firebase Project ID:**
3. **Drive Folder URL:**

---

## 🆘 If Stuck

```bash
# Check logs:
npx firebase functions:log

# Run verification:
./verify-google-docs.sh

# See full guide:
cat DEPLOY_INSTRUCTIONS_FOR_HELPER.md
```

---

**Total Time: ~15 minutes**

Done! 🎉
