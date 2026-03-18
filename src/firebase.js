/**
 * Firebase client - Main entry point
 * Re-exports Firebase services from the centralized config
 *
 * Note: This file maintains backward compatibility for existing imports.
 * All new code should import from './api/firebase' directly.
 */

// Import Firebase services from centralized config
import { app, auth, storage, db, googleProvider, isConfigured } from './api/firebase/config'
import { firebaseLogger } from './utils/logger'

// Add emulator support if enabled
if (isConfigured && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  import('firebase/auth').then(({ connectAuthEmulator }) => {
    if (auth && !auth._deleted) {
      connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
    }
  }).catch(() => {})

  import('firebase/firestore').then(({ connectFirestoreEmulator }) => {
    if (db && !db._terminated) {
      connectFirestoreEmulator(db, 'localhost', 8080)
    }
  }).catch(() => {})

  import('firebase/storage').then(({ connectStorageEmulator }) => {
    if (storage) {
      connectStorageEmulator(storage, 'localhost', 9199)
    }
  }).catch(() => {})

  firebaseLogger.info('Connecting to Firebase Emulators...')
}

export { app, auth, storage, db, googleProvider, isConfigured }

// Import auth functions from the centralized auth module
// This ensures mock auth is used when Firebase is not configured
import * as authModule from './api/firebase/auth'

export const signInWithGoogle = authModule.signInWithGoogle
export const signOutUser = authModule.signOutUser
export const onAuthStateChanged = authModule.onAuthStateChanged


