import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { signInWithGoogle, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOutUser, onAuthStateChanged, getUserRole, sendMagicLink as authSendMagicLink, completeMagicLinkSignIn as authCompleteMagicLink } from '../api/firebase/auth'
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

const NOW = () => new Date().toISOString()

/**
 * Fetch user role from Supabase users table or localStorage (for mock auth).
 */
async function fetchUserRole(uid, user) {
  try {
    const { db } = await import('../api/firebase')

    if (!db) {
      // No Supabase — use mock auth role
      const mockRole = getUserRole()
      if (mockRole) return mockRole
      if (user && user.role) return user.role
      return localStorage.getItem('school-newspaper-role') || 'reader'
    }

    // Mock/demo users use their assigned role
    const mockRole = getUserRole()
    if (mockRole) return mockRole

    // Fetch from Supabase users table
    const { data, error } = await db.from('users').select('role').eq('id', uid).maybeSingle()
    if (error) throw error

    if (data) {
      authLogger.info('Fetched user role from Supabase', { uid, role: data.role })
      return data.role || 'reader'
    }

    // User row doesn't exist yet — create it
    authLogger.info('User row not found, creating with reader role', { uid })
    await createUserDocument(uid, user?.email, 'reader')
    return 'reader'
  } catch (error) {
    authLogger.error('Error fetching user role', error)
    return 'reader'
  }
}

/**
 * Create a user row in Supabase with default role.
 */
async function createUserDocument(uid, email, role = 'reader') {
  try {
    const { db } = await import('../api/firebase')
    if (!db) return
    await db.from('users').upsert({
      id: uid,
      email: email || '',
      role,
      created_at: NOW(),
      last_login: NOW(),
    })
  } catch (error) {
    authLogger.error('Error creating user row', error)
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

  const sendMagicLink = async (email) => {
    await authSendMagicLink(email)
  }

  const completeMagicLinkSignIn = async (email) => {
    await authCompleteMagicLink(email)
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
   * Writes to Supabase users table.
   */
  const updateUserRole = async (targetUid, newRole) => {
    try {
      const { db } = await import('../api/firebase')
      if (!db) throw new Error('Database not initialized')
      const { error } = await db.from('users').update({
        role: newRole,
        updated_at: NOW(),
      }).eq('id', targetUid)
      if (error) throw error
      authLogger.info('User role updated in Supabase', { targetUid, newRole })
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
    updateUserRole,
    sendMagicLink,
    completeMagicLinkSignIn,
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


