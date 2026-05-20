# 🚀 Complete Google Integration Setup Guide

## Current Issues
❌ Google Docs: Mock mode (not creating real docs)
❌ Google Sheets: Not configured
❌ Google Login: Firebase Auth not enabled

## Let's Fix Everything! (15 minutes)

---

## Part 1: Enable Firebase Google Authentication (Required)

### Step 1: Open Firebase Console
I'm opening this for you now, or visit:
**https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/providers**

### Step 2: Enable Google Provider
1. Look for **"Google"** in the Sign-in providers list
2. Click on **"Google"**
3. Toggle **"Enable"** switch to ON
4. **Support email:** Enter your email address
5. Click **"Save"**

**Screenshot guide:**
```
Sign-in method tab
├─ Email/Password: [Enabled/Disabled]
├─ Google: [Currently Disabled] ← CLICK THIS
│   ├─ Enable toggle: [OFF] → Turn ON
│   ├─ Support email: [Enter your email]
│   └─ Save button: [Click]
```

### Step 3: Configure OAuth Consent Screen
Visit: **https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7**

1. **User Type:** Select "External"
2. **App name:** The Headlight
3. **User support email:** Your email
4. **Developer contact:** Your email
5. Click **"Save and Continue"**
6. **Scopes:** Skip (click "Save and Continue")
7. **Test users:** Add your Google email
8. Click **"Back to Dashboard"**

### Step 4: Verify OAuth Client
Visit: **https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7**

1. Find **"Web client (auto created by Google Service)"**
2. Click to edit
3. **Authorized JavaScript origins:**
   - Add: `http://localhost:5173`
   - Add: `https://ibwheadlight-ee5a7.firebaseapp.com`
4. **Authorized redirect URIs:**
   - Add: `http://localhost:5173/__/auth/handler`
   - Add: `https://ibwheadlight-ee5a7.firebaseapp.com/__/auth/handler`
5. Click **"Save"**

---

## Part 2: Set Up Google Sheets Integration

### Step 1: Create Google Sheets for Tracking

#### A. Create Assignments Sheet
1. Go to: https://sheets.google.com
2. Click **"Blank"** to create new sheet
3. **Name it:** "Headlight - Article Assignments"
4. **Add headers** (Row 1):
   ```
   Assignment ID | Title | Category | Assigned To | Due Date | Status | Created Date
   ```
5. Copy the **Sheet ID** from URL:
   - URL looks like: `https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit`
   - Copy the part that says `SHEET_ID_HERE`

#### B. Create Submissions Sheet
1. Create another new sheet
2. **Name it:** "Headlight - Article Submissions"
3. **Add headers** (Row 1):
   ```
   Article ID | Title | Author | Status | Submitted Date | Word Count | Google Doc Link
   ```
4. Copy the **Sheet ID** from URL

### Step 2: Share Sheets with Service Account
1. In each sheet, click **"Share"** button
2. Add this email: `headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com`
3. Give **"Editor"** permission
4. Uncheck "Notify people"
5. Click **"Share"**

### Step 3: Update .env File
Add the Sheet IDs to your `.env` file:

```bash
# Replace these lines:
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=your_assignments_spreadsheet_id_here
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=your_submissions_spreadsheet_id_here

# With actual IDs:
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=1abc123def456ghi789...
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=1xyz987uvw654rst321...
```

---

## Part 3: Enable Real Authentication

### After completing Part 1 above:

1. **Update `.env` file:**
   ```bash
   # Change this line:
   VITE_FORCE_MOCK_AUTH=true

   # To:
   VITE_FORCE_MOCK_AUTH=false
   ```

2. **Restart dev server:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

3. **Test sign-in:**
   - Visit: http://localhost:5173/
   - Click "Sign in with Google"
   - Choose your Google account
   - Grant permissions

---

## Part 4: Test Everything

### Test 1: Google Sign-In
1. Visit: http://localhost:5173/
2. Click "Sign in with Google"
3. ✅ Should redirect to Google
4. ✅ Should sign you in
5. ✅ Should show your name/email

### Test 2: Create Real Google Doc
1. After signing in, go to Dashboard
2. Create new article
3. Click "Create with Google Doc"
4. ✅ Real Google Doc should be created
5. ✅ Click link - should open actual doc
6. ✅ Edit doc - should sync back

### Test 3: Google Sheets Sync
1. Create article
2. ✅ Should appear in Submissions sheet
3. Update article status
4. ✅ Should update in sheet

---

## Quick Checklist

### Before Testing:
- [ ] Firebase: Google Auth provider enabled
- [ ] Google Cloud: OAuth consent screen configured
- [ ] Google Cloud: OAuth client redirect URIs added
- [ ] Google Sheets: Assignments sheet created
- [ ] Google Sheets: Submissions sheet created
- [ ] Google Sheets: Shared with service account
- [ ] .env: Sheet IDs added
- [ ] .env: Mock auth disabled
- [ ] Dev server: Restarted

### Should Work Now:
- [ ] Sign in with Google works
- [ ] Create article creates real Google Doc
- [ ] Google Doc link opens real document
- [ ] Articles sync to Google Sheets
- [ ] Background sync works

---

## Troubleshooting

### "This app is not verified"
- Click "Advanced"
- Click "Go to The Headlight (unsafe)"
- For production: Submit app for verification

### "Unauthorized domain"
- Check Firebase Console → Authentication → Settings
- Ensure `localhost` is in authorized domains

### "Popup blocked"
- Allow popups for localhost:5173
- Or use redirect instead of popup

### Still seeing mock mode
- Check `.env` has `VITE_FORCE_MOCK_AUTH=false`
- Hard refresh browser (Ctrl+Shift+R)
- Clear localStorage in DevTools

### Google Sheets not working
- Verify service account email is correct
- Check sheets are shared with Editor permission
- Verify Sheet IDs are correct in .env

---

## Summary

**Total time:** ~15 minutes

**3 main steps:**
1. Enable Firebase Google Auth (5 min)
2. Create & configure Google Sheets (5 min)
3. Update .env and test (5 min)

**Result:**
✅ Real Google authentication
✅ Real Google Docs creation
✅ Google Sheets integration
✅ Full functionality

**Status after setup:**
- Sign in with Google: ✅ Works
- Create Google Docs: ✅ Real documents
- Google Sheets tracking: ✅ Synced
- Background sync: ✅ Functional
- Production ready: ✅ Yes

---

## Need Help?

**Firebase Console:** https://console.firebase.google.com/project/ibwheadlight-ee5a7
**Google Cloud Console:** https://console.cloud.google.com/
**Current Issues:** Let me know what error you see!

---

**Ready? Start with Part 1!** 🚀
