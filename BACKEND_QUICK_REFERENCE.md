# Backend Quick Reference Guide

## 📁 Directory Structure

```
src/
├── api/                        # External APIs
│   └── firebase/
│       ├── config.js          # ⚙️  Firebase initialization
│       ├── auth.js            # 🔐 Authentication (signIn, signOut, etc.)
│       ├── firestore.js       # 💾 Database operations (CRUD)
│       ├── storage.js         # 📦 File storage
│       └── index.js
│
├── lib/
│   ├── services/              # Business logic
│   │   ├── articleService.js # 📝 Article operations
│   │   ├── staffService.js   # 👥 Staff management
│   │   └── index.js
│   └── models/
│       └── constants.js       # 📋 Shared constants
│
└── hooks/                      # React hooks
    ├── useArticles.js         # Hook for articles
    ├── useStaff.js            # Hook for staff
    └── useWorkflow.js         # Hook for workflow
```

## 🚀 Quick Start

### Import the right layer for your needs:

```javascript
// For React components: Use hooks
import { useArticles } from '../hooks/useArticles'

// For utilities/services: Use services
import { createArticle } from '../lib/services/articleService'

// For direct API (rare): Use API layer
import { addDocument } from '../api/firebase/firestore'

// For constants: Use models
import { COLLECTIONS, ARTICLE_STATUS } from '../lib/models/constants'
```

## 📚 Common Operations

### Authentication

```javascript
import { signInWithGoogle, signOutUser, onAuthStateChanged } from '../api/firebase/auth'

// Sign in
const user = await signInWithGoogle()

// Sign out
await signOutUser()

// Listen to auth changes
const unsubscribe = onAuthStateChanged((user) => {
  console.log('User:', user)
})
```

### Articles

```javascript
import { useArticles } from '../hooks/useArticles'
// OR
import { createArticle, updateArticle } from '../lib/services/articleService'

// In a component
function MyComponent() {
  const { articles, loading, createArticle } = useArticles()

  const handleCreate = async () => {
    await createArticle({
      title: 'My Article',
      category: 'News',
      excerpt: 'Article excerpt...'
    })
  }
}

// In a utility
const articleId = await createArticle({ title: 'My Article' })
```

### Staff

```javascript
import { useStaff } from '../hooks/useStaff'
// OR
import { createStaffMember, addRoleToStaff } from '../lib/services/staffService'

// In a component
function StaffList() {
  const { staff, loading, createStaffMember } = useStaff()

  const handleCreate = async () => {
    await createStaffMember({
      name: 'John Doe',
      email: 'john@example.com',
      roles: ['Writer']
    })
  }
}
```

### File Upload

```javascript
import { uploadFile, uploadFileWithProgress } from '../api/firebase/storage'

// Simple upload
const url = await uploadFile(file, 'articles/my-image.jpg')

// Upload with progress
const url = await uploadFileWithProgress(
  file,
  'articles/my-image.jpg',
  (progress) => console.log(`${progress}%`)
)
```

## 🎯 When to Use Each Layer

| Task | Layer | Example |
|------|-------|---------|
| Render UI with data | **Hooks** | `useArticles()` |
| Complex business logic | **Services** | `createArticle()` |
| Direct database call | **API** | `addDocument()` |
| Shared values | **Constants** | `ARTICLE_STATUS.DRAFT` |

## 🔑 Key Constants

```javascript
import {
  COLLECTIONS,      // { ARTICLES, STAFF, USERS }
  ARTICLE_STATUS,   // { DRAFT, PUBLISHED, ARCHIVED }
  STAFF_ROLES,      // { WRITER, EDITOR, ARTIST }
  CATEGORIES        // { NEWS, SPORTS, FEATURES }
} from '../lib/models/constants'

// Usage
await updateArticle(id, {
  status: ARTICLE_STATUS.PUBLISHED,
  category: CATEGORIES.NEWS
})
```

## ⚡ Performance Tips

1. **Use subscriptions wisely**
   ```javascript
   // ✅ Good: Subscribe in useEffect
   useEffect(() => {
     const unsubscribe = subscribeToArticles(setArticles)
     return () => unsubscribe()
   }, [])

   // ❌ Bad: Subscribe without cleanup
   subscribeToArticles(setArticles)
   ```

2. **Avoid duplicate calls**
   ```javascript
   // ✅ Good: Use hook once
   const { articles } = useArticles()

   // ❌ Bad: Call service directly in component
   const articles = await getArticles() // Creates new subscription!
   ```

3. **Use constants**
   ```javascript
   // ✅ Good: Type-safe and consistent
   import { COLLECTIONS } from '../lib/models/constants'
   await addDocument(COLLECTIONS.ARTICLES, data)

   // ❌ Bad: Magic strings (typo-prone)
   await addDocument('articels', data) // Typo!
   ```

## 🐛 Debugging Tips

### Check Firebase configuration
```javascript
import { isConfigured } from '../api/firebase/config'

if (!isConfigured) {
  console.error('Firebase not configured! Check .env file')
}
```

### Enable verbose logging
```javascript
// In firebase/config.js
console.log('[Firebase] Initialized with:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain
})
```

### Monitor subscriptions
```javascript
useEffect(() => {
  console.log('Subscribing to articles')
  const unsubscribe = subscribeToArticles(setArticles)

  return () => {
    console.log('Unsubscribing from articles')
    unsubscribe()
  }
}, [])
```

## 🔧 Common Patterns

### Loading State
```javascript
const { articles, loading, error } = useArticles()

if (loading) return <Spinner />
if (error) return <Error message={error} />
return <ArticleList articles={articles} />
```

### Error Handling
```javascript
try {
  await createArticle(data)
  toast.success('Article created!')
} catch (error) {
  toast.error(error.message)
  console.error('Failed to create article:', error)
}
```

### Conditional Operations
```javascript
import { isConfigured } from '../api/firebase/config'

if (isConfigured) {
  await createArticle(data)
} else {
  console.warn('Firebase not configured - using mock data')
}
```

## 📖 Learn More

- [BACKEND_ARCHITECTURE.md](./BACKEND_ARCHITECTURE.md) - Full architecture docs
- [MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md) - Migration guide
- [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) - Complete developer guide
