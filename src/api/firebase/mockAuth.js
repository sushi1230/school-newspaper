/**
 * Mock Authentication System
 * Simulates Firebase Authentication for local development/testing
 * No Firebase project or credentials required
 */

import { authLogger } from '../../utils/logger'

// Mock user data - Demo accounts matching Login.jsx
const MOCK_USERS = {
  'admin@theheadlight.edu': {
    uid: 'mock-admin-1',
    email: 'admin@theheadlight.edu',
    displayName: 'Admin User',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'admin'
  },
  'editor@theheadlight.edu': {
    uid: 'mock-editor-1',
    email: 'editor@theheadlight.edu',
    displayName: 'Editor User',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'writer@theheadlight.edu': {
    uid: 'mock-writer-1',
    email: 'writer@theheadlight.edu',
    displayName: 'Writer User',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'student@school.edu': {
    uid: 'mock-reader-1',
    email: 'student@school.edu',
    displayName: 'Test Student',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'reader'
  }
}

// Demo account credentials
const DEMO_CREDENTIALS = {
  'admin@theheadlight.edu': 'admin123',
  'editor@theheadlight.edu': 'editor123',
  'writer@theheadlight.edu': 'writer123'
}

class MockAuth {
  constructor() {
    this.currentUser = null
    this.listeners = []

    // Check localStorage for persisted user
    const savedUser = localStorage.getItem('mockAuthUser')
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser)
      } catch (err) {
        authLogger.warn('Failed to parse saved mock user', err)
        localStorage.removeItem('mockAuthUser')
      }
    }
  }

  // Simulate email/password sign in
  signInWithEmailAndPassword(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check credentials
        if (DEMO_CREDENTIALS[email] === password) {
          const user = MOCK_USERS[email]
          this.currentUser = user
          localStorage.setItem('mockAuthUser', JSON.stringify(user))

          // Also store role for quick access
          localStorage.setItem('school-newspaper-role', user.role)

          // Notify listeners
          this.listeners.forEach(callback => callback(user))

          authLogger.info('Mock email/password sign in successful', { email, role: user.role })

          resolve({
            user,
            credential: null,
            operationType: 'signIn',
          })
        } else {
          authLogger.warn('Mock sign in failed - invalid credentials', { email })
          const error = new Error('Invalid email or password')
          error.code = 'auth/invalid-credential'
          reject(error)
        }
      }, 800) // Simulate network delay
    })
  }

  // Simulate sign in with popup (Google)
  signInWithPopup() {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Use admin user for Google sign-in
        const user = MOCK_USERS['admin@theheadlight.edu']
        this.currentUser = user
        localStorage.setItem('mockAuthUser', JSON.stringify(user))
        localStorage.setItem('school-newspaper-role', user.role)

        // Notify listeners
        this.listeners.forEach(callback => callback(user))

        authLogger.info('Mock Google sign in successful', { email: user.email, role: user.role })

        resolve({
          user,
          credential: null,
          operationType: 'signIn',
        })
      }, 500) // Simulate network delay
    })
  }

  // Simulate sign out
  signOut() {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.currentUser = null
        localStorage.removeItem('mockAuthUser')
        localStorage.removeItem('school-newspaper-role')

        // Notify listeners
        this.listeners.forEach(callback => callback(null))

        authLogger.info('Mock sign out successful')

        resolve()
      }, 300)
    })
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    this.listeners.push(callback)

    // Immediately call with current state
    callback(this.currentUser)

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback)
    }
  }
}

// Create singleton instance
const mockAuth = new MockAuth()

// Export functions that match Firebase Auth API
export const signInWithGoogle = () => {
  authLogger.debug('Initiating mock Google sign-in')
  return mockAuth.signInWithPopup()
}

export const signInWithEmailAndPassword = (email, password) => {
  authLogger.debug('Initiating mock email/password sign-in', { email })
  return mockAuth.signInWithEmailAndPassword(email, password)
}

export const signOutUser = () => {
  authLogger.debug('Initiating mock sign out')
  return mockAuth.signOut()
}

export const onAuthStateChanged = (callback) => {
  return mockAuth.onAuthStateChanged(callback)
}

export const getCurrentUser = () => {
  return mockAuth.currentUser
}

export const isAuthenticated = () => {
  return Boolean(mockAuth.currentUser)
}

/**
 * Get user role from mock user or localStorage
 */
export const getUserRole = () => {
  if (mockAuth.currentUser && mockAuth.currentUser.role) {
    return mockAuth.currentUser.role
  }
  // Fallback to localStorage for demo accounts
  return localStorage.getItem('school-newspaper-role') || 'reader'
}

export const auth = mockAuth
