/**
 * Firebase Authentication API
 * Handles all authentication operations
 * Falls back to mock auth when Firebase is not configured
 */

import { signInWithPopup, signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword, createUserWithEmailAndPassword as firebaseCreateUserWithEmailAndPassword, signOut, onAuthStateChanged as firebaseOnAuthStateChanged, GoogleAuthProvider } from 'firebase/auth'
import { auth, googleProvider, isConfigured } from './config'
import * as mockAuth from './mockAuth'
import { authLogger } from '../../utils/logger'

// Use mock auth when Firebase is not configured
const useMockAuth = !isConfigured || !auth

if (useMockAuth) {
  authLogger.info('Using mock authentication (Firebase not configured)')
}

/**
 * Sign in with Google popup
 * @returns {Promise<UserCredential>}
 */
export const signInWithGoogle = async () => {
  if (useMockAuth) {
    return mockAuth.signInWithGoogle()
  }
  const result = await signInWithPopup(auth, googleProvider)
  const credential = GoogleAuthProvider.credentialFromResult(result)
  if (credential?.accessToken) {
    localStorage.setItem('google_access_token', credential.accessToken)
  }
  return result
}

export const getGoogleAccessToken = () => {
  return localStorage.getItem('google_access_token')
}

/**
 * Sign in with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<UserCredential>}
 */
export const signInWithEmailAndPassword = (email, password) => {
  if (useMockAuth) {
    return mockAuth.signInWithEmailAndPassword(email, password)
  }
  return firebaseSignInWithEmailAndPassword(auth, email, password)
}

/**
 * Create a new user with email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<UserCredential>}
 */
export const createUserWithEmailAndPassword = (email, password) => {
  if (useMockAuth) {
    return mockAuth.createUserWithEmailAndPassword(email, password)
  }
  return firebaseCreateUserWithEmailAndPassword(auth, email, password)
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

/**
 * Get user role (only works with mock auth)
 * @returns {string} User role
 */
export const getUserRole = () => {
  if (useMockAuth) {
    return mockAuth.getUserRole()
  }
  // For real Firebase, role must be fetched from Firestore
  return null
}
