# Deploying to ibwheadlight.com - Complete Guide

This guide explains how to replace the current WordPress site with your new React newspaper app.

## ⚠️ Important Before Starting

Your current site at ibwheadlight.com is **WordPress-based** with significant content and functionality. This deployment will **replace it with the React app**.

**Before proceeding:**
1. ✅ Backup your WordPress database
2. ✅ Backup all WordPress files
3. ✅ Export all articles/content from WordPress
4. ✅ Get team approval

---

## 📋 Deployment Options

### Option 1: Firebase Hosting (RECOMMENDED)
**Best for:** Easy setup, integrated with your Firebase backend
- ✅ Free tier covers most use cases
- ✅ Automatic HTTPS
- ✅ CDN included
- ✅ Deployment from Git
- ⏱️ Setup time: 30 minutes

### Option 2: GitHub Pages
**Best for:** Simple static sites
- ✅ Free
- ✅ Direct Git integration
- ✅ No configuration needed
- ❌ Can't use backend APIs easily
- ⏱️ Setup time: 10 minutes

### Option 3: Traditional Hosting
**Best for:** Full control
- ✅ More control
- ✅ Custom backend
- ❌ More complex
- ❌ Costs money
- ⏱️ Setup time: Variable

**We'll use Option 1 (Firebase Hosting) - it's the best fit for your setup.**

---

## Step 1: Update Configuration

### Update package.json

Edit `package.json` to point to your domain:

```json
{
  "homepage": "https://ibwheadlight.com",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "deploy": "firebase deploy"
  }
}
```

**Changed from:** `"homepage": "https://sushi1230.github.io/school-newspaper"`
**Changed to:** `"homepage": "https://ibwheadlight.com"`

### Update vite.config.js (if needed)

No changes needed if you're using the root path. Your current setup should work fine.

---

## Step 2: Build for Production

### Build the App

```bash
cd /Users/wfagan5911/school-newspaper
npm run build
```

This creates a `dist/` folder with optimized files ready to deploy.

**Output should look like:**
```
✓ built in 2.45s
```

### Verify Build

```bash
ls -lah dist/
```

You should see:
- `index.html` (main page)
- `assets/` (JavaScript/CSS bundles)
- Other static files

---

## Step 3: Set Up Firebase Hosting

### Install Firebase CLI

If you haven't already:
```bash
npm install -g firebase-tools
```

### Initialize Firebase Hosting

```bash
firebase init hosting
```

When prompted:
- **Select project:** Choose your `school-newspaper` Firebase project
- **Directory:** Enter `dist` (this is where the build goes)
- **SPA:** Answer `Yes` (single-page app)
- **Overwrite index.html:** Answer `No`

### Updated firebase.json

Your `firebase.json` should look like:
```json
{
  "hosting": {
    "public": "dist",
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
  }
}
```

---

## Step 4: Deploy to Firebase

### Deploy the App

```bash
npm run build
firebase deploy --only hosting
```

This will output:
```
✔ Deploy complete!
Project Console: https://console.firebase.google.com/project/school-newspaper
Hosting URL: https://school-newspaper-xxxxx.web.app
```

**Note the Hosting URL** - you'll need this for domain setup.

---

## Step 5: Connect Your Domain

### Option A: Using Firebase Console (EASIEST)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your `school-newspaper` project
3. Go to **Hosting** (left sidebar)
4. Click **Connect Domain**
5. Enter: `ibwheadlight.com`
6. Firebase will show DNS records you need to add

### Option B: Manual DNS Setup

See [`DOMAIN_SETUP.md`](./DOMAIN_SETUP.md) for detailed DNS instructions.

---

## Step 6: Verify Domain Connection

### Test Your Domain

1. Wait 24-48 hours for DNS to propagate (sometimes faster)
2. Visit https://ibwheadlight.com
3. Should show your newspaper app

### Check SSL Certificate

Firebase automatically provides HTTPS certificate. You should see:
- 🔒 Green lock in browser
- No security warnings

### Monitor Deployment

In Firebase Console → Hosting → Activity:
- See deployment history
- Check error logs
- Monitor traffic

---

## Deployment Checklist

Before you deploy, make sure:

### Environment Variables ✅
- [ ] `.env` file exists locally
- [ ] All Firebase values are correct
- [ ] All Google API values are correct

### Content Preparation ✅
- [ ] WordPress site is backed up
- [ ] Articles/content are exported (if migrating)
- [ ] Media files are saved

### Build & Testing ✅
- [ ] Run `npm run build` successfully
- [ ] Dist folder created
- [ ] Test locally: `npm run dev`
- [ ] All pages load correctly

### Firebase Setup ✅
- [ ] Firebase project is ready
- [ ] Hosting is configured
- [ ] Firestore collections are set up
- [ ] Storage rules are deployed
- [ ] Security rules are deployed

### Domain Setup ✅
- [ ] Domain registrar access (GoDaddy, Namecheap, etc)
- [ ] DNS records noted
- [ ] Ready to add DNS records

### Final Checks ✅
- [ ] Build is successful
- [ ] Firebase deploy is successful
- [ ] DNS records are added
- [ ] Domain resolves to app
- [ ] Test all features work

---

## Deployment Commands Reference

### Local Development
```bash
npm install        # Install dependencies
npm run dev        # Start local server
```

### Building for Production
```bash
npm run build      # Create optimized build
npm run preview    # Preview production build locally
```

### Deploying to Firebase
```bash
firebase login     # Login to Firebase
firebase init      # Initialize (only first time)
firebase deploy    # Deploy to Firebase Hosting
firebase deploy --only hosting  # Deploy only hosting
```

### Monitor & Debug
```bash
firebase hosting:channel:list           # See deployment channels
firebase hosting:channel:delete CHANNEL  # Delete a channel
firebase functions:log                   # See function logs
```

---

## File Size & Performance

### Typical Bundle Size
- JavaScript: 100-200 KB
- CSS: 20-50 KB
- HTML: 5-10 KB
- **Total: 150-300 KB gzipped** (very fast!)

### Performance Tips
1. Images are optimized by Vite
2. Minification happens automatically
3. CSS is tree-shaken (removes unused styles)
4. Code splitting is automatic

---

## After Deployment

### Monitor Your Site

1. **Check Firebase Console:**
   - Hosting → Activity (see deployments)
   - Analytics (see traffic)
   - Errors (see issues)

2. **Test Key Features:**
   - [ ] Homepage loads
   - [ ] Articles display
   - [ ] Search works
   - [ ] Sign-in works (`/login`)
   - [ ] Writer dashboard loads (`/writer`)
   - [ ] Editor dashboard loads (`/editor`)

3. **Social Media:**
   - Update links to new site
   - Update Instagram/TikTok links
   - Test sharing works

### Redirect Old WordPress

If you want to keep WordPress content available:
1. Move WordPress to `old.ibwheadlight.com` or `wp.ibwheadlight.com`
2. Add redirect from main domain to React app
3. Users can access old content if needed

---

## Troubleshooting Deployment

### Error: "Firebase project not found"
```bash
firebase use school-newspaper  # Select the right project
firebase deploy
```

### Error: "403 Forbidden" on domain
- Check that you added DNS records correctly
- Wait 24-48 hours for DNS propagation
- Check DNS records in Firebase Console

### App loads but shows blank page
1. Check browser console (F12 → Console)
2. Look for errors
3. Verify environment variables are correct
4. Check that Firebase is initialized

### Features not working after deploy
1. Verify `.env` variables are in Firebase (not just local)
2. Check Firestore security rules
3. Check that APIs are enabled in Google Cloud
4. Review Firebase logs

### Performance is slow
1. Check bundle size: `npm run build` output
2. Check Firebase storage rules (may be blocking requests)
3. Monitor in Firebase Console → Performance

---

## Rollback Procedure

If something goes wrong:

### Rollback to Previous Version

```bash
# See deployment history
firebase hosting:channel:list

# Rollback to previous
firebase hosting:channel:list
firebase deploy --only hosting --message "Rollback"
```

### Keep WordPress as Backup

Until you're confident, you can:
1. Deploy React app to `news.ibwheadlight.com` (subdomain)
2. Keep WordPress at `ibwheadlight.com`
3. Once verified, switch domains

---

## Cost Estimation

**Firebase Free Tier includes:**
- ✅ 10 GB storage
- ✅ 360 MB data transfer/day
- ✅ Unlimited deploys
- ✅ Custom domain

**When you'll pay:**
- Firestore: > 50K reads/day or > 1GB storage
- Storage: > 5GB or > 1GB downloads/day
- Functions: > 2M invocations/month

**For a school newspaper, Free Tier is usually enough!**

---

## Next Steps

1. ✅ Read this guide (you are here)
2. ⏭️ Review [`DOMAIN_SETUP.md`](./DOMAIN_SETUP.md) for DNS details
3. ⏭️ Check [`MIGRATION_GUIDE.md`](./MIGRATION_GUIDE.md) if migrating WordPress content
4. ⏭️ Build and deploy: `npm run build && firebase deploy`
5. ⏭️ Add DNS records
6. ⏭️ Test at ibwheadlight.com

---

## Getting Help

### Common Questions

**Q: Will my current site be deleted?**
A: Only if you replace it. We can deploy to a different URL first for testing.

**Q: Can I keep WordPress content?**
A: Yes! See MIGRATION_GUIDE.md for options.

**Q: What if something breaks?**
A: Firebase keeps version history. You can rollback to a previous deployment in seconds.

**Q: Do I need to change DNS records?**
A: Yes, but Firebase guides you through it. See DOMAIN_SETUP.md.

**Q: How long does it take?**
A: Full setup: 1-2 hours (mostly waiting for DNS)

**Q: What if I'm not ready?**
A: Deploy to a test URL first (news.ibwheadlight.com) to verify everything works!

---

## Deployment Timeline

```
Now
  ↓
Step 1: Update Config (5 min)
  ↓
Step 2: Build App (2 min)
  ↓
Step 3: Firebase Setup (10 min)
  ↓
Step 4: Deploy to Firebase (2 min)
  ↓
Step 5: Connect Domain (5 min)
  ↓
Step 6: DNS Propagation (24-48 hours usually, sometimes minutes)
  ↓
SUCCESS! App live at ibwheadlight.com ✅
```

---

**Ready to deploy?** Start with Step 1 above! 🚀
