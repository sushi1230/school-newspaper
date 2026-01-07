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
  } else {
    // In dev without env vars, avoid crashing the app; features depending on Firebase will be no-ops.
    console.warn('[firebase] Missing Firebase env config. Firebase-dependent features are disabled in dev.')
  }
} catch (err) {
  console.error('[firebase] Failed to initialize Firebase:', err)
}

export { auth, storage, db, googleProvider }

// Safe Firebase functions that handle missing configuration
export const signInWithGoogle = () => {
  if (auth && googleProvider) {
    return signInWithPopup(auth, googleProvider)
  } else {
    console.warn('Firebase not configured - Google sign-in disabled')
    return Promise.reject(new Error('Firebase not configured'))
  }
}

export const signOutUser = () => {
  if (auth) {
    return signOut(auth)
  } else {
    console.warn('Firebase not configured - sign out disabled')
    return Promise.resolve()
  }
}

// Safe onAuthStateChanged wrapper
export const onAuthStateChanged = (callback) => {
  if (auth) {
    return auth.onAuthStateChanged(callback)
  } else {
    console.warn('Firebase not configured - auth state monitoring disabled')
    // Return a mock unsubscribe function
    return () => {}
  }
}


