#!/usr/bin/env node
/**
 * Deployment Test Script
 * Tests critical functionality after deployment
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, getDocs, query, limit } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const config = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || 'AIzaSyDiUNo4Xsx9A2JxwcjT45yg2GMxZleNHt0',
  authDomain: 'ibwheadlight-ee5a7.firebaseapp.com',
  projectId: 'ibwheadlight-ee5a7',
  storageBucket: 'ibwheadlight-ee5a7.firebasestorage.app',
  messagingSenderId: '956425352524',
  appId: '1:956425352524:web:fccfe42b81a95be0d70be9'
}

console.log('🔍 Testing Firebase Deployment...\n')

try {
  const app = initializeApp(config)
  const db = getFirestore(app)
  const auth = getAuth(app)

  console.log('✅ Firebase initialized successfully')
  console.log('📦 Project:', config.projectId)
  console.log('🔗 Auth Domain:', config.authDomain)
  console.log('')

  // Test Firestore connectivity
  console.log('📊 Testing Firestore...')
  const articlesRef = collection(db, 'articles')
  const q = query(articlesRef, limit(5))
  const snapshot = await getDocs(q)

  console.log(`✅ Firestore connected: Found ${snapshot.size} articles`)

  if (snapshot.size > 0) {
    console.log('\n📰 Sample Articles:')
    snapshot.forEach((doc) => {
      const data = doc.data()
      console.log(`  - ${data.title || 'Untitled'} (${data.status || 'unknown'})`)
    })
  } else {
    console.log('⚠️  No articles found in database')
  }

  console.log('\n✅ Deployment test completed successfully!')
  console.log('\n🌐 Live Site: https://ibwheadlight-ee5a7.web.app')

} catch (error) {
  console.error('❌ Error:', error.message)
  process.exit(1)
}
