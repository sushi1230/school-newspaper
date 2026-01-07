import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { auth, signInWithGoogle, signOutUser, onAuthStateChanged } from '../firebase'

const STORAGE_KEY = 'school-newspaper-role'
const AuthContext = createContext({ 
  role: 'reader', 
  setRole: () => {}, 
  user: null, 
  loading: true,
  signIn: () => {},
  signOut: () => {}
})

export function AuthProvider({ children }) {
  const [role, setRole] = useState(() => localStorage.getItem(STORAGE_KEY) || 'reader')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
      
      // If user is authenticated, try to get their role from Firestore
      if (firebaseUser) {
        // In real implementation, fetch role from Firestore
        // For now, use localStorage
        const savedRole = localStorage.getItem(STORAGE_KEY) || 'reader'
        setRole(savedRole)
      } else {
        setRole('reader')
      }
    })

    // If Firebase isn't configured, set loading to false immediately
    if (!auth) {
      setLoading(false)
      setUser(null)
    }

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    try { 
      localStorage.setItem(STORAGE_KEY, role) 
    } catch (error) {
      console.warn('Failed to save role to localStorage:', error)
    }
  }, [role])

  const signIn = async () => {
    try {
      await signInWithGoogle()
      // Role will be set after authentication
    } catch (error) {
      console.error('Sign in failed:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      await signOutUser()
      setRole('reader')
      setUser(null)
    } catch (error) {
      console.error('Sign out failed:', error)
      throw error
    }
  }

  const value = useMemo(() => ({ 
    role, 
    setRole, 
    user, 
    loading,
    signIn,
    signOut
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


