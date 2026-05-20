# Quick Start: Add Your First Articles (FREE)

**Goal:** Get 5 articles on your site in 30 minutes - no backend, no costs.

---

## Method 1: Firestore Console (Fastest)

I've opened the Firestore console in your browser. Here's how to add articles:

### Step 1: Create Article Collection
1. If you see "Start collection", click it
2. Collection ID: `articles`
3. Click "Next"

### Step 2: Add First Article
Document ID: `auto-id` (let Firebase generate it)

Fields to add:
```
title (string): "Welcome to The Headlight"
content (string): "This is our first article! The school newspaper is now online..."
author (string): "Editorial Team"
status (string): "published"
category (string): "News"
featured (boolean): true
imageUrl (string): "https://via.placeholder.com/800x400"
createdAt (timestamp): [Click "timestamp" and set to now]
updatedAt (timestamp): [Click "timestamp" and set to now]
views (number): 0
```

### Step 3: Repeat for More Articles
Click "Add document" and repeat with different content:
- Article 2: School event coverage
- Article 3: Student spotlight
- Article 4: Sports recap
- Article 5: Editorial piece

### Step 4: Refresh Your Site
Visit https://ibwheadlight-ee5a7.web.app

Your articles should appear immediately!

---

## Method 2: Quick Script (Even Faster)

Create a file `add-sample-articles.js`:

```javascript
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'

const config = {
  apiKey: "AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0",
  authDomain: "ibwheadlight-ee5a7.firebaseapp.com",
  projectId: "ibwheadlight-ee5a7"
}

const app = initializeApp(config)
const db = getFirestore(app)

const sampleArticles = [
  {
    title: "School Newspaper Goes Digital",
    content: "After months of planning, The Headlight has officially launched online! Students can now read news, features, and opinions anytime, anywhere...",
    author: "Editorial Team",
    status: "published",
    category: "News",
    featured: true,
    imageUrl: "https://via.placeholder.com/800x400/4299e1/ffffff?text=Digital+Launch",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0
  },
  {
    title: "Student Voices: Why Journalism Matters",
    content: "In an era of misinformation, student journalism plays a crucial role in keeping our school community informed...",
    author: "Lauren D.",
    status: "published",
    category: "Opinion",
    featured: false,
    imageUrl: "https://via.placeholder.com/800x400/48bb78/ffffff?text=Opinion",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0
  },
  {
    title: "Spring Sports Preview",
    content: "As the weather warms up, our school's athletic teams are gearing up for an exciting spring season...",
    author: "Sports Desk",
    status: "published",
    category: "Sports",
    featured: false,
    imageUrl: "https://via.placeholder.com/800x400/f6ad55/ffffff?text=Sports",
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    views: 0
  }
]

async function addArticles() {
  console.log('Adding sample articles...')

  for (const article of sampleArticles) {
    const docRef = await addDoc(collection(db, 'articles'), article)
    console.log(`✅ Added: ${article.title} (ID: ${docRef.id})`)
  }

  console.log('✅ All articles added!')
  process.exit(0)
}

addArticles().catch(console.error)
```

Run: `node add-sample-articles.js`

---

## Free Image Hosting Options

### Option 1: Placeholder Images (Immediate)
```
https://via.placeholder.com/800x400/4299e1/ffffff?text=Your+Title
```
- Free, fast, works immediately
- Good for testing
- Replace with real images later

### Option 2: Imgur (Simple)
1. Go to imgur.com
2. Upload image (no account needed)
3. Right-click → Copy image address
4. Use that URL in your article

### Option 3: Unsplash (High Quality)
1. Go to unsplash.com
2. Find image
3. Click "Copy URL"
4. Use in your article
5. Free for commercial use

---

## Article Field Reference

### Required Fields:
```javascript
{
  title: "Article Title",           // string
  content: "Full article text...",  // string (can include HTML)
  author: "Author Name",            // string
  status: "published",              // "draft" or "published"
  category: "News",                 // News|Sports|Opinion|Features|Arts
  createdAt: Timestamp,             // Firebase Timestamp
  updatedAt: Timestamp,             // Firebase Timestamp
  views: 0                          // number
}
```

### Optional Fields (Add Later):
```javascript
{
  featured: true,                   // boolean (show on homepage)
  imageUrl: "https://...",          // string (featured image)
  excerpt: "Short preview...",      // string (for cards)
  tags: ["school", "events"],       // array of strings
  editors: ["Lauren", "Eloise"],    // array of strings
  comments: 0                       // number
}
```

---

## Testing Your Articles

### Check Firestore Console:
1. Open: https://console.firebase.google.com/project/ibwheadlight-ee5a7/firestore
2. Click "articles" collection
3. See your documents listed

### Check Live Site:
1. Visit: https://ibwheadlight-ee5a7.web.app
2. Articles should display automatically
3. Click to read full article

### Check Security:
- ✅ Anyone can READ published articles (working)
- ✅ Must be logged in to WRITE (working)
- ✅ Security rules are deployed (working)

---

## Troubleshooting

### Articles Not Showing?
1. Check status is "published" (not "draft")
2. Verify fields are spelled correctly
3. Check browser console for errors
4. Clear cache and refresh

### Can't Add Articles?
1. Make sure you're logged into Firebase Console
2. Check project is "ibwheadlight-ee5a7"
3. Verify you have permission
4. Try incognito mode

### Images Not Loading?
1. Check imageUrl is valid
2. URL must start with "https://"
3. Try placeholder image first
4. Verify image host allows embedding

---

## Next Steps

### After Adding Articles:
1. ✅ Share link with students
2. ✅ Get feedback on design
3. ✅ Ask what features they want
4. ✅ Iterate based on real needs

### When You Need More:
1. Build simple admin interface (I can help)
2. Add image upload (Imgur API - free)
3. Add comments (Firestore - free)
4. Add analytics (Firebase - free)

**All still $0/month** ✅

---

## Cost Check

**What You're Using:**
- ✅ Firebase Firestore: FREE (under 50K reads/day)
- ✅ Firebase Hosting: FREE (under 10GB storage)
- ✅ Placeholder images: FREE
- ✅ Your time: PRICELESS

**Monthly Bill: $0** 🎉

---

## Quick Win

**30 Minute Challenge:**
1. Add 3 articles via Firestore Console (15 min)
2. Share site with 5 friends (5 min)
3. Get their feedback (10 min)

You'll know immediately if this is working!

**Go! 🚀**
