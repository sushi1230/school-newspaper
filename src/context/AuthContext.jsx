import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { signInWithGoogle, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOutUser, onAuthStateChanged, getUserRole } from '../api/firebase/auth'
import { authLogger } from '../utils/logger'

const AuthContext = createContext({
  role: 'reader',
  setRole: () => {},
  user: null,
  loading: true,
  signIn: () => {},
  signInWithEmail: () => {},
  signOut: () => {}
})

/**
 * Fetch user role from Firestore or localStorage (for mock auth).
 * Roles are stored in /users/{uid}/profile document in Firestore.
 * For mock auth, roles are stored in localStorage.
 */
async function fetchUserRole(uid, user) {
  try {
    const { db } = await import('../api/firebase')

    // If Firebase isn't configured, check localStorage for demo account role
    if (!db) {
      authLogger.info('Firestore not initialized, checking localStorage for role')

      // Try to get role from mock auth
      const mockRole = getUserRole()
      if (mockRole) {
        authLogger.info('Using role from mock auth', { uid, role: mockRole })
        return mockRole
      }

      // Check if user object has role (from mock auth)
      if (user && user.role) {
        authLogger.info('Using role from user object', { uid, role: user.role })
        return user.role
      }

      // Fallback to localStorage
      const localRole = localStorage.getItem('school-newspaper-role')
      if (localRole) {
        authLogger.info('Using role from localStorage', { uid, role: localRole })
        return localRole
      }

      authLogger.warn('No role found, defaulting to reader')
      return 'reader'
    }

    // Firebase is configured, fetch from Firestore
    const { doc, getDoc } = await import('firebase/firestore')
    const userDoc = await getDoc(doc(db, 'users', uid))

    if (userDoc.exists()) {
      const userData = userDoc.data()
      const userRole = userData.role || 'reader'
      authLogger.info('Fetched user role from Firestore', { uid, role: userRole })
      return userRole
    } else {
      // User document doesn't exist yet, create it with reader role
      authLogger.info('User document not found, creating with reader role', { uid })
      await createUserDocument(uid, 'reader')
      return 'reader'
    }
  } catch (error) {
    authLogger.error('Error fetching user role', error)
    return 'reader' // Default to reader on error
  }
}

/**
 * Create a user document in Firestore with default role.
 */
async function createUserDocument(uid, role = 'reader') {
  try {
    const { doc, setDoc, serverTimestamp } = await import('firebase/firestore')
    const { db } = await import('../api/firebase')

    if (!db) return

    await setDoc(doc(db, 'users', uid), {
      role,
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp()
    })
  } catch (error) {
    authLogger.error('Error creating user document', error)
  }
}

export function AuthProvider({ children }) {
  const [role, setRole] = useState('reader')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (firebaseUser) => {
      setLoading(true)
      setUser(firebaseUser)

      // Fetch role from Firestore or localStorage when user authenticates
      if (firebaseUser) {
        const userRole = await fetchUserRole(firebaseUser.uid, firebaseUser)
        setRole(userRole)
      } else {
        setRole('reader')
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = async () => {
    try {
      await signInWithGoogle()
      // Role will be fetched from Firestore/localStorage after authentication
    } catch (error) {
      authLogger.error('Google sign in failed', error)
      throw error
    }
  }

  const signInWithEmail = async (email, password) => {
    try {
      await signInWithEmailAndPassword(email, password)
      // Role will be fetched from Firestore/localStorage after authentication
    } catch (error) {
      authLogger.error('Email/password sign in failed', error)
      throw error
    }
  }

  const signUpWithEmail = async (email, password) => {
    try {
      await createUserWithEmailAndPassword(email, password)
      // Role will be fetched after authentication state updates
    } catch (error) {
      authLogger.error('Email/password sign up failed', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      await signOutUser()
      setRole('reader')
      setUser(null)
    } catch (error) {
      authLogger.error('Sign out failed', error)
      throw error
    }
  }

  /**
   * Update user role (admin only).
   * This will update the role in Firestore, which will trigger a re-fetch.
   * Only works if the current user is an admin (enforced by Firestore rules).
   */
  const updateUserRole = async (targetUid, newRole) => {
    try {
      const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore')
      const { db } = await import('../api/firebase')

      if (!db) {
        throw new Error('Firestore not initialized')
      }

      // Only admins can update roles (enforced by Firestore security rules)
      await updateDoc(doc(db, 'users', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp()
      })

      authLogger.info('User role updated', { targetUid, newRole })

      // If updating own role, refresh it
      if (user && targetUid === user.uid) {
        setRole(newRole)
      }
    } catch (error) {
      authLogger.error('Error updating user role', error)
      throw error
    }
  }

  const value = useMemo(() => ({
    role,
    setRole,
    user,
    loading,
    signIn,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    updateUserRole
  }), [role, user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

export function RequireRole({ minRole = 'editor', children }) {
  // Role hierarchy: reader < writer < editor < admin
  const order = { reader: 0, writer: 1, editor: 2, admin: 3 }
  const { role, loading } = useAuth()
  
  if (loading) {
    return (
      <main className="main-content">
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div>Loading...</div>
        </div>
      </main>
    )
  }
  
  if ((order[role] ?? 0) < (order[minRole] ?? 0)) {
    return (
      <main className="main-content">
        <div style={{ 
          textAlign: 'center', 
          padding: 40,
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 12,
          border: '1px solid var(--border-color)',
          maxWidth: 500,
          margin: '0 auto'
        }}>
          <h2 style={{ margin: 0, marginBottom: 16, color: 'var(--accent-color)' }}>
            Access Denied
          </h2>
          <p style={{ margin: 0, marginBottom: 20, color: 'var(--text-secondary)' }}>
            This page requires {minRole} role or higher. Your current role: {role}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <a href="/login" className="primary">
              Sign In
            </a>
            <a href="/" className="secondary">
              Go Home
            </a>
          </div>
        </div>
      </main>
    )
  }
  
  return children
}

// Helper function to check if user has minimum role
export function hasRole(userRole, minRole) {
  const order = { reader: 0, writer: 1, editor: 2, admin: 3 }
  return (order[userRole] ?? 0) >= (order[minRole] ?? 0)
}


