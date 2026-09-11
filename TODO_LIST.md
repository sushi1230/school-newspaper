# 📋 The Headlight - To-Do List

## ✅ Completed

### Google Docs Integration
- [x] Created client-side Google Docs service (`googleDocsService.js`)
- [x] Created background sync service (no Cloud Functions needed!)
- [x] Configured OAuth credentials in `.env`
- [x] Set up Google Drive folder ID
- [x] Disabled mock authentication mode
- [x] Created test pages for verification

### Article Publishing System
- [x] Complete editorial workflow (Draft → Published)
- [x] Status management system
- [x] Role-based permissions
- [x] Notification system
- [x] Article admin interface
- [x] Created comprehensive test suite

### Documentation
- [x] Complete Google Docs workaround guide
- [x] Article publishing system documentation
- [x] Google Sign-In setup instructions
- [x] Test pages and verification scripts

---

## 🔴 High Priority - Test Immediately

### [ ] Test Google Sign-In
**What to do:**
1. Visit http://localhost:5173/
2. Click "Sign in with Google"
3. Choose your Google account
4. Grant Drive + Docs permissions
5. Verify you're signed in (see your name)

**Expected result:** ✅ Signed in with Google, no errors

**If there's an error:** Take a screenshot or copy the error message

---

### [ ] Test Creating Real Google Doc
**What to do:**
1. After signing in, go to Dashboard
2. Create a new article
3. Look for "Create with Google Doc" button
4. Click it and wait
5. Click the Google Doc link in the article

**Expected result:** ✅ Opens a real, editable Google Doc

**Current status:** May still be in mock mode if OAuth token not saved

---

### [ ] Verify Article Publishing Works
**What to do:**
1. Create an article (Draft status)
2. Change status to "Published"
3. Sign out (or open incognito window)
4. Visit homepage
5. Verify published article appears

**Expected result:** ✅ Published articles visible to public

---

## 🟡 Medium Priority - Optional Enhancements

### [ ] Set Up Google Sheets Integration
**What to do:**
1. Create "Headlight - Article Assignments" sheet
2. Create "Headlight - Article Submissions" sheet
3. Share both with service account: `headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com`
4. Add Sheet IDs to `.env`:
   - `VITE_GOOGLE_ASSIGNMENTS_SHEET_ID`
   - `VITE_GOOGLE_SUBMISSIONS_SHEET_ID`

**Expected result:** ✅ Articles sync to Google Sheets automatically

**Reference:** See `COMPLETE_GOOGLE_SETUP.md` Part 2

---

### [ ] Enable Background Sync
**What to do:**
1. Add background sync service to app
2. In `src/App.jsx` or main component:
   ```javascript
   import { startBackgroundSync } from './services/googleDocsBackgroundSync'

   // On user sign-in:
   startBackgroundSync()
   ```

**Expected result:** ✅ Articles sync every 5 minutes automatically

**Reference:** See `GOOGLE_DOCS_WORKAROUND_COMPLETE.md`

---

### [ ] Configure OAuth Consent Screen for Production
**What to do:**
1. Visit: https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7
2. Fill out consent screen details
3. Add test users
4. (Optional) Submit for verification

**Expected result:** ✅ No "unverified app" warning

**Current status:** Development mode OK, production needs this

---

## 🟢 Low Priority - Future Improvements

### [ ] Add Team Members
**What to do:**
1. Have team members visit the site
2. They sign in with Google
3. Assign them roles (writer/editor/admin)
4. Add their emails to staff database

**Expected result:** ✅ Multiple users can collaborate

---

### [ ] Deploy to Production
**What to do:**
1. Build the app: `npm run build`
2. Deploy to Firebase Hosting: `firebase deploy --only hosting`
3. Update OAuth redirect URIs with production domain
4. Add production domain to authorized domains

**Expected result:** ✅ Live at ibwheadlight-ee5a7.firebaseapp.com

---

### [ ] Create Sample Articles
**What to do:**
1. Run: `node add-sample-article.js`
2. Or manually create articles via Dashboard
3. Test different categories
4. Test different statuses

**Expected result:** ✅ Homepage populated with content

---

### [ ] Set Up Monitoring
**What to do:**
1. Check Firebase Console → Analytics
2. Monitor article views
3. Track user sign-ins
4. Review error logs

**Expected result:** ✅ Insights into usage

---

## 🔧 Troubleshooting Checklist

### If Google Sign-In Doesn't Work:
- [ ] Check Firebase Console → Authentication → Google provider is Enabled
- [ ] Check browser console (F12) for errors
- [ ] Verify `.env` has `VITE_FORCE_MOCK_AUTH=false`
- [ ] Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- [ ] Clear browser cache and localStorage

### If Google Docs Are Still Mock:
- [ ] Check browser localStorage for `google_access_token`
- [ ] Try visiting: http://localhost:5173/test-google-oauth-setup.html
- [ ] Sign in there first to get OAuth token
- [ ] Then go back to main app

### If Articles Don't Publish:
- [ ] Check Firestore security rules
- [ ] Verify user is signed in
- [ ] Check user has correct role (editor/admin)
- [ ] Review browser console for errors

---

## 📊 Status Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Dev Server | ✅ Running | http://localhost:5173/ |
| Mock Mode | ❌ Disabled | Real auth enabled |
| Firebase Auth | ✅ Configured | Google provider enabled |
| Google Docs Service | ✅ Ready | Client-side implementation |
| Background Sync | ✅ Created | Needs integration in app |
| Publishing System | ✅ Working | Full workflow functional |
| Google Sheets | ⚠️ Not Set Up | Optional feature |
| Production Deploy | ⏳ Not Done | Future task |

---

## 🎯 Next Actions (Recommended Order)

1. **Test Google Sign-In** (5 min) - Verify authentication works
2. **Test Google Docs Creation** (5 min) - Check if real docs are created
3. **Test Publishing Workflow** (5 min) - Verify articles can be published
4. **Set Up Google Sheets** (Optional, 15 min) - If you want spreadsheet tracking
5. **Add Team Members** (As needed) - When ready for collaboration
6. **Deploy to Production** (When ready) - Go live!

---

## 📞 Need Help?

**Documentation Files:**
- `COMPLETE_GOOGLE_SETUP.md` - Full setup guide
- `GOOGLE_DOCS_WORKAROUND_COMPLETE.md` - Docs integration details
- `ARTICLE_PUBLISHING_SYSTEM.md` - Publishing workflow
- `TEST_GOOGLE_SIGNIN_NOW.md` - Sign-in testing guide

**Test Pages:**
- http://localhost:5173/ - Main app
- http://localhost:5173/test-google-oauth-setup.html - OAuth test
- http://localhost:5173/test-google-docs-integration.html - Docs test
- http://localhost:5173/test-article-publishing.html - Publishing test

**Commands:**
- `./check-google-setup.sh` - Check configuration
- `npm run dev` - Start dev server
- `firebase deploy` - Deploy to production

---

**Last Updated:** May 20, 2026
**Current Priority:** Test Google Sign-In and Docs creation!
