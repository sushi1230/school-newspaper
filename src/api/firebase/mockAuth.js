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
  },
  // Real Editor Accounts
  'ldevlin4804@student.pps.net': {
    uid: 'editor-lauren',
    email: 'ldevlin4804@student.pps.net',
    displayName: 'Lauren (Editor-in-Chief)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'admin'
  },
  'eblaine9994@student.pps.net': {
    uid: 'editor-eloise',
    email: 'eblaine9994@student.pps.net',
    displayName: 'Eloise (Managing Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'admin'
  },
  'mmalempati0016@student.pps.net': {
    uid: 'editor-malia',
    email: 'mmalempati0016@student.pps.net',
    displayName: 'Malia M. (Publishing Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'mpearson3573@student.pps.net': {
    uid: 'editor-maggie',
    email: 'mpearson3573@student.pps.net',
    displayName: 'Maggie (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'mstone1989@student.pps.net': {
    uid: 'editor-malija',
    email: 'mstone1989@student.pps.net',
    displayName: 'Malija S. (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'njaitla8485@student.pps.net': {
    uid: 'editor-naima',
    email: 'njaitla8485@student.pps.net',
    displayName: 'Naima (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'nmende3005@student.pps.net': {
    uid: 'editor-neea',
    email: 'nmende3005@student.pps.net',
    displayName: 'Neea (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'scoltoff0813@student.pps.net': {
    uid: 'editor-shara',
    email: 'scoltoff0813@student.pps.net',
    displayName: 'Shara (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'tginsberg5881@student.pps.net': {
    uid: 'editor-tobias',
    email: 'tginsberg5881@student.pps.net',
    displayName: 'Tobias (Section Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'jolson7724@student.pps.net': {
    uid: 'editor-jonas',
    email: 'jolson7724@student.pps.net',
    displayName: 'Jonas (Copy Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'jvaron0301@student.pps.net': {
    uid: 'editor-josephine',
    email: 'jvaron0301@student.pps.net',
    displayName: 'Josephine (Copy Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'vpascual1013@student.pps.net': {
    uid: 'editor-vince',
    email: 'vpascual1013@student.pps.net',
    displayName: 'Vince (Copy Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'sreuther3302@student.pps.net': {
    uid: 'editor-shayla',
    email: 'sreuther3302@student.pps.net',
    displayName: 'Shayla (Marketing Officer)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'thoward3569@student.pps.net': {
    uid: 'editor-taylor',
    email: 'thoward3569@student.pps.net',
    displayName: 'Taylor (Marketing Officer)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'writer'
  },
  'preynolds1856@student.pps.net': {
    uid: 'editor-jj',
    email: 'preynolds1856@student.pps.net',
    displayName: 'JJ (Multimedia Editor)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'athompson9908@student.pps.net': {
    uid: 'editor-ava',
    email: 'athompson9908@student.pps.net',
    displayName: 'Ava (Head of Design)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'editor'
  },
  'wfagan5911@student.pps.net': {
    uid: 'editor-witnee',
    email: 'wfagan5911@student.pps.net',
    displayName: 'Witnee (Liaison)',
    photoURL: 'https://via.placeholder.com/150',
    emailVerified: true,
    role: 'admin'
  }
}

// Demo account credentials
const DEMO_CREDENTIALS = {
  'admin@theheadlight.edu': 'admin123',
  'editor@theheadlight.edu': 'editor123',
  'writer@theheadlight.edu': 'writer123',
  'student@school.edu': 'student123',
  // Real Editor Passwords
  'ldevlin4804@student.pps.net': 'Headlight2024!',
  'eblaine9994@student.pps.net': 'NewsDesk2024!',
  'mmalempati0016@student.pps.net': 'Publish2024!',
  'mpearson3573@student.pps.net': 'Section2024!',
  'mstone1989@student.pps.net': 'Editor2024!',
  'njaitla8485@student.pps.net': 'Stories2024!',
  'nmende3005@student.pps.net': 'Articles2024!',
  'scoltoff0813@student.pps.net': 'Content2024!',
  'tginsberg5881@student.pps.net': 'Journal2024!',
  'jolson7724@student.pps.net': 'CopyEdit2024!',
  'jvaron0301@student.pps.net': 'Proofread2024!',
  'vpascual1013@student.pps.net': 'Grammar2024!',
  'sreuther3302@student.pps.net': 'Marketing2024!',
  'thoward3569@student.pps.net': 'Promote2024!',
  'preynolds1856@student.pps.net': 'Media2024!',
  'athompson9908@student.pps.net': 'Design2024!',
  'wfagan5911@student.pps.net': 'Liaison2024!'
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

export const createUserWithEmailAndPassword = (email, password) => {
  authLogger.debug('Initiating mock email/password sign-up', { email })
  // If it's a known demo account, sign in normally
  if (DEMO_CREDENTIALS[email] !== undefined) {
    return mockAuth.signInWithEmailAndPassword(email, password)
  }
  // For unknown emails, create a temporary reader account in memory
  return new Promise((resolve) => {
    setTimeout(() => {
      const newUser = {
        uid: `mock-${Date.now()}`,
        email,
        displayName: email.split('@')[0],
        photoURL: null,
        emailVerified: false,
        role: 'reader',
      }
      mockAuth.currentUser = newUser
      localStorage.setItem('mockAuthUser', JSON.stringify(newUser))
      localStorage.setItem('school-newspaper-role', 'reader')
      mockAuth.listeners.forEach(cb => cb(newUser))
      authLogger.info('Mock sign-up: created reader account', { email })
      resolve({ user: newUser, credential: null, operationType: 'signIn' })
    }, 800)
  })
}

export const signOutUser = () => {
  authLogger.debug('Initiating mock sign out')
  return mockAuth.signOut()
}

export const sendPasswordResetEmail = (email) => {
  authLogger.debug('Mock password reset email sent', { email })
  return new Promise(resolve => setTimeout(resolve, 600))
}

export const sendMagicLink = (email) => {
  authLogger.debug('Mock magic link send', { email })
  return new Promise((resolve) => {
    setTimeout(() => {
      localStorage.setItem('mockMagicLinkEmail', email)
      resolve()
    }, 600)
  })
}

export const completeMagicLinkSignIn = (email) => {
  authLogger.debug('Mock magic link sign in', { email })
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const pendingEmail = email || localStorage.getItem('mockMagicLinkEmail')
      if (!pendingEmail) {
        const error = new Error('No pending magic link session')
        error.code = 'auth/invalid-action-code'
        reject(error)
        return
      }
      let user = MOCK_USERS[pendingEmail]
      if (!user) {
        user = {
          uid: `mock-${Date.now()}`,
          email: pendingEmail,
          displayName: pendingEmail.split('@')[0],
          photoURL: null,
          emailVerified: true,
          role: 'reader',
        }
      }
      mockAuth.currentUser = user
      localStorage.setItem('mockAuthUser', JSON.stringify(user))
      localStorage.setItem('school-newspaper-role', user.role)
      localStorage.removeItem('mockMagicLinkEmail')
      mockAuth.listeners.forEach(cb => cb(user))
      authLogger.info('Mock magic link sign in successful', { email: pendingEmail, role: user.role })
      resolve({ user, credential: null, operationType: 'signIn' })
    }, 400)
  })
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
