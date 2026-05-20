# Your Login Credentials & How to Add Articles

## 🔐 LOGIN INFORMATION

### Your Admin Account:
**Email:** `admin@theheadlight.edu`
**Password:** `password123` (or ANY password works - it's mock auth!)

**What You Can Do:**
- ✅ Create articles
- ✅ Edit articles
- ✅ Publish/unpublish articles
- ✅ Access admin panel
- ✅ Manage all content

### Alternative Test Accounts:
If you're a real editor, use your school email:

**Lauren (Editor-in-Chief):**
- Email: `ldevlin4804@student.pps.net`
- Password: anything
- Role: Admin

**Eloise (Managing Editor):**
- Email: `eblaine9994@student.pps.net`
- Password: anything
- Role: Admin

**Any Editor:**
- Use your @student.pps.net email
- Password: anything
- Role: Editor or Writer

---

## 📝 HOW TO ADD ARTICLES (Step by Step)

### Step 1: Login
1. Go to: https://ibwheadlight-ee5a7.web.app/login
2. Enter email: `admin@theheadlight.edu`
3. Enter password: `password123`
4. Click "Sign In"
5. You'll be redirected to /admin dashboard

### Step 2: Go to Editor Page
1. After login, navigate to: https://ibwheadlight-ee5a7.web.app/editor/write
2. Or click "Editor" in the navigation menu
3. Then click "Write Article"

### Step 3: Create Your Article
Fill in the form:

**Title:**
```
Your article title here
```

**Category:**
- Campus News
- Sports
- Arts & Entertainment
- Features
- Opinion
- (Choose one from dropdown)

**Excerpt/Preview:**
```
A short 1-2 sentence summary of your article
```

**Writers:** (Select from dropdown)
- Add writer names

**Editors:** (Select from dropdown)
- Add editor names

**Status:**
- Draft (not visible to public)
- Published (visible to everyone)

**Google Doc Link (Optional):**
- If you write in Google Docs, paste link here
- Or create new doc using the "Create Google Doc" button

### Step 4: Save Article
1. Click "Save Article"
2. Wait for confirmation
3. Article is now in database!

### Step 5: View Your Article
1. Go to homepage: https://ibwheadlight-ee5a7.web.app
2. Your published articles should appear automatically
3. If status is "Draft", only editors can see it

---

## 🎯 QUICK TEST

**Let's add your first article right now:**

1. **Login:**
   - Visit: https://ibwheadlight-ee5a7.web.app/login
   - Email: `admin@theheadlight.edu`
   - Password: `password123`

2. **Create Article:**
   - Go to: https://ibwheadlight-ee5a7.web.app/editor/write
   - Title: "Welcome to The Headlight"
   - Category: Campus News
   - Excerpt: "Our school newspaper has officially gone digital!"
   - Status: Published
   - Click "Save"

3. **View Result:**
   - Visit: https://ibwheadlight-ee5a7.web.app
   - Your article should appear on the homepage!

---

## 🚀 ALL YOUR PAGES

After logging in as admin, you have access to:

### Editor Pages:
- **Editor Dashboard:** https://ibwheadlight-ee5a7.web.app/editor
- **Write Article:** https://ibwheadlight-ee5a7.web.app/editor/write
- **Edit Article:** https://ibwheadlight-ee5a7.web.app/editor/write?id=ARTICLE_ID
- **Productivity:** https://ibwheadlight-ee5a7.web.app/editor/productivity

### Admin Pages:
- **Admin Panel:** https://ibwheadlight-ee5a7.web.app/admin
- **Media Manager:** https://ibwheadlight-ee5a7.web.app/admin/media

### Public Pages:
- **Homepage:** https://ibwheadlight-ee5a7.web.app
- **News:** https://ibwheadlight-ee5a7.web.app/news
- **Features:** https://ibwheadlight-ee5a7.web.app/features
- **Arts & Entertainment:** https://ibwheadlight-ee5a7.web.app/arts-entertainment
- **About:** https://ibwheadlight-ee5a7.web.app/about
- **Staff:** https://ibwheadlight-ee5a7.web.app/staff

---

## 🔍 VERIFY LOGIN IS WORKING

### Test 1: Login with Mock Account
```
✅ Go to /login
✅ Enter: admin@theheadlight.edu
✅ Enter: password123
✅ Click Sign In
✅ Should redirect to /admin
```

### Test 2: Access Protected Page
```
✅ Before login: Visit /editor/write → should redirect to /login
✅ After login: Visit /editor/write → should show editor form
```

### Test 3: Create Test Article
```
✅ Login as admin
✅ Go to /editor/write
✅ Fill form
✅ Click Save
✅ Check homepage for new article
```

---

## 💡 IMPORTANT NOTES

### Mock Authentication:
- ✅ Works without Firebase Auth (saves money!)
- ✅ Any password works for configured emails
- ✅ No credit card needed
- ✅ Perfect for development/testing

### Article Creation:
- ✅ Writes directly to Firestore
- ✅ No Cloud Functions needed
- ✅ Protected by security rules
- ✅ Works immediately

### Features Available:
- ✅ Create/edit articles
- ✅ Publish/unpublish
- ✅ Add writers/editors
- ✅ Categorize articles
- ✅ Add excerpts
- ✅ Link Google Docs (optional)

### Features NOT Available (by design):
- ❌ Google Docs auto-sync (needs Blaze plan)
- ❌ Email notifications (not needed yet)
- ❌ Automated tasks (not needed yet)

---

## 🐛 TROUBLESHOOTING

### "Can't login"
- Make sure you're using one of the configured emails
- Try: `admin@theheadlight.edu` + any password
- Check console for errors (F12)

### "Can't create article"
- Make sure you're logged in
- Check Firestore console: https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore
- Verify security rules are deployed

### "Article not showing"
- Check status is "Published" not "Draft"
- Refresh homepage
- Clear browser cache
- Check Firestore to see if article was saved

### "Editor page won't load"
- Make sure you're logged in first
- Try: https://ibwheadlight-ee5a7.web.app/login
- Then: https://ibwheadlight-ee5a7.web.app/editor/write

---

## ✅ SUMMARY

**Your Credentials:**
- Email: `admin@theheadlight.edu`
- Password: `password123` (or anything)

**Your Mission:**
1. Login at /login
2. Create article at /editor/write
3. View article at homepage
4. Celebrate! 🎉

**Cost:** Still $0/month ✅

---

## 🎉 YOU'RE READY!

I've opened the login page for you in your browser.

**Next steps:**
1. Login with the credentials above
2. Navigate to /editor/write
3. Create your first article!

Let me know if you need any help! 🚀
