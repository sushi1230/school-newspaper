/**
 * Firebase Authentication API
 * Handles all authentication operations
 */

import { signInWithPopup, signOut, onAuthStateChanged as firebaseOnAuthStateChanged } from 'firebase/auth'
import { auth, googleProvider, isConfigured } from './config'

/**
 * Sign in with Google popup
 * @returns {Promise<UserCredential>}
 */
export const signInWithGoogle = () => {
  if (!isConfigured || !auth || !googleProvider) {
    console.warn('[Auth] Firebase not configured - Google sign-in disabled')
    return Promise.reject(new Error('Firebase not configured'))
  }
  return signInWithPopup(auth, googleProvider)
}

/**
 * Sign out current user
 * @returns {Promise<void>}
 */
export const signOutUser = () => {
  if (!isConfigured || !auth) {
    console.warn('[Auth] Firebase not configured - sign out disabled')
    return Promise.resolve()
  }
  return signOut(auth)
}

/**
 * Listen to auth state changes
 * @param {Function} callback - Called with user object on auth state change
 * @returns {Function} Unsubscribe function
 */
export const onAuthStateChanged = (callback) => {
  if (!isConfigured || !auth) {
    console.warn('[Auth] Firebase not configured - auth state monitoring disabled')
    return () => {}
  }
  return firebaseOnAuthStateChanged(auth, callback)
}

/**
 * Get current user
 * @returns {User|null}
 */
export const getCurrentUser = () => {
  if (!isConfigured || !auth) {
    return null
  }
  return auth.currentUser
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return Boolean(getCurrentUser())
}
