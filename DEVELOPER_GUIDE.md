# Developer Guide - Using Firebase & Google Services

This guide shows you how to use Firebase and Google APIs in your React components.

## Table of Contents
1. [Firebase Authentication](#firebase-authentication)
2. [Firestore Database](#firestore-database)
3. [Firebase Storage](#firebase-storage)
4. [Google Sheets Integration](#google-sheets-integration)
5. [Google Drive Integration](#google-drive-integration)
6. [Real Examples](#real-examples)

---

## Firebase Authentication

### Sign In / Sign Out

```javascript
import { signInWithGoogle, signOutUser } from './firebase'

// Sign in with Google
const handleSignIn = async () => {
  try {
    const user = await signInWithGoogle()
    console.log('Signed in as:', user.user.email)
  } catch (error) {
    console.error('Sign in failed:', error)
  }
}

// Sign out
const handleSignOut = async () => {
  try {
    await signOutUser()
    console.log('Signed out')
  } catch (error) {
    console.error('Sign out failed:', error)
  }
}
```

### Get Current User

```javascript
import { onAuthStateChanged } from './firebase'

useEffect(() => {
  const unsubscribe = onAuthStateChanged((user) => {
    if (user) {
      console.log('User ID:', user.uid)
      console.log('Email:', user.email)
    } else {
      console.log('User not logged in')
    }
  })

  return unsubscribe
}, [])
```

---

## Firestore Database

### Import Firestore

```javascript
import {
  db,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy
} from './firebase'

// These come from firebase/firestore
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy
} from 'firebase/firestore'
```

### Read Articles

```javascript
// Get all articles
const getArticles = async () => {
  try {
    const articlesRef = collection(db, 'articles')
    const snapshot = await getDocs(articlesRef)

    const articles = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return articles
  } catch (error) {
    console.error('Error fetching articles:', error)
  }
}

// Get only published articles
const getPublishedArticles = async () => {
  try {
    const q = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc')
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error('Error:', error)
  }
}
```

### Create Article

```javascript
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'

const createArticle = async (articleData) => {
  try {
    const docRef = await addDoc(collection(db, 'articles'), {
      title: articleData.title,
      content: articleData.content,
      author: articleData.author,
      category: articleData.category,
      status: 'draft',
      createdAt: serverTimestamp(),
      imageUrl: articleData.imageUrl || null,
      tags: articleData.tags || []
    })

    console.log('Article created with ID:', docRef.id)
    return docRef.id
  } catch (error) {
    console.error('Error creating article:', error)
  }
}
```

### Update Article

```javascript
import { updateDoc, doc } from 'firebase/firestore'

const updateArticle = async (articleId, updates) => {
  try {
    const articleRef = doc(db, 'articles', articleId)

    await updateDoc(articleRef, {
      ...updates,
      modifiedAt: serverTimestamp()
    })

    console.log('Article updated')
  } catch (error) {
    console.error('Error updating article:', error)
  }
}
```

### Delete Article

```javascript
import { deleteDoc, doc } from 'firebase/firestore'

const deleteArticle = async (articleId) => {
  try {
    await deleteDoc(doc(db, 'articles', articleId))
    console.log('Article deleted')
  } catch (error) {
    console.error('Error deleting article:', error)
  }
}
```

---

## Firebase Storage

### Upload File

```javascript
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from './firebase'

const uploadFile = async (file, userId) => {
  try {
    // Create a reference to 'uploads/userId/filename'
    const fileRef = ref(storage, `uploads/${userId}/${file.name}`)

    // Upload the file
    const snapshot = await uploadBytes(fileRef, file)

    // Get the download URL
    const downloadUrl = await getDownloadURL(snapshot.ref)

    console.log('File uploaded:', downloadUrl)
    return downloadUrl
  } catch (error) {
    console.error('Error uploading file:', error)
  }
}
```

### Upload Image

```javascript
const uploadImage = async (imageFile, userId) => {
  try {
    const fileName = `image-${Date.now()}`
    const fileRef = ref(storage, `public/images/${fileName}`)

    // Resize image if needed (optional)
    // You might want to use a library like compressorjs

    const snapshot = await uploadBytes(fileRef, imageFile)
    return await getDownloadURL(snapshot.ref)
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}
```

### Delete File

```javascript
import { deleteObject, ref } from 'firebase/storage'

const deleteFile = async (fileUrl) => {
  try {
    const fileRef = ref(storage, fileUrl)
    await deleteObject(fileRef)
    console.log('File deleted')
  } catch (error) {
    console.error('Error deleting file:', error)
  }
}
```

---

## Google Sheets Integration

### Import the Service

```javascript
import googleIntegration from './services/googleIntegration'
```

### Get Writer Assignments

```javascript
const fetchAssignments = async () => {
  try {
    const spreadsheetId = import.meta.env.VITE_GOOGLE_ASSIGNMENTS_SHEET_ID
    const assignments = await googleIntegration.getWriterAssignments(spreadsheetId)
    return assignments
  } catch (error) {
    console.error('Error fetching assignments:', error)
    return []
  }
}
```

### Get Sheet Data

```javascript
const getSheetData = async (spreadsheetId, range) => {
  try {
    const data = await googleIntegration.getSheetData(spreadsheetId, range)
    return data
  } catch (error) {
    console.error('Error:', error)
  }
}

// Usage
const data = await getSheetData(
  import.meta.env.VITE_GOOGLE_ASSIGNMENTS_SHEET_ID,
  'Assignments!A1:F100'
)
```

### Update Sheet Data

```javascript
const updateSheetData = async (spreadsheetId, range, values) => {
  try {
    const result = await googleIntegration.updateSheetData(
      spreadsheetId,
      range,
      values
    )
    return result
  } catch (error) {
    console.error('Error updating sheet:', error)
  }
}

// Usage
await updateSheetData(
  import.meta.env.VITE_GOOGLE_ASSIGNMENTS_SHEET_ID,
  'Assignments!E2:F2',
  [['In Progress', 650]] // status, word count
)
```

### Append to Sheet

```javascript
const appendToSheet = async (spreadsheetId, range, values) => {
  try {
    const result = await googleIntegration.appendSheetData(
      spreadsheetId,
      range,
      values
    )
    return result
  } catch (error) {
    console.error('Error:', error)
  }
}

// Usage - Add new submission
await appendToSheet(
  import.meta.env.VITE_GOOGLE_SUBMISSIONS_SHEET_ID,
  'Submissions!A:H',
  [['Article Title', 'Author Name', 'Today', 'submitted', 750, 'News', 'Notes', '']]
)
```

---

## Google Drive Integration

### Import the Service

```javascript
import googleDriveService from './services/googleDriveService'
```

### Get Folder Contents

```javascript
const getFolderContents = async () => {
  try {
    const contents = await googleDriveService.getFolderContents()
    return contents
  } catch (error) {
    console.error('Error:', error)
  }
}
```

### Search Files

```javascript
const searchFiles = async (query) => {
  try {
    const results = await googleDriveService.searchFiles(query)
    return results
  } catch (error) {
    console.error('Error searching:', error)
  }
}

// Usage
const styleGuides = await searchFiles('style')
```

### Create Document

```javascript
const createDocument = async (name, folderId) => {
  try {
    const doc = await googleDriveService.createDocument(name, folderId)
    return doc
  } catch (error) {
    console.error('Error creating document:', error)
  }
}
```

### Upload File

```javascript
const uploadToGoogleDrive = async (file, folderId) => {
  try {
    const result = await googleDriveService.uploadFile(file, folderId)
    return result
  } catch (error) {
    console.error('Error uploading:', error)
  }
}
```

---

## Real Examples

### Example 1: Article Submission Form

```jsx
import { useState } from 'react'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage, auth } from './firebase'

export function ArticleSubmissionForm() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'News'
  })
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageUrl = null

      // Upload image if provided
      if (image) {
        const imageRef = ref(storage, `uploads/${auth.currentUser.uid}/${image.name}`)
        const snapshot = await uploadBytes(imageRef, image)
        imageUrl = await getDownloadURL(snapshot.ref)
      }

      // Create submission in Firestore
      await addDoc(collection(db, 'submissions'), {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName,
        status: 'submitted',
        imageUrl: imageUrl,
        submittedAt: serverTimestamp()
      })

      alert('Article submitted successfully!')
      setFormData({ title: '', content: '', category: 'News' })
      setImage(null)
    } catch (error) {
      alert('Error submitting article: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Article Title"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />
      <textarea
        placeholder="Article Content"
        value={formData.content}
        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
        required
      />
      <select
        value={formData.category}
        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
      >
        <option>News</option>
        <option>Sports</option>
        <option>Opinions</option>
        <option>Features</option>
      </select>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImage(e.target.files[0])}
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Submitting...' : 'Submit Article'}
      </button>
    </form>
  )
}
```

### Example 2: Display Articles

```jsx
import { useState, useEffect } from 'react'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import { db } from './firebase'

export function ArticleList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const q = query(
          collection(db, 'articles'),
          where('status', '==', 'published'),
          orderBy('publishedAt', 'desc')
        )

        const snapshot = await getDocs(q)
        const articlesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))

        setArticles(articlesData)
      } catch (error) {
        console.error('Error fetching articles:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchArticles()
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <div className="articles-list">
      {articles.map(article => (
        <div key={article.id} className="article-card">
          {article.imageUrl && <img src={article.imageUrl} alt={article.title} />}
          <h2>{article.title}</h2>
          <p className="author">By {article.author}</p>
          <p className="content">{article.content.substring(0, 200)}...</p>
          <a href={`/article/${article.id}`}>Read More</a>
        </div>
      ))}
    </div>
  )
}
```

### Example 3: Update Assignment Status

```jsx
import googleIntegration from './services/googleIntegration'

export function WriterAssignmentTracker() {
  const updateAssignmentStatus = async (assignmentId, status, wordCount) => {
    try {
      const spreadsheetId = import.meta.env.VITE_GOOGLE_ASSIGNMENTS_SHEET_ID

      await googleIntegration.updateAssignmentProgress(
        spreadsheetId,
        assignmentId,
        status,
        wordCount
      )

      alert('Assignment status updated!')
    } catch (error) {
      console.error('Error updating:', error)
    }
  }

  return (
    <button onClick={() => updateAssignmentStatus(1, 'In Progress', 500)}>
      Save Progress
    </button>
  )
}
```

---

## Common Patterns

### Loading State

```jsx
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)

const fetchData = async () => {
  setLoading(true)
  setError(null)
  try {
    // Fetch data
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}
```

### Real-time Updates (Listener)

```javascript
import { onSnapshot } from 'firebase/firestore'

useEffect(() => {
  const q = query(collection(db, 'articles'), where('status', '==', 'published'))

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const articles = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    setArticles(articles)
  })

  // Cleanup listener
  return () => unsubscribe()
}, [])
```

---

## Next Steps

1. ✅ Understand the authentication flow
2. ✅ Learn Firestore CRUD operations
3. ✅ Practice with Firebase Storage uploads
4. ✅ Integrate Google Sheets for tracking
5. ✅ Build real features!

---

**Happy coding!** 🚀
