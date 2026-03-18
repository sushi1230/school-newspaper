# Enable Firebase Authentication

Your sign-in feature needs Firebase Authentication to be enabled. Follow these steps:

## Step 1: Go to Firebase Console Authentication

1. Open: **https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication**
2. You should see the Authentication page

## Step 2: Enable Email/Password Authentication

1. Click on the **"Sign-in method"** tab
2. Under "Sign-in providers", find **"Email/Password"**
3. Click on **Email/Password**
4. Toggle **"Enable"** to ON
5. Click **"Save"**

## Step 3: Enable Google Sign-In (Optional but Recommended)

1. Still in the "Sign-in method" tab
2. Find **"Google"** in the providers list
3. Click on **Google**
4. Toggle **"Enable"** to ON
5. For "Project support email", select your email from dropdown
6. Click **"Save"**

## Step 4: Add Your First Admin User

After enabling Email/Password:

### Option A: Use Firebase Console (Easier)
1. Go to the **"Users"** tab in Authentication
2. Click **"Add user"**
3. Enter:
   - **Email**: your@email.com (use your actual email)
   - **Password**: Create a strong password
4. Click **"Add user"**
5. **Important**: Remember this email/password!

### Option B: Sign up through your app
1. After enabling authentication, visit: https://ibwheadlight-ee5a7.web.app/login
2. Use the email/password form to create an account
3. This will create a user in Firebase

## Step 5: Give Your User Admin Role

After creating the first user, you need to give them admin privileges:

1. In Firebase Console, go to **Firestore Database**
2. Click **"Start collection"**
3. Collection ID: **users**
4. Click **"Next"**
5. Document ID: **[paste the user UID from Authentication Users tab]**
   - To get UID: Go to Authentication → Users → Copy the "User UID"
6. Add these fields:
   - Field: **role**, Type: **string**, Value: **admin**
   - Field: **createdAt**, Type: **timestamp**, Value: [click "Set to current time"]
7. Click **"Save"**

## Current Login Page Demo Accounts

The login page shows these demo accounts:
- admin@theheadlight.edu / admin123
- editor@theheadlight.edu / editor123
- writer@theheadlight.edu / writer123

**These only work with mock authentication (local development).** For production, you need to:
1. Enable Firebase Auth (steps above)
2. Create real user accounts
3. Assign roles in Firestore

## Quick Setup Summary

**Minimum to get sign-in working:**
1. ✅ Enable Email/Password in Firebase Console
2. ✅ Create your first user (via Console or app)
3. ✅ Add user role in Firestore (role: "admin")

**Optional enhancements:**
- Enable Google Sign-In for easier login
- Add more users through the Authentication tab
- Assign different roles (admin, editor, writer, reader)

## Test Your Authentication

After setup:
1. Go to: https://ibwheadlight-ee5a7.web.app/login
2. Try signing in with your created credentials
3. You should be redirected based on your role:
   - Admin → `/admin`
   - Editor → `/editor`
   - Writer → `/writer`
   - Reader → `/` (home)

## Firestore Security Rules

Your Firestore rules (in `firestore.rules`) already handle role-based access control. Make sure to deploy them:

```bash
firebase deploy --only firestore:rules
```

This ensures only admins can update user roles and access sensitive data.

## Firebase Console Quick Links

- **Authentication**: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication
- **Firestore**: https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore
- **Project Settings**: https://console.firebase.google.com/project/ibwheadlight-ee5a7/settings/general

---

**Need help?** Let me know which step you're stuck on!
