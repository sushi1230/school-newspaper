# ⏱️ 15-Minute Production Setup

**Goal:** Get from 95% to 100% and launch to production.

**Time:** 15 minutes
**Difficulty:** Easy
**Required:** Computer + Google account

---

## 📋 Pre-Flight Check

Before starting, ensure you have:
- [x] Firebase CLI installed (`firebase --version`)
- [x] Logged in to Firebase (`firebase login`)
- [x] Project selected (`firebase use`)
- [x] Internet connection

**Ready? Start timer!** ⏱️

---

## ⚡ Phase 1: Deploy Core Features (5 minutes)

### Step 1.1: Install Dependencies (2 min)

```bash
# In your project directory:
cd functions
npm install
cd ..
```

**Expected output:** `added XX packages`

---

### Step 1.2: Deploy to Firebase (3 min)

```bash
firebase deploy --only functions,firestore,hosting
```

**What this does:**
- ✅ Deploys Cloud Functions (workflow + Google Docs)
- ✅ Updates Firestore security rules
- ✅ Publishes website to Firebase Hosting

**Expected output:**
```
✔  Deploy complete!
Project Console: https://console.firebase.google.com/project/YOUR_PROJECT
Hosting URL: https://YOUR_PROJECT.web.app
```

**⏱️ Time check: 5 minutes elapsed**

---

## 🔧 Phase 2: Configure Google Docs (10 minutes)

### Option A: Automated (Recommended - 10 min)

```bash
./setup-google-docs.sh
```

**The script will:**
1. Check Firebase is ready ✅
2. Open Google Cloud Console → Enable APIs
3. Open IAM → Create service account
4. Help you download credentials
5. Open Google Drive → Create folder
6. Configure Firebase automatically
7. Deploy functions
8. Verify everything works

**Just follow the prompts!**

---

### Option B: Manual (If script fails - 10 min)

#### 2.1: Enable Google APIs (2 min)

1. Open: https://console.cloud.google.com/apis/library
2. Search "Google Docs API" → Click → **Enable**
3. Search "Google Drive API" → Click → **Enable**
4. Search "Google Sheets API" → Click → **Enable**

#### 2.2: Create Service Account (3 min)

1. Open: https://console.cloud.google.com/iam-admin/serviceaccounts
2. Click **CREATE SERVICE ACCOUNT**
3. Name: `headlight-cms`
4. Click **CREATE AND CONTINUE**
5. Role: Select **Editor**
6. Click **CONTINUE** → **DONE**
7. Click on the new service account
8. Go to **KEYS** tab
9. **ADD KEY** → **Create new key** → **JSON**
10. Save file as `service-account.json` in project folder

#### 2.3: Create Drive Folder (2 min)

1. Open: https://drive.google.com
2. Click **New** → **Folder**
3. Name: `Headlight Articles 2026`
4. Right-click folder → **Share**
5. Add email from `service-account.json`:
   ```
   headlight-cms@YOUR_PROJECT.iam.gserviceaccount.com
   ```
6. Permission: **Editor**
7. Click **Share**
8. Copy folder ID from URL:
   ```
   https://drive.google.com/drive/folders/COPY_THIS_ID
   ```

#### 2.4: Configure Firebase (3 min)

```bash
# Extract values from service-account.json
cat service-account.json

# Configure Firebase (replace values):
firebase functions:config:set \
  google.client_email="headlight-cms@YOUR_PROJECT.iam.gserviceaccount.com" \
  google.private_key="-----BEGIN PRIVATE KEY-----\nYOUR_KEY_HERE\n-----END PRIVATE KEY-----" \
  google.drive_folder_id="YOUR_FOLDER_ID"

# Update .env file:
echo "VITE_GOOGLE_DRIVE_FOLDER_ID=YOUR_FOLDER_ID" >> .env

# Redeploy functions:
firebase deploy --only functions
```

**⏱️ Time check: 15 minutes elapsed**

---

## ✅ Phase 3: Verify Everything Works (2 min bonus)

### Quick Test:

```bash
./verify-google-docs.sh
```

**Expected output:**
```
✅ Firebase CLI installed
✅ Logged in to Firebase
✅ Google configuration found
✅ All functions deployed
✅ .env configured

🎉 All checks passed! Google Docs integration is ready.
```

---

### Live Test:

1. Open your site: `firebase open hosting:site`
2. Log in as writer (create account if needed)
3. Go to **Writer Dashboard**
4. Click **"Create Doc"** on any assignment
5. Should see: "Creating…" → "Open Doc" button
6. Click **"Open Doc"**
7. Google Doc opens in new tab ✅

**If this works, you're done!** 🎉

---

## 🚨 If Something Fails

### Problem: "Missing Drive credentials"

**Quick fix:**
```bash
firebase functions:config:get
# Should show google.client_email, google.private_key, google.drive_folder_id
# If not, re-run Phase 2.4
```

---

### Problem: "Permission denied"

**Quick fix:**
```bash
# Get service account email:
firebase functions:config:get google.client_email

# Share Drive folder with this email (Editor permission)
```

---

### Problem: "Functions not deployed"

**Quick fix:**
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

---

### Problem: Script won't run

**Quick fix:**
```bash
chmod +x setup-google-docs.sh verify-google-docs.sh
./setup-google-docs.sh
```

---

## 🎯 Production Launch Checklist

Once Phase 1-3 are complete:

### Security ✅
- [ ] Firestore rules deployed
- [ ] Service account key NOT in Git
- [ ] `.env` NOT committed to Git

### Features ✅
- [ ] Writers can submit articles
- [ ] Editors can approve/reject
- [ ] Notifications working
- [ ] Google Docs creating
- [ ] Emails configured (optional)

### Testing ✅
- [ ] Test writer submission
- [ ] Test editor approval
- [ ] Test Google Doc creation
- [ ] Test on mobile device

### Ready to Launch ✅
- [ ] All checks above passed
- [ ] Team trained on workflow
- [ ] Style guide uploaded to Drive

---

## 📊 What You Just Deployed

### Cloud Functions (12 functions):
```
Authentication:
- onUserCreate
- updateUserRole
- getUserRole

Google Docs:
- createArticleDoc ← Creates Google Docs
- getDocContent ← Reads documents
- syncDocToArticle ← Syncs to Firestore
- shareDoc ← Manages permissions
- watchDocument ← Monitors changes
- checkDocumentChanges ← Auto-sync (every 5 min)

Notifications:
- createNotification ← In-app notifications
- sendEmailNotification ← Email alerts
- onNotificationCreated ← Auto-send emails

Google Sheets:
- syncArticleToSheet ← Tracks in spreadsheet
```

### Firestore Collections:
```
- articles (with status workflow)
- notifications (real-time)
- users (with roles)
- comments (for future)
- documentWatches (for auto-sync)
```

### Hosting:
```
- React app deployed
- Service worker for PWA
- Analytics integrated
```

---

## 💰 Cost Breakdown (First Year Free)

### Firebase Free Tier:
- Functions: 2M invocations/month
- Firestore: 1GB storage
- Hosting: 10GB transfer
- Authentication: Unlimited users

**Expected cost: $0/month** (within free tier)

### When You Exceed Free Tier:
- Small school (100 users): ~$5/month
- Medium school (500 users): ~$20/month
- Large school (1000+ users): ~$50/month

---

## 🎉 Success!

If you made it here, you now have:

✅ **Full workflow system**
- Writers submit articles
- Editors approve/reject
- Real-time notifications

✅ **Google Docs integration**
- Create docs from dashboard
- Auto-sync word counts
- Share with editors

✅ **Email notifications**
- Submission alerts
- Approval notices
- Revision requests

✅ **Analytics dashboard**
- Track article views
- Monitor top stories
- View trends

✅ **Admin controls**
- Manage users
- Configure layout
- Track performance

---

## 🚀 Next Steps

### Immediate (Today):
1. Create writer accounts for your team
2. Create editor accounts
3. Upload style guide to Drive folder
4. Test full workflow with real article

### This Week:
1. Train writers on submission workflow
2. Train editors on approval process
3. Customize email templates (optional)
4. Set up Google Sheets sync (optional)

### Ongoing:
1. Monitor Firebase Console for errors
2. Check analytics weekly
3. Gather user feedback
4. Iterate on workflow

---

## 📞 Support

### Self-Service:
```bash
# Check status:
./verify-google-docs.sh

# View logs:
firebase functions:log

# Check config:
firebase functions:config:get
```

### Documentation:
- `SETUP_COMPLETE_GUIDE.md` - Overview
- `GOOGLE_DOCS_QUICKSTART.md` - Setup guide
- `WORKFLOW_COMPLETE.md` - Feature guide
- `GOOGLE_DOCS_FIX.md` - Troubleshooting

### Firebase Console:
- View logs: https://console.firebase.google.com
- Analytics: Dashboard → Analytics
- Firestore: Build → Firestore Database
- Functions: Build → Functions

---

## ⏱️ Total Time Breakdown

| Phase | Task | Time |
|-------|------|------|
| 1 | Install dependencies | 2 min |
| 1 | Deploy to Firebase | 3 min |
| 2 | Enable Google APIs | 2 min |
| 2 | Create service account | 3 min |
| 2 | Create Drive folder | 2 min |
| 2 | Configure Firebase | 3 min |
| 3 | Verify & test | 2 min |
| **Total** | | **15-17 min** |

---

## 🎯 Quick Command Reference

```bash
# Full deployment:
firebase deploy

# Functions only:
firebase deploy --only functions

# Check logs:
firebase functions:log --limit 50

# Verify setup:
./verify-google-docs.sh

# Setup Google Docs:
./setup-google-docs.sh

# Local testing:
npm run dev

# View site:
firebase open hosting:site
```

---

## ✨ You're Production Ready!

**Your newspaper CMS is now:**
- ✅ Fully deployed
- ✅ Google Docs integrated
- ✅ Workflow automated
- ✅ Notifications enabled
- ✅ Ready for students

**Start time:** _________
**End time:** _________
**Total time:** _________ (should be ~15 min!)

**🎊 Congratulations! Your newspaper CMS is live!** 🎊

---

**Need help?** Run `./verify-google-docs.sh` or check the docs.

**Ready to launch?** Share the URL with your team and start publishing! 📰
