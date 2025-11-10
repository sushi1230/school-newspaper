# Complete Cloud Run + GitHub CI/CD + User Roles Setup

This is your master guide for:
1. ✅ Automatic deployment with Google Cloud Run
2. ✅ GitHub CI/CD triggers automatic builds on commits
3. ✅ User roles and admin privilege management in Firestore

---

## 🎯 What You'll Have When Done

- **Automatic Deployment**: Push to GitHub → Auto-deploy to Cloud Run
- **Zero Downtime**: Revisions allow instant rollback
- **Role-Based Access**: Admin, Editor, Writer, Reader roles in Firestore
- **User Management**: Admin interface to promote/demote users
- **Production Ready**: Scalable, secure, professional setup

---

## 📋 Complete Setup Checklist

### Phase 1: Cloud Run Infrastructure (30 minutes)
- [ ] Create Dockerfile (already created ✅)
- [ ] Create .dockerignore (already created ✅)
- [ ] Create cloudbuild.yaml (already created ✅)
- [ ] Enable Cloud Build API
- [ ] Enable Cloud Run API
- [ ] Connect GitHub repository to Cloud Build
- [ ] Create Cloud Build trigger
- [ ] Deploy first Cloud Run service
- [ ] Test deployment

### Phase 2: User Roles System (45 minutes)
- [ ] Update AuthContext.jsx to use Firestore roles
- [ ] Create User Management page
- [ ] Deploy User Management route
- [ ] Update Firestore security rules
- [ ] Create first admin user
- [ ] Test role-based access control

### Phase 3: Team Setup (ongoing)
- [ ] Add team members to Firestore
- [ ] Promote key people to admin
- [ ] Give editors access to `/editor`
- [ ] Give writers access to `/writer`
- [ ] Monitor access logs

---

## ⚡ Quick Setup (Follow This!)

### Step 1: Enable Google Cloud APIs (5 min)

```bash
# In Google Cloud Console:
# 1. Search for "Cloud Build"
# 2. Click "Enable API"
# 3. Search for "Cloud Run"
# 4. Click "Enable API"
```

### Step 2: Connect GitHub to Cloud Build (10 min)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select `school-newspaper` project
3. Go to **Cloud Build** → **Settings**
4. Under "GitHub", click **"Connect repository"**
5. Authorize Google Cloud
6. Select your `school-newspaper` repo
7. Click **"Connect"**

### Step 3: Create Cloud Build Trigger (10 min)

1. Go to **Cloud Build** → **Triggers**
2. Click **"Create Trigger"**
3. Settings:
   - **Name**: `Deploy to Cloud Run`
   - **Event**: `Push to a branch`
   - **Branch**: `main` (or your primary branch)
   - **Build config**: `Cloud Build configuration file`
   - **Location**: `cloudbuild.yaml`
4. Click **"Create"**

### Step 4: Deploy Cloud Run Service (5 min)

```bash
# In your terminal:
cd /Users/wfagan5911/school-newspaper

# First deployment
gcloud run deploy school-newspaper \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --platform managed
```

### Step 5: Set Environment Variables (10 min)

1. Go to **Cloud Run** → `school-newspaper` service
2. Click **"Edit & Deploy New Revision"**
3. Under **Container**, expand **"Environment variables"**
4. Add all from your `.env` file:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   ... (copy all VITE_ variables from .env)
   ```
5. Click **"Deploy"**

### Step 6: Test Automatic Deployment (5 min)

```bash
# Make a test change
echo "// Test comment" >> src/App.jsx

# Commit and push
git add .
git commit -m "Test CI/CD pipeline"
git push origin main

# Watch the deployment
# Go to Cloud Build → History
# See it build and deploy automatically in 2-5 minutes!
```

### Step 7: Set Up User Roles (45 min)

Follow **USER_ROLES_AND_PRIVILEGES.md** for:
- Updating AuthContext to use Firestore
- Creating User Management interface
- Promoting admins
- Setting security rules

---

## 🔑 Key Files Created

| File | Purpose |
|------|---------|
| `Dockerfile` | Instructions to build Docker image |
| `.dockerignore` | Files to exclude from Docker build |
| `cloudbuild.yaml` | CI/CD pipeline configuration |
| `CLOUD_RUN_CI_CD_SETUP.md` | Detailed Cloud Run guide |
| `USER_ROLES_AND_PRIVILEGES.md` | User roles and admin guide |

---

## 📊 How It Works

### When You Push Code

```
git push origin main
       ↓
GitHub → Cloud Build (automatic trigger)
       ↓
Cloud Build reads cloudbuild.yaml
       ↓
Builds Docker image
       ↓
Pushes to Google Container Registry
       ↓
Deploys to Cloud Run
       ↓
Your changes are LIVE in 2-5 minutes ✅
```

### When Someone Signs In

```
User clicks "Sign In"
       ↓
Google OAuth popup
       ↓
FirebaseAuth creates/updates user
       ↓
AuthContext fetches user role from Firestore /users/{uid}
       ↓
Show appropriate dashboard based on role ✅
```

### When Admin Changes Someone's Role

```
Admin goes to /admin/users
       ↓
Selects user → changes role dropdown
       ↓
Firestore updates /users/{uid}.role
       ↓
User signs out/back in
       ↓
New role takes effect ✅
```

---

## 🚀 Deployment Process

### For Quick Changes:
```bash
git add .
git commit -m "Fix header styling"
git push origin main
# Auto-deployed in 2-5 minutes!
```

### To Rollback (if something breaks):
1. Go to **Cloud Run** → `school-newspaper`
2. Click **"Revisions"** tab
3. Find previous working version
4. Click **"Manage Traffic"**
5. Route 100% to previous revision
6. **Done!** Changes revert in seconds ✅

### To Monitor Deployment:
1. **Cloud Build**: See build logs and status
2. **Cloud Run**: See deployment revisions and traffic
3. **Cloud Run Logs**: See application errors in real-time

---

## 👥 Managing Users and Roles

### To Make Someone Admin:
1. They sign in at `/login`
2. You go to `/admin/users`
3. Find their email
4. Change role to "Admin"
5. They now have admin access ✅

### Roles Available:
- **reader**: View published articles only
- **writer**: Submit articles, view dashboards
- **editor**: Review articles, publish, manage content
- **admin**: Manage users, site settings, analytics

### Security:
- Roles stored in Firestore (secure)
- Firestore rules enforce role access
- Admin can only be set by other admins
- Changes take effect immediately

---

## 🛠️ Troubleshooting

### Cloud Build fails to deploy
1. Check **Cloud Build** → **History**
2. Click failed build
3. See the error in **Build logs**
4. Common issues:
   - Missing environment variables → Add to Cloud Run
   - Build timeout → Check node_modules size
   - Docker build fails → Test locally with `docker build .`

### Cloud Run shows blank page
1. Check **Cloud Run** → **Logs**
2. See error messages
3. Common fixes:
   - Restart service
   - Check environment variables are set
   - Verify `.env` values are correct

### Users can't access their dashboard
1. Check their role in Firestore `/users/{uid}`
2. Verify Firestore security rules are deployed
3. Clear browser cache
4. Sign out and back in

### Admin access not working
1. Verify user exists in Firestore `/users/{uid}`
2. Check `role` field = "admin"
3. Verify security rules allow admin access
4. Check browser console for errors (F12)

---

## 🔒 Security Best Practices

### Environment Variables:
- ✅ Store in Cloud Run (not in code)
- ✅ Never commit `.env` to Git
- ✅ Rotate Firebase keys periodically

### User Access:
- ✅ Only admins can manage users
- ✅ Roles stored securely in Firestore
- ✅ Security rules enforce permissions
- ✅ Google Auth only allows authorized accounts

### Deployment:
- ✅ GitHub integration authenticated
- ✅ Cloud Build service account has limited permissions
- ✅ Cloud Run service is behind Google's infrastructure
- ✅ Automatic HTTPS with Google's certificates

---

## 📈 Next Steps

1. **Complete Phase 1**: Set up Cloud Run infrastructure
   - Follow the "Quick Setup" section above
   - Test automatic deployment

2. **Complete Phase 2**: Set up user roles
   - Read USER_ROLES_AND_PRIVILEGES.md
   - Update AuthContext
   - Create User Management page

3. **Complete Phase 3**: Team setup
   - Add team members to Firestore
   - Promote admins
   - Grant access to dashboards

---

## 🎯 Success Criteria

You'll know everything is working when:

- ✅ You push code → See it deployed in 2-5 minutes
- ✅ Admins can access `/admin` → See user management
- ✅ Editors can access `/editor` → See article management
- ✅ Writers can access `/writer` → See assignment tracking
- ✅ Readers see public articles → No dashboard access
- ✅ Admin can change anyone's role → Immediate effect
- ✅ Old deployments are in Cloud Run history → Easy rollback

---

## 📞 Getting Help

### For Cloud Run issues:
→ Read **CLOUD_RUN_CI_CD_SETUP.md**

### For user roles issues:
→ Read **USER_ROLES_AND_PRIVILEGES.md**

### For Firebase issues:
→ Check Firebase Console → Firestore Logs

### For deployment issues:
→ Check Cloud Build → History → Build Logs

---

## 🎉 You're Ready!

Your newspaper app is now set up for:
- **Professional deployment** with Cloud Run
- **Automatic updates** on every GitHub push
- **Secure access control** with role-based permissions
- **Easy team management** with admin interface

**Start with the "Quick Setup" section above and follow each step!** 🚀

---

**Questions?** Check the detailed guides:
- CLOUD_RUN_CI_CD_SETUP.md
- USER_ROLES_AND_PRIVILEGES.md
- SETUP_GUIDE.md
- DEVELOPER_GUIDE.md
