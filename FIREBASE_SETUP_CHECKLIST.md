# Firebase Setup Checklist - What You Need to Do

Your app is deployed but needs Firebase services enabled! Here's your simple checklist:

## ✅ Already Done
- [x] Firebase project created (ibwheadlight-ee5a7)
- [x] Site deployed to Firebase Hosting
- [x] Firestore Database enabled
- [x] Firestore security rules deployed

## 🔧 What You Need To Do Now (15 minutes)

### 1. Enable Authentication (5 min) ⚠️ **REQUIRED FOR SIGN-IN**

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication

1. Click **"Get Started"** (if shown)
2. Click **"Sign-in method"** tab
3. Enable **Email/Password**:
   - Click "Email/Password"
   - Toggle "Enable" ON
   - Click "Save"
4. Enable **Google** (recommended):
   - Click "Google"
   - Toggle "Enable" ON
   - Select your support email
   - Click "Save"

### 2. Create Your First Admin User (3 min) ⚠️ **REQUIRED**

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/users

1. Click **"Add user"**
2. Enter YOUR email and create a password
3. Click "Add user"
4. **Copy the User UID** (you'll need it in step 3)

### 3. Give Yourself Admin Role (5 min) ⚠️ **REQUIRED**

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore

1. Click **"Start collection"** (or go to existing `users` collection)
2. Collection ID: **users**
3. Click **"Add document"**
4. Document ID: **[paste your User UID from step 2]**
5. Add field:
   - Field name: **role**
   - Type: **string**
   - Value: **admin**
6. Add another field:
   - Field name: **createdAt**
   - Type: **timestamp**
   - Click "Set to current time"
7. Click **"Save"**

### 4. Enable Firebase Storage (2 min) - OPTIONAL

**Go to:** https://console.firebase.google.com/project/ibwheadlight-ee5a7/storage

1. Click **"Get Started"**
2. Click "Next" (keep production mode - we have security rules)
3. Select location: **us-central1** (or your preferred region)
4. Click "Done"

After this, run:
```bash
firebase deploy --only storage
```

## 🎉 Test Your Setup

After completing steps 1-3:

1. Go to: **https://ibwheadlight-ee5a7.web.app/login**
2. Sign in with the email/password you created
3. You should be redirected to: `/admin` (admin dashboard)

## 🚨 Having Issues?

### "Sign in failed" error
- Make sure you completed Step 1 (Enable Authentication)
- Check that Email/Password is enabled with toggle ON

### "Access Denied" or wrong role
- Make sure you completed Step 3 (Add role in Firestore)
- Document ID in Firestore must match your User UID exactly
- Role value must be exactly: **admin** (lowercase)

### Can't see admin dashboard
- Clear your browser cache (Cmd+Shift+R / Ctrl+Shift+R)
- Check Firestore to verify role field exists

## 📊 Quick Links

| Service | Link |
|---------|------|
| Authentication Setup | https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication |
| Firestore Database | https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore |
| Storage | https://console.firebase.google.com/project/ibwheadlight-ee5a7/storage |
| Your Live Site | https://ibwheadlight-ee5a7.web.app |
| Login Page | https://ibwheadlight-ee5a7.web.app/login |

## 📝 Optional: Add More Users

After you're set up, you can add more users:

1. Go to Authentication → Users
2. Add user with email/password
3. Copy their UID
4. Go to Firestore → users collection
5. Add document with their UID
6. Set role to: `admin`, `editor`, `writer`, or `reader`

## 🔒 Security

Your Firestore and Storage rules are already deployed and configured to:
- Only let admins modify user roles
- Only let authenticated users access protected data
- Enforce role-based permissions

---

**Start with Steps 1-3 above and your sign-in will work!**
