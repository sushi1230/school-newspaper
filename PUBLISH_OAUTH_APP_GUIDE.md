# How to Publish Your OAuth App (2 Minutes)

**Goal**: Remove the "Google hasn't verified this app" warning so your entire team can sign in with Google easily.

---

## Why Publish?

✅ **No verification warning** for any user
✅ **Anyone can sign in** with their Google account
✅ **Professional experience** for your team
✅ **No need to add test users** one by one

---

## Step-by-Step Instructions

### Step 1: Open OAuth Consent Screen

Click this link:
```
https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7
```

Or manually navigate:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select project: **ibwheadlight-ee5a7**
3. Click "APIs & Services" → "OAuth consent screen"

---

### Step 2: Verify Required Information is Filled In

Before you can publish, make sure these fields are completed:

#### Required Fields:
- ✅ **App name**: The Headlight (or your newspaper name)
- ✅ **User support email**: Your email address
- ✅ **App logo** (optional but recommended)
- ✅ **Application home page**: https://ibwheadlight.com
- ✅ **Application privacy policy**: https://ibwheadlight.com/privacy (create a simple one if needed)
- ✅ **Application terms of service**: https://ibwheadlight.com/terms (optional)
- ✅ **Authorized domains**: ibwheadlight.com
- ✅ **Developer contact email**: Your email address

If any are missing:
1. Click **"EDIT APP"**
2. Fill in the required fields
3. Click **"SAVE AND CONTINUE"** through all steps
4. Return to the OAuth consent screen

---

### Step 3: Check Scopes

1. On the OAuth consent screen page, click **"EDIT APP"**
2. Click **"SAVE AND CONTINUE"** to get to the **"Scopes"** step
3. Verify these scopes are added:
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/documents`

If scopes are missing:
1. Click **"ADD OR REMOVE SCOPES"**
2. Search for and check:
   - Google Drive API (drive.file)
   - Google Docs API (documents)
3. Click **"UPDATE"**
4. Click **"SAVE AND CONTINUE"**

---

### Step 4: Publish the App

Now you'll see at the top of the OAuth consent screen:

```
Publishing status: Testing    [PUBLISH APP]
```

1. Click the **"PUBLISH APP"** button
2. A confirmation dialog will appear
3. Click **"CONFIRM"**

The status will change to:

```
Publishing status: In production
```

**Done!** ✅

---

## Verification Requirements (Usually Not Needed for School Apps)

Google may require verification if:
- You request sensitive or restricted scopes
- You have a large number of users
- You're collecting sensitive data

**For a school newspaper**, you typically **don't need verification** because:
- Limited user base (school staff only)
- Standard scopes (email, profile, drive, docs)
- Internal use case

If Google asks for verification later, you can:
1. Submit a verification request
2. Or keep it in Testing mode and add team members as test users

---

## What Happens After Publishing?

### For Your Team:
1. Go to login page
2. Click "Sign in with Google"
3. Choose Google account
4. Accept permissions
5. **No warning screen!**
6. Signed in instantly

### For You (Admin):
- Anyone can sign in with any Google account
- You control access through **user roles in Firestore**
- Set roles in the Admin Panel after users sign in

---

## Alternative: Stay in Testing Mode

If you prefer to **not publish** and keep strict control:

1. Stay in "Testing" mode
2. Add team members to **Test users** list:
   - Go to OAuth consent screen
   - Scroll to "Test users" section
   - Click "+ ADD USERS"
   - Add each person's email
   - Click "Save"

**Pros**: More control over who can attempt to sign in
**Cons**: Each person sees warning screen (but can click through)

---

## Troubleshooting

### "PUBLISH APP button is grayed out"
**Fix**: Complete all required fields in Step 2 above

### "Verification required" message
**Fix**: You can still publish, but Google may review later. For school use, this is usually fine.

### "Missing scopes" error
**Fix**: Add the required scopes in Step 3 above

### Users still see verification warning after publishing
**Fix**:
- Clear browser cache
- Try incognito/private window
- Wait 5-10 minutes for changes to propagate

---

## After Publishing: Set Up User Roles

Once someone signs in with Google, you need to set their role:

### Option 1: Admin Panel (Recommended)
1. Sign in as admin (demo account: admin@theheadlight.edu / admin123)
2. Go to Admin Panel → User Management
3. Find the new user
4. Set their role (admin/editor/writer)

### Option 2: Firestore Console
1. Go to [Firestore Console](https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore)
2. Navigate to `users` collection
3. Find user by email
4. Edit document, set `role` field to: `admin`, `editor`, or `writer`

---

## Summary Checklist

- [ ] Open OAuth consent screen
- [ ] Verify all required fields are filled in
- [ ] Check that scopes are configured
- [ ] Click "PUBLISH APP"
- [ ] Click "CONFIRM"
- [ ] Test sign-in with your Google account
- [ ] Set user roles in Admin Panel or Firestore

---

## Need Help?

If you get stuck:
1. Check the troubleshooting section above
2. Make sure all required fields are filled in
3. Try signing in with an incognito window after publishing

**The main thing**: Just click that "PUBLISH APP" button and you're 90% done! 🚀
