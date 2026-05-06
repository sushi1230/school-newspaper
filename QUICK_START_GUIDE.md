# Quick Start Guide - Your School Newspaper Website

## ✅ What's Already Working

Your school newspaper website is **LIVE** and fully functional!

- **Website**: https://ibwheadlight-ee5a7.web.app
- **Articles**: 20 articles migrated and published
- **Google Integration**: OAuth 2.0 ready (no Blaze plan needed!)

---

## 🚀 How to Use the Website

### For Readers (Public)
1. Visit https://ibwheadlight-ee5a7.web.app
2. Browse articles by category (News, Sports, Arts & Entertainment, etc.)
3. Read full articles
4. Search for topics

### For Writers/Editors (Staff)
1. Visit the website
2. Click "Sign In" (top right)
3. Sign in with your Google account
4. Access the Editor Dashboard

---

## 📝 Creating Articles with Google Docs

### Method 1: Direct Database Entry (Current)
Your writers can currently:
1. Go to the Editor Dashboard
2. Click "Create New Article"
3. Fill in title, content, category
4. Add images
5. Publish

### Method 2: Google Docs Integration (Configured, Ready to Use!)

**Already set up!** Your website can now:
- Create Google Docs automatically for articles
- Import content from Google Docs
- Sync formatting and images

**To enable for users:**
1. User visits Editor Dashboard
2. Clicks "Create Article with Google Doc"
3. Signs in with Google (one-time permission)
4. Google Doc opens automatically
5. Writer edits in familiar Google Docs interface
6. Click "Sync from Google Doc" to publish

---

## 🔧 What You Have (No Blaze Plan Needed!)

### ✅ Working Features:
1. **Published Website** - Live at https://ibwheadlight-ee5a7.web.app
2. **20 Migrated Articles** - All old content transferred
3. **Modern CMS** - Article management system
4. **Google Sign-In** - Authentication working
5. **Responsive Design** - Works on phones, tablets, desktops
6. **Search Functionality** - Find articles by keyword
7. **Category Pages** - Organized by topic
8. **Image Support** - Featured images and galleries
9. **PWA** - Can be installed as app

### ✅ Google Integration (Client-Side OAuth - FREE!):
- Create Google Docs for articles
- Import content from Google Docs
- Sync formatted text
- User-based permissions
- Collaboration in Google Docs

### ⚠️ Not Available (Would Require Blaze Plan):
- Automatic background sync (need manual "Sync" button)
- Email notifications (can use in-app notifications)
- Scheduled tasks
- Server-side automation

---

## 👥 How Different Users Work with the System

### Readers (Public - No Account Needed)
- Visit website
- Read published articles
- Search and browse
- Share articles

### Writers (Need Google Account)
1. Sign in with Google
2. Access Writer Dashboard
3. Create new articles:
   - **Option A**: Write directly in CMS
   - **Option B**: Create Google Doc, write there, then sync
4. Submit for review

### Editors (Need Editor Role)
1. Sign in with Google
2. Access Editor Dashboard
3. Review submitted articles
4. Edit content
5. Assign categories
6. Publish articles
7. Manage featured articles

### Admins (Need Admin Role)
1. Full access to all features
2. Manage user roles
3. View analytics
4. Configure settings

---

## 🔐 Granting User Roles

Currently, user roles need to be set manually in Firestore:

1. Go to Firebase Console: https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore
2. Open the `users` collection
3. Find the user's document (by email)
4. Edit the `role` field:
   - `reader` - Can only read
   - `writer` - Can create articles
   - `editor` - Can review and publish
   - `admin` - Full access

**Note**: When Cloud Functions are deployed (Blaze plan), admins can change roles from the Admin Panel.

---

## 📊 Current Statistics

- **Total Articles**: 20 (migrated from old site)
- **Categories**: News, Sports, Arts & Entertainment, Opinion, Patton Pages, Features
- **Date Range**: March 2026 - April 2026
- **Authors**: 10+ student journalists

---

## 🎯 Recommended Workflow (Free Tier)

### For Your Team:

1. **Create Shared Google Drive Folder**
   - Create folder: "Headlight Articles"
   - Share with all writers/editors
   - Everyone has edit access

2. **Writing Process**
   - Writer creates Google Doc in shared folder
   - Names it: "[Category] Article Title"
   - Writes article in Google Docs
   - Comments for peer review

3. **Editorial Process**
   - Editor reviews in Google Docs
   - Suggests edits via comments
   - Approves when ready

4. **Publishing Process**
   - Editor goes to CMS
   - Creates new article
   - Clicks "Import from Google Doc"
   - Pastes Google Doc ID or URL
   - Reviews formatting
   - Publishes

---

## 🔗 Important Links

### Your Website
- **Live Site**: https://ibwheadlight-ee5a7.web.app
- **Firebase Console**: https://console.firebase.google.com/project/ibwheadlight-ee5a7

### Google Cloud Setup
- **APIs Dashboard**: https://console.cloud.google.com/apis/dashboard?project=ibwheadlight-ee5a7
- **Credentials**: https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7

### Documentation
- `FREE_TIER_GOOGLE_SETUP.md` - Detailed Google OAuth setup
- `BACKEND_SETUP_GUIDE.md` - If you get Blaze plan later
- `SETUP_COMPLETE_SUMMARY.md` - Full overview

---

## 💡 Tips & Best Practices

### For Writers
- **Save often** in Google Docs (it auto-saves!)
- **Use headings** for better article structure
- **Add images** in Google Docs or upload to CMS
- **Proofread** before submitting for review

### For Editors
- **Use comments** in Google Docs for feedback
- **Check formatting** after importing to CMS
- **Preview** articles before publishing
- **Set featured image** for better appearance

### For Admins
- **Regular backups**: Export Firestore data monthly
- **Monitor analytics**: Check which articles are popular
- **Update permissions**: Keep user roles current
- **Test features**: Try new workflows in development first

---

## 🐛 Common Issues & Solutions

### "Sign in required"
**Solution**: Click "Sign In" and authenticate with Google

### "Can't create Google Doc"
**Solution**:
1. Check that Google Drive API is enabled
2. Make sure you're signed in
3. Grant permissions when prompted

### "Articles not showing"
**Solution**:
1. Check article status is "published"
2. Verify you're viewing the correct category
3. Clear browser cache

### "Import from Google Doc not working"
**Solution**:
1. Make sure doc is shared (at least "Anyone with link can view")
2. Check you have permission to access the doc
3. Try copying/pasting content instead

---

## 📞 Need Help?

1. **Check documentation** in the project folder
2. **Test in incognito** mode to rule out caching
3. **Check Firebase Console** logs for errors
4. **Review browser console** (F12) for JavaScript errors

---

## ✨ What Makes Your Website Special

Your school newspaper website now has:
- ✅ **Professional design** - Looks like major news sites
- ✅ **Real content** - 20 articles already published
- ✅ **Modern tech stack** - React, Firebase, Google APIs
- ✅ **Mobile friendly** - Works on any device
- ✅ **Fast performance** - Hosted on Firebase CDN
- ✅ **Scalable** - Can handle thousands of readers
- ✅ **Free hosting** - No monthly fees
- ✅ **Google integration** - Familiar tools for writers
- ✅ **SEO ready** - Google-friendly URLs and metadata

---

## 🎉 You're Ready to Publish!

**Your newspaper is live and ready for:

**
- Student journalists to write articles
- Editors to review and publish
- Readers to discover great content
- Your school community to stay informed

**Start publishing today at https://ibwheadlight-ee5a7.web.app!**

---

## Next Steps (Optional)

### This Week
- [ ] Train writers on the CMS
- [ ] Create first new article
- [ ] Set up social media sharing
- [ ] Announce the new website to school

### This Month
- [ ] Publish 5-10 new articles
- [ ] Get reader feedback
- [ ] Optimize popular article categories
- [ ] Consider adding newsletter signup

### Long Term
- [ ] Explore Blaze plan for automation (if budget allows)
- [ ] Add custom domain (youschoolname.com)
- [ ] Implement analytics tracking
- [ ] Build multimedia content (videos, podcasts)

---

**Happy Publishing! 📰**
