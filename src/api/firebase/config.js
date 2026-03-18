/**
 * Firebase Configuration
 * Initializes Firebase app with environment variables
 */

import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getStorage } from 'firebase/storage'
import { getFirestore } from 'firebase/firestore'
import logger from '../../utils/logger'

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

// Check if we should force mock auth (for testing without full Firebase setup)
const FORCE_MOCK_AUTH = import.meta.env.VITE_FORCE_MOCK_AUTH === 'true'

let app = null
let auth = null
let storage = null
let db = null
let googleProvider = null
let isConfigured = false

try {
  if (hasAllConfigValues(firebaseConfig) && !FORCE_MOCK_AUTH) {
    app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    storage = getStorage(app)
    db = getFirestore(app)
    googleProvider = new GoogleAuthProvider()
    googleProvider.addScope('https://www.googleapis.com/auth/drive.file')
    googleProvider.addScope('https://www.googleapis.com/auth/documents')
    isConfigured = true
    logger.info('[Firebase] Initialized successfully')
  } else {
    if (FORCE_MOCK_AUTH) {
      logger.warn('[Firebase] Mock auth forced. Using demo accounts.')
    } else {
      logger.warn('[Firebase] Missing config. Firebase features disabled in dev.')
    }
  }
} catch (err) {
  logger.error('[Firebase] Initialization failed', err)
}

export { app, auth, storage, db, googleProvider, isConfigured }
