/**
 * Firebase Authentication API
 * Handles all authentication operations
 * Falls back to mock auth when Firebase is not configured
 */

import { signInWithPopup, signOut, onAuthStateChanged as firebaseOnAuthStateChanged } from 'firebase/auth'
import { auth, googleProvider, isConfigured } from './config'
import * as mockAuth from './mockAuth'

// Use mock auth when Firebase is not configured
const useMockAuth = !isConfigured || !auth

if (useMockAuth) {
  console.log('[Auth] Using mock authentication (Firebase not configured)')
}

/**
 * Sign in with Google popup
 * @returns {Promise<UserCredential>}
 */
export const signInWithGoogle = () => {
  if (useMockAuth) {
    return mockAuth.signInWithGoogle()
  }
  return signInWithPopup(auth, googleProvider)
}

/**
 * Sign out current user
 * @returns {Promise<void>}
 */
export const signOutUser = () => {
  if (useMockAuth) {
    return mockAuth.signOutUser()
  }
  return signOut(auth)
}

/**
 * Listen to auth state changes
 * @param {Function} callback - Called with user object on auth state change
 * @returns {Function} Unsubscribe function
 */
export const onAuthStateChanged = (callback) => {
  if (useMockAuth) {
    return mockAuth.onAuthStateChanged(callback)
  }
  return firebaseOnAuthStateChanged(auth, callback)
}

/**
 * Get current user
 * @returns {User|null}
 */
export const getCurrentUser = () => {
  if (useMockAuth) {
    return mockAuth.getCurrentUser()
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
