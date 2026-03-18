# 🚀 Production Deployment Checklist

Quick reference guide for deploying the school newspaper website to production.

---

## Prerequisites

- [ ] Node.js 18+ installed
- [ ] Firebase account (free tier works)
- [ ] Google account (for optional Google APIs)
- [ ] Git repository set up

---

## Phase 1: Firebase Setup (Required)

### 1.1 Create Firebase Project

```bash
# Visit https://console.firebase.google.com/
```

- [ ] Click "Add project" or select existing project
- [ ] Name it (e.g., "school-newspaper-prod")
- [ ] Enable Google Analytics (optional)
- [ ] Wait for project creation to complete

### 1.2 Enable Firebase Services

In your Firebase project:

**Authentication**:
- [ ] Go to Authentication → Sign-in method
- [ ] Enable "Email/Password" provider
- [ ] Enable "Google" provider
- [ ] Add authorized domains (your production domain)

**Firestore Database**:
- [ ] Go to Firestore Database
- [ ] Click "Create database"
- [ ] Start in production mode (we'll deploy rules later)
- [ ] Choose a region (e.g., us-central1)

**Storage**:
- [ ] Go to Storage
- [ ] Click "Get Started"
- [ ] Use default security rules for now

**Cloud Functions** (optional, for Google Docs integration):
- [ ] Go to Functions
- [ ] Upgrade to Blaze (pay-as-you-go) plan if needed

### 1.3 Get Firebase Configuration

- [ ] Go to Project Settings (gear icon)
- [ ] Scroll to "Your apps" section
- [ ] Click "</>" (Web) to add a web app
- [ ] Give it a nickname (e.g., "School Newspaper Web")
- [ ] Copy the firebaseConfig object

### 1.4 Update Environment Variables

```bash
# Copy example file
cp .env.example .env

# Edit .env with your Firebase config
nano .env  # or use your preferred editor
```

Update these values in `.env`:
```env
VITE_FIREBASE_API_KEY=AIza...        # From Firebase config
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_FUNCTIONS_REGION=us-central1
```

- [ ] Firebase config updated in `.env`
- [ ] `.env` file NOT committed to Git (check .gitignore)

---

## Phase 2: Deploy Security Rules (Critical)

### 2.1 Login to Firebase CLI

```bash
# Install Firebase CLI globally (if not already installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize your project (if not already done)
firebase use --add
# Select your project from the list
```

- [ ] Firebase CLI installed
- [ ] Logged in to Firebase
- [ ] Project selected

### 2.2 Deploy Firestore Security Rules

```bash
# Deploy only the security rules
firebase deploy --only firestore:rules
```

Expected output:
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/your-project-id/overview
```

- [ ] Security rules deployed successfully
- [ ] No errors in deployment

### 2.3 Verify Security Rules

```bash
# Visit Firebase Console → Firestore Database → Rules tab
# Should see the deployed rules with getUserRole() function
```

- [ ] Rules visible in Firebase Console
- [ ] `getUserRole()` function present
- [ ] User role protection active

---

## Phase 3: Create Admin User (Required)

### 3.1 Test Local Development

```bash
# Start dev server
npm run dev

# Visit http://localhost:5173/
```

- [ ] App loads without errors
- [ ] Firebase connection working (check browser console)

### 3.2 Sign Up as First User

- [ ] Go to `/login` route
- [ ] Sign up with email/password or Google
- [ ] Note your email/user ID

### 3.3 Promote to Admin (Manual)

1. Go to Firebase Console → Firestore Database
2. Find Collections → `users` → [your-user-id]
3. You should see a document with `role: "reader"` and timestamps
4. Click the document to edit it
5. Change `role` field from `"reader"` to `"admin"`
6. Click "Update"

- [ ] User document found in Firestore
- [ ] Role changed to "admin"
- [ ] Refreshed app and verified admin access

### 3.4 Verify Admin Access

- [ ] Can access `/admin` route
- [ ] Can access `/editor` route
- [ ] Can access `/writer` route
- [ ] Can see admin-specific features

---

## Phase 4: Build & Test Production Bundle

### 4.1 Build for Production

```bash
# Build the app
npm run build
```

Expected output:
```
vite v4.x.x building for production...
✓ built in Xs
dist/index.html                  X kB
dist/assets/index-xxxxx.js      XX kB
```

- [ ] Build completes without errors
- [ ] `dist/` folder created
- [ ] Check bundle sizes are reasonable

### 4.2 Test Production Build Locally

```bash
# Preview production build
npm run preview
```

- [ ] Preview server starts
- [ ] Visit http://localhost:4173/
- [ ] Test all routes (/, /login, /writer, /editor, /admin)
- [ ] Test authentication flow
- [ ] Test role-based access control

---

## Phase 5: Deploy to Hosting

Choose one of the following deployment options:

### Option A: Firebase Hosting (Recommended)

```bash
# Deploy to Firebase Hosting
npm run deploy
# or
firebase deploy --only hosting
```

- [ ] Deployment completes successfully
- [ ] Note the hosting URL (e.g., your-project.web.app)
- [ ] Test live site
- [ ] Verify all features work in production

### Option B: Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow prompts to link project
4. Deploy: `vercel --prod`

**Set Environment Variables** in Vercel Dashboard:
- [ ] Add all `VITE_*` variables from `.env`
- [ ] Redeploy after adding variables

### Option C: Netlify

1. Install Netlify CLI: `npm i -g netlify-cli`
2. Run: `netlify init`
3. Link to Git repository
4. Deploy: `netlify deploy --prod`

**Set Environment Variables** in Netlify Dashboard:
- [ ] Add all `VITE_*` variables from `.env`
- [ ] Redeploy after adding variables

### Post-Deployment Verification

- [ ] Production site loads
- [ ] Firebase connection works (check Network tab)
- [ ] Authentication works
- [ ] Role-based access works
- [ ] Articles display correctly
- [ ] No console errors

---

## Phase 6: Google APIs Setup (Optional)

Skip this if you don't need Google Docs/Sheets integration.

### 6.1 Enable Google Cloud APIs

Visit https://console.cloud.google.com/

- [ ] Select your Firebase project (or create new one)
- [ ] Go to "APIs & Services" → "Library"
- [ ] Enable: Google Docs API
- [ ] Enable: Google Sheets API
- [ ] Enable: Google Drive API

### 6.2 Create Credentials

**API Key**:
- [ ] Go to "APIs & Services" → "Credentials"
- [ ] Click "Create Credentials" → "API Key"
- [ ] (Optional) Restrict key to your domain
- [ ] Copy the API key

**OAuth 2.0 Client ID**:
- [ ] Click "Create Credentials" → "OAuth client ID"
- [ ] Choose "Web application"
- [ ] Add authorized JavaScript origins:
  - http://localhost:5173 (for dev)
  - https://your-production-domain.com
- [ ] Add authorized redirect URIs (same as above)
- [ ] Copy the Client ID

### 6.3 Update Environment Variables

Add to your `.env` file:
```env
VITE_GOOGLE_API_KEY=AIza...
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
```

**For Production Hosting**:
- [ ] Add these variables to your hosting provider's environment settings
- [ ] Redeploy the app

### 6.4 Create Google Sheets & Drive Folder

**Assignments Sheet**:
- [ ] Create a new Google Sheet
- [ ] Name it "Writer Assignments"
- [ ] Copy the spreadsheet ID from URL
- [ ] Add to `.env`: `VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=...`

**Submissions Sheet**:
- [ ] Create another Google Sheet
- [ ] Name it "Editorial Submissions"
- [ ] Copy the spreadsheet ID from URL
- [ ] Add to `.env`: `VITE_GOOGLE_SUBMISSIONS_SHEET_ID=...`

**Drive Folder**:
- [ ] Create a Google Drive folder
- [ ] Name it "School Newspaper Articles"
- [ ] Copy the folder ID from URL
- [ ] Add to `.env`: `VITE_GOOGLE_DRIVE_FOLDER_ID=...`

### 6.5 Deploy Cloud Functions

```bash
# Navigate to functions directory
cd functions

# Install dependencies
npm install

# Deploy functions
cd ..
firebase deploy --only functions
```

- [ ] Functions deployed successfully
- [ ] Test Google Docs creation in app
- [ ] Test Google Sheets sync

---

## Phase 7: Final Production Checklist

### Security

- [ ] Firestore security rules deployed
- [ ] Role-based access working correctly
- [ ] XSS protection active (DOMPurify)
- [ ] No sensitive data in client code
- [ ] `.env` file not in Git repository
- [ ] Environment variables set in hosting provider

### Functionality

- [ ] All routes accessible
- [ ] Authentication working (email + Google)
- [ ] Role hierarchy enforced (reader < writer < editor < admin)
- [ ] Articles display correctly
- [ ] Search functionality works
- [ ] Video embeds work
- [ ] Image uploads work
- [ ] Mobile responsive design works

### Performance

- [ ] Page load time < 3 seconds
- [ ] Images optimized
- [ ] No console errors
- [ ] No console warnings (in production)

### Content

- [ ] Test articles created
- [ ] Categories set up
- [ ] Featured article configured
- [ ] About page updated
- [ ] Contact information current

### Admin Panel

- [ ] Can create new users
- [ ] Can promote users to different roles
- [ ] Can manage articles
- [ ] Can manage site settings
- [ ] Analytics working (if configured)

---

## Troubleshooting Common Issues

### Issue: "Firebase: Error (auth/configuration-not-found)"
**Solution**: Check that you've enabled Email/Password in Firebase Console → Authentication

### Issue: "Permission denied" when accessing Firestore
**Solution**: Deploy security rules with `firebase deploy --only firestore:rules`

### Issue: Admin panel shows "Access Denied"
**Solution**: Manually set your user's role to "admin" in Firestore Console

### Issue: Environment variables not working in production
**Solution**:
- Vercel: Add variables in Settings → Environment Variables
- Netlify: Add in Site settings → Environment variables
- Firebase: Should work from `.env` during build

### Issue: Google APIs not working
**Solution**:
1. Check that APIs are enabled in Google Cloud Console
2. Verify credentials are correct
3. Check authorized domains include your production domain

---

## Maintenance & Updates

### Regular Tasks

**Weekly**:
- [ ] Check Firebase console for errors
- [ ] Review user feedback
- [ ] Monitor storage usage

**Monthly**:
- [ ] Update dependencies: `npm update`
- [ ] Review and moderate user submissions
- [ ] Check analytics

**As Needed**:
- [ ] Add new admin users (promote via Firestore)
- [ ] Update content and articles
- [ ] Respond to issues

### Updating the App

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Build and deploy
npm run build
npm run deploy  # or your hosting provider's deploy command
```

---

## Support Resources

- **Firebase Documentation**: https://firebase.google.com/docs
- **Google Cloud APIs**: https://cloud.google.com/docs
- **Vite Documentation**: https://vitejs.dev/
- **React Router**: https://reactrouter.com/

- **Project Documentation**:
  - `README.md` - General overview
  - `SECURITY_FIXES.md` - Security improvements log
  - `.env.example` - Environment setup guide

---

**Deployment Status**: Ready when checklist complete ✅
**Last Updated**: February 10, 2026
**Next Review**: After first deployment
