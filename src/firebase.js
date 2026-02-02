// Minimal Firebase client initialization. Replace placeholders with your Firebase config.
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth'
import { getStorage } from 'firebase/storage'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

function hasAllConfigValues(cfg) {
  return Boolean(
    cfg.apiKey &&
    cfg.authDomain &&
    cfg.projectId &&
    cfg.storageBucket &&
    cfg.messagingSenderId &&
    cfg.appId
  )
}

let app = null
let auth = null
let storage = null
let db = null
let googleProvider = null

try {
  if (hasAllConfigValues(firebaseConfig)) {
    app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    storage = getStorage(app)
    db = getFirestore(app)
    googleProvider = new GoogleAuthProvider()

    // Connect to Firebase Emulators in development
    if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
      import('firebase/auth').then(({ connectAuthEmulator }) => {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
      })
      import('firebase/firestore').then(({ connectFirestoreEmulator }) => {
        connectFirestoreEmulator(db, 'localhost', 8080)
      })
      import('firebase/storage').then(({ connectStorageEmulator }) => {
        connectStorageEmulator(storage, 'localhost', 9199)
      })
      console.log('[firebase] Connecting to Firebase Emulators...')
    }
  } else {
    // In dev without env vars, avoid crashing the app; features depending on Firebase will be no-ops.
    console.warn('[firebase] Missing Firebase env config. Firebase-dependent features are disabled in dev.')
  }
} catch (err) {
  console.error('[firebase] Failed to initialize Firebase:', err)
}

export { app, auth, storage, db, googleProvider }

// Import auth functions from the centralized auth module
// This ensures mock auth is used when Firebase is not configured
import * as authModule from './api/firebase/auth'

export const signInWithGoogle = authModule.signInWithGoogle
export const signOutUser = authModule.signOutUser
export const onAuthStateChanged = authModule.onAuthStateChanged


