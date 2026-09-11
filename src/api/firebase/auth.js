/**
 * Firebase Authentication API
 * Handles all authentication operations
 * Falls back to mock auth when Firebase is not configured
 * Demo accounts (e.g. admin@theheadlight.edu) always use mock auth so they
 * work regardless of whether real Firebase credentials are set up.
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

// Demo accounts that always use mock auth, even when Firebase is configured
const DEMO_EMAILS = new Set([
  'admin@theheadlight.edu',
  'editor@theheadlight.edu',
  'writer@theheadlight.edu',
  // Real Editor Accounts
  'ldevlin4804@student.pps.net',
  'eblaine9994@student.pps.net',
  'mmalempati0016@student.pps.net',
  'mpearson3573@student.pps.net',
  'mstone1989@student.pps.net',
  'njaitla8485@student.pps.net',
  'nmende3005@student.pps.net',
  'scoltoff0813@student.pps.net',
  'tginsberg5881@student.pps.net',
  'jolson7724@student.pps.net',
  'jvaron0301@student.pps.net',
  'vpascual1013@student.pps.net',
  'sreuther3302@student.pps.net',
  'thoward3569@student.pps.net',
  'preynolds1856@student.pps.net',
  'athompson9908@student.pps.net',
  'wfagan5911@student.pps.net',
])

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
 * Sign in with email and password.
 * Demo accounts always route to mock auth so they work in any environment.
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<UserCredential>}
 */
export const signInWithEmailAndPassword = (email, password) => {
  if (useMockAuth || DEMO_EMAILS.has(email)) {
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
 * Sign out current user — clears both Firebase and any active demo session.
 * @returns {Promise<void>}
 */
export const signOutUser = async () => {
  if (useMockAuth) {
    return mockAuth.signOutUser()
  }
  // Always clear demo session too
  await mockAuth.signOutUser()
  return signOut(auth)
}

/**
 * Listen to auth state changes.
 * When Firebase is configured this bridges both Firebase auth and mock auth
 * so demo accounts work alongside real Google sign-in.
 * @param {Function} callback - Called with user object on auth state change
 * @returns {Function} Unsubscribe function
 */
export const onAuthStateChanged = (callback) => {
  if (useMockAuth) {
    return mockAuth.onAuthStateChanged(callback)
  }

  // Bridge Firebase real auth + mock auth (for demo accounts)
  const unsubFirebase = firebaseOnAuthStateChanged(auth, (firebaseUser) => {
    if (firebaseUser) {
      // Real Firebase user takes priority
      callback(firebaseUser)
    } else if (!mockAuth.auth.currentUser) {
      // No Firebase user and no demo session → signed out
      callback(null)
    }
    // Otherwise a demo sign-in is active; the mock listener below handles it
  })

  const unsubMock = mockAuth.onAuthStateChanged((mockUser) => {
    // Only propagate mock auth changes when Firebase has no real user
    if (!auth.currentUser) {
      callback(mockUser)
    }
  })

  return () => {
    unsubFirebase()
    unsubMock()
  }
}

/**
 * Get current user
 * @returns {User|null}
 */
export const getCurrentUser = () => {
  if (useMockAuth) {
    return mockAuth.getCurrentUser()
  }
  return auth.currentUser || mockAuth.auth.currentUser || null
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
  // Check for active demo session
  if (mockAuth.auth.currentUser) {
    return mockAuth.getUserRole()
  }
  // For real Firebase, role must be fetched from Firestore
  return null
}
