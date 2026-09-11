import logger from '../utils/logger'
/**
 * Mock Authentication System
 * Simulates Firebase Authentication for local development/testing
 * No Firebase project or credentials required
 */

// Mock user data
const MOCK_USERS = [
  {
    uid: 'mock-user-1',
    email: 'student@school.edu',
    displayName: 'Test Student',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
  },
  {
    uid: 'mock-user-2',
    email: 'editor@school.edu',
    displayName: 'Test Editor',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
  },
]

class MockAuth {
  constructor() {
    this.currentUser = null
    this.listeners = []

    // Check localStorage for persisted user
    const savedUser = localStorage.getItem('mockAuthUser')
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser)
    }
  }

  // Simulate sign in with popup
  signInWithPopup() {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Use first mock user
        const user = MOCK_USERS[0]
        this.currentUser = user
        localStorage.setItem('mockAuthUser', JSON.stringify(user))

        // Notify listeners
        this.listeners.forEach(callback => callback(user))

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

        // Notify listeners
        this.listeners.forEach(callback => callback(null))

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
  logger.info('[MockAuth] Signing in with mock Google account')
  return mockAuth.signInWithPopup()
}

export const signOutUser = () => {
  logger.info('[MockAuth] Signing out')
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

export const auth = mockAuth
