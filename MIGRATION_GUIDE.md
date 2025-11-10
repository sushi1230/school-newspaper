# WordPress to React Migration Guide

This guide helps you migrate content from your current WordPress site to the new React newspaper app.

## Overview

Your current site at ibwheadlight.com uses WordPress. You have several options:

1. **Start Fresh** - Deploy React app as-is, archive WordPress
2. **Migrate Content** - Import WordPress articles into Firestore
3. **Hybrid** - Keep WordPress + React app side-by-side
4. **Gradual** - Deploy React app first, migrate content later

---

## Option 1: Start Fresh (QUICKEST)

**Best if:** You want to launch quickly, will rebuild content gradually

**Steps:**
1. Deploy React app to ibwheadlight.com (see DEPLOYMENT_TO_IBWHEADLIGHT.md)
2. Archive WordPress data (backup for reference)
3. Move WordPress to: old.ibwheadlight.com (optional)
4. Start creating new content in React app

**Time needed:** 1-2 hours

**Pros:**
- Fastest to launch
- Clean start with React
- Can reference old content

**Cons:**
- Need to re-enter articles
- Content is not immediately available

---

## Option 2: Migrate Content (COMPREHENSIVE)

**Best if:** You want all existing content preserved

### Step 1: Export WordPress Content

#### Export via WordPress Admin

1. Login to WordPress admin
2. Go to **Tools** → **Export**
3. Select:
   - Content: **All**
   - Posts, Pages, Categories, Tags, Authors, Attachments
4. Click **Download Export File**
5. Save as: `wordpress-export.xml`

#### Export Media Files

1. FTP/SSH into WordPress server
2. Navigate to: `/wp-content/uploads/`
3. Download all files to: `/media-backup/`

**OR use a plugin:**
- All in One WP Migration
- Duplicator
- BackWPUp

### Step 2: Parse WordPress Data

The XML file contains:
```xml
<item>
  <title>Article Title</title>
  <content:encoded><![CDATA[Article content...]]></content:encoded>
  <wp:post_date>2024-01-15 10:30:00</wp:post_date>
  <category>News</category>
</item>
```

### Step 3: Convert to React/Firestore Format

Create a script to convert WordPress XML to Firestore format:

```javascript
// convertWordpress.js
const xml2js = require('xml2js');
const fs = require('fs');
const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://school-newspaper.firebaseio.com'
});

const db = admin.firestore();

async function convertWordPress() {
  // Read XML file
  const xmlFile = fs.readFileSync('wordpress-export.xml');

  // Parse XML
  const parser = new xml2js.Parser();
  const data = await parser.parseStringPromise(xmlFile);

  // Extract articles
  const items = data.rss.channel[0].item || [];

  for (const item of items) {
    // Skip non-articles (like comments, revisions)
    if (item['wp:post_type'][0] !== 'post') continue;

    // Extract data
    const article = {
      title: item.title[0],
      content: item['content:encoded'][0],
      author: item['dc:creator'][0] || 'Anonymous',
      category: item.category[0] || 'News',
      status: 'published',
      createdAt: new Date(item['wp:post_date'][0]),
      imageUrl: extractFeaturedImage(item)
    };

    // Save to Firestore
    try {
      const docRef = await db.collection('articles').add(article);
      console.log(`✓ Imported: ${article.title} (${docRef.id})`);
    } catch (error) {
      console.error(`✗ Error importing: ${article.title}`, error);
    }
  }

  console.log('\n✓ Migration complete!');
}

function extractFeaturedImage(item) {
  // Extract from item['wp:post_content'] or look for <img> tags
  const content = item['content:encoded'][0];
  const imgMatch = content.match(/<img[^>]+src="([^">]+)"/);
  return imgMatch ? imgMatch[1] : null;
}

convertWordPress().catch(console.error);
```

**Install dependencies:**
```bash
npm install xml2js firebase-admin
```

**Run the conversion:**
```bash
node convertWordpress.js
```

### Step 4: Verify Migration

1. Check Firestore in Firebase Console
2. Verify all articles imported
3. Check images display correctly
4. Verify categories/tags are preserved

### Step 5: Handle Special Content

#### WordPress Plugins & Features

Some WordPress-specific features might not transfer:

| Feature | WordPress | React App | Solution |
|---------|-----------|-----------|----------|
| Custom Post Types | ✓ | ✗ | Map to articles |
| Taxonomies | ✓ | Custom | Category filtering |
| Comments | ✓ | ✗ | Use third-party (Disqus) |
| Plugins | ✓ | ✗ | Rebuild as needed |
| Menus | ✓ | ✓ | Update Header component |
| Widgets | ✓ | ✓ | Rebuild as React components |

#### Recommended Migrations

**Videos:**
- WordPress embeds → YouTube/Vimeo links
- Store in Firebase Firestore `videos` collection

**Images:**
- Download from `wp-content/uploads/`
- Upload to Firebase Storage
- Update URLs in articles

**Comments:**
- Export from WordPress
- Consider Disqus integration
- Or rebuild comment system

---

## Option 3: Hybrid Setup (SAFEST)

**Best if:** You want to test before fully switching

### Architecture

```
ibwheadlight.com (React app)
├── /          → Newspaper homepage
├── /article/  → Single articles
├── /editor    → Editor dashboard
└── /admin     → Admin panel

old.ibwheadlight.com (WordPress)
└── /          → Old content
```

### Implementation

#### Step 1: Move WordPress

1. Point WordPress to `old.ibwheadlight.com`:
   - Change WordPress URL in admin:
     - Settings → General
     - WordPress Address: `https://old.ibwheadlight.com`
     - Site Address: `https://old.ibwheadlight.com`

2. Update DNS to point `old.ibwheadlight.com` to WordPress server

3. Add redirect in WordPress .htaccess:
   ```apache
   # Redirect old.ibwheadlight.com to new links
   RewriteRule ^(.*)$ https://ibwheadlight.com/ [L,R=301]
   ```

#### Step 2: Deploy React App

- Deploy React app to `ibwheadlight.com` (see DEPLOYMENT_TO_IBWHEADLIGHT.md)

#### Step 3: Update Links

In React app, update any links pointing to old WordPress:
- Social media
- Emails
- External sites

### Gradual Migration

Once React app is live:

1. **Week 1-2:** Announce new site, keep old accessible
2. **Week 3:** Re-enter important articles manually
3. **Week 4:** Use migration script for remaining content
4. **Week 5:** Deactivate old WordPress

---

## Option 4: Migrate Later (FLEXIBLE)

**Best if:** You want to launch quickly, handle content later

### Phase 1: Deploy React App (Now)
```bash
npm run build
firebase deploy
# Add domain DNS
```

### Phase 2: Prepare Content (This Week)
```bash
# Export WordPress
# Download media
# Create backup
```

### Phase 3: Migrate Content (Next Week)
- Run conversion script
- Verify in Firestore
- Update links

### Phase 4: Archive WordPress (When Ready)
- Keep backup
- Move to old subdomain
- Remove from main domain

---

## Handling Author Information

### Map WordPress Authors to Users

Create a mapping file:

```javascript
const authorMapping = {
  'jane_doe': {
    name: 'Jane Doe',
    role: 'writer',
    email: 'jane@example.com'
  },
  'john_smith': {
    name: 'John Smith',
    role: 'writer',
    email: 'john@example.com'
  },
  'editor_sarah': {
    name: 'Sarah Johnson',
    role: 'editor',
    email: 'sarah@example.com'
  }
};
```

### Create Users in Firestore

When importing articles, also create user records:

```javascript
// In conversion script
const author = authorMapping[article.author];

await db.collection('users').doc(author.email).set({
  name: author.name,
  role: author.role,
  email: author.email,
  joinedAt: new Date()
});
```

---

## Preserving URLs (301 Redirects)

### Old WordPress URLs

Your WordPress articles have URLs like:
```
https://ibwheadlight.com/article/school-board-meeting/
```

### New React App URLs

React app uses:
```
https://ibwheadlight.com/article/article-id-12345
```

### Setup Redirects

#### Option A: Firebase Functions

Create a redirect function:

```javascript
// functions/index.js
const functions = require('firebase-functions');

exports.redirect = functions.https.onRequest((req, res) => {
  const oldUrl = req.url;

  // Map old URLs to new
  const redirectMap = {
    '/article/school-board-meeting/': '/article/doc-12345',
    '/article/sports-update/': '/article/doc-67890'
  };

  if (redirectMap[oldUrl]) {
    res.redirect(301, redirectMap[oldUrl]);
  } else {
    res.sendStatus(404);
  }
});
```

#### Option B: DNS Redirect

Setup old domain redirects using your registrar's forwarding service.

---

## Common Migration Issues

### Issue: Images Not Loading

**Cause:** Old WordPress image URLs broken
**Solution:**
```javascript
// Update article content to use new URLs
const oldUrl = 'https://ibwheadlight.com/wp-content/uploads/';
const newUrl = 'https://storage.googleapis.com/school-newspaper/';

article.content = article.content.replace(oldUrl, newUrl);
```

### Issue: Special Characters in Content

**Cause:** XML encoding issues
**Solution:**
```javascript
// Decode HTML entities
const htmlDecode = require('html-decode');
article.content = htmlDecode(article.content);
```

### Issue: Missing Featured Images

**Cause:** Featured image not in post content
**Solution:**
```javascript
// Look in WordPress post metadata
const featuredImage = item['wp:post_meta'].find(
  m => m['wp:meta_key'][0] === '_thumbnail_id'
);
```

---

## Verification Checklist

After migration, verify:

- [ ] All articles appear in Firestore
- [ ] Article counts match WordPress
- [ ] All images display correctly
- [ ] Categories/tags are preserved
- [ ] Author information is correct
- [ ] Dates are preserved
- [ ] No content is corrupted
- [ ] Search works correctly
- [ ] URLs resolve (if using redirects)
- [ ] Performance is good

---

## Backup & Rollback

### Before Migration

```bash
# Backup WordPress database
mysqldump -u username -p database_name > backup.sql

# Backup WordPress files
tar -czf wordpress-backup.tar.gz /var/www/html/

# Backup Firestore (in Firebase Console)
Cloud Firestore → Backups
```

### If Something Goes Wrong

1. **Firestore:** Restore from backup in Firebase Console
2. **WordPress:** Restore database from SQL file
3. **Files:** Restore from tar.gz backup

---

## Timeline

| Option | Time | Complexity | Content Loss |
|--------|------|-----------|--------------|
| Start Fresh | 1-2 hours | Low | Yes (re-enter later) |
| Full Migration | 2-4 hours | Medium | No |
| Hybrid | 2-3 hours | Medium | Minimal |
| Migrate Later | 1 hour now | Low-Medium | Temporary |

---

## Recommendation

**For Ida B. Wells Headlight:**

1. **Recommended: Migrate Later (Option 4)**
   - Deploy React app to ibwheadlight.com this week
   - Keep WordPress accessible at old.ibwheadlight.com
   - Migrate articles gradually as needed
   - Full transition in 2-4 weeks

2. **Reasoning:**
   - Reduces launch risk
   - Allows testing before full migration
   - Content can be migrated gradually
   - Team can learn new system
   - Readers still have access to old content

---

## Next Steps

1. Decide which option works best for your team
2. Backup WordPress completely
3. Follow DEPLOYMENT_TO_IBWHEADLIGHT.md to deploy React app
4. When ready, run migration script if migrating content
5. Test thoroughly before archiving WordPress

---

**Ready to migrate?** Choose your option above and follow the steps! 🚀
