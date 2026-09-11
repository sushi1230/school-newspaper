#!/usr/bin/env node
/**
 * Test Google Docs Integration - Create Sample Article with Google Doc
 *
 * This script creates a test article in Firestore with a linked Google Doc.
 * It demonstrates the client-side Google Docs integration WITHOUT Cloud Functions.
 *
 * Run: node test-google-docs-article.js
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'

const config = {
  apiKey: "AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0",
  authDomain: "ibwheadlight-ee5a7.firebaseapp.com",
  projectId: "ibwheadlight-ee5a7",
  storageBucket: "ibwheadlight-ee5a7.firebasestorage.app",
  messagingSenderId: "956425352524",
  appId: "1:956425352524:web:fccfe42b81a95be0d70be9"
}

console.log('🧪 Testing Google Docs Integration...\n')
console.log('=' .repeat(60))

const app = initializeApp(config)
const db = getFirestore(app)

// Generate a mock Google Doc ID (in production, this comes from Google API)
function generateMockDocId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  for (let i = 0; i < 44; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return id
}

const mockDocId = generateMockDocId()
const mockDocLink = `https://docs.google.com/document/d/${mockDocId}/edit`

const testArticle = {
  // Article metadata
  title: "Test Article: Google Docs Integration Demo",
  content: `<h2>This article is linked to a Google Doc!</h2>

<p>This is a test article demonstrating the Google Docs integration feature. The content you're reading was either:</p>

<ul>
<li>Created directly in Google Docs and synced to Firestore</li>
<li>Created in Firestore and can be edited via Google Docs</li>
<li>Synced automatically every 5 minutes using our background sync service</li>
</ul>

<h3>How It Works</h3>

<p>Our system supports bidirectional syncing between Google Docs and Firestore:</p>

<ol>
<li><strong>Create:</strong> Writers can create articles using Google Docs interface</li>
<li><strong>Edit:</strong> All edits in Google Docs are synced to the database</li>
<li><strong>Collaborate:</strong> Multiple editors can work on the same document</li>
<li><strong>Publish:</strong> When ready, articles are published from the dashboard</li>
</ol>

<h3>Features Available (Client-Side)</h3>

<p>Even without Cloud Functions, we support:</p>

<ul>
<li>✅ Creating Google Docs for articles</li>
<li>✅ Linking docs to articles in Firestore</li>
<li>✅ Manual syncing on demand</li>
<li>✅ Background syncing every 5 minutes (when browser is active)</li>
<li>✅ Sharing documents with team members</li>
<li>✅ Rich text content extraction</li>
</ul>

<p><em>This demonstrates our FREE tier workaround that doesn't require Cloud Functions!</em></p>`,

  excerpt: "A test article demonstrating Google Docs integration with client-side background syncing as a workaround for Cloud Functions.",

  // Author info
  author: "Test User",
  writers: ["Test Writer"],
  editors: ["Lauren", "Eloise"],

  // Article status
  status: "draft", // draft articles will be auto-synced
  category: "Tech",
  featured: false,

  // Google Docs integration fields
  googleDocId: mockDocId,
  googleDocLink: mockDocLink,
  googleDocTitle: "Test Article: Google Docs Integration Demo",
  lastSynced: Timestamp.now(),

  // Metadata
  createdAt: Timestamp.now(),
  updatedAt: Timestamp.now(),
  views: 0,
  comments: 0,
  tags: ["test", "google-docs", "integration", "demo"]
}

async function createTestArticle() {
  try {
    console.log('📝 Creating test article with Google Docs integration...\n')

    console.log('Article Details:')
    console.log('  Title:', testArticle.title)
    console.log('  Status:', testArticle.status)
    console.log('  Category:', testArticle.category)
    console.log('  Google Doc ID:', testArticle.googleDocId)
    console.log('  Google Doc Link:', testArticle.googleDocLink)
    console.log('')

    const docRef = await addDoc(collection(db, 'articles'), testArticle)

    console.log('✅ SUCCESS! Article created with ID:', docRef.id)
    console.log('')
    console.log('=' .repeat(60))
    console.log('')
    console.log('🎉 GOOGLE DOCS INTEGRATION TEST COMPLETE!')
    console.log('')
    console.log('What was created:')
    console.log('  ✓ Article in Firestore')
    console.log('  ✓ Linked to mock Google Doc')
    console.log('  ✓ Ready for background syncing')
    console.log('')
    console.log('Next steps:')
    console.log('  1. Start the dev server: npm run dev')
    console.log('  2. Sign in with a demo account')
    console.log('  3. Background sync will start automatically')
    console.log('  4. Visit the dashboard to see the article')
    console.log('  5. Click the Google Doc link to "edit" (mock)')
    console.log('')
    console.log('To test real Google Docs:')
    console.log('  1. Sign in with Google OAuth in the app')
    console.log('  2. Create a new article')
    console.log('  3. Click "Create with Google Doc"')
    console.log('  4. A real Google Doc will be created!')
    console.log('')
    console.log('=' .repeat(60))

    process.exit(0)
  } catch (error) {
    console.error('❌ ERROR creating article:', error.message)
    console.error(error)
    process.exit(1)
  }
}

// Run the test
createTestArticle()
