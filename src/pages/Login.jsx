import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn, signInWithEmail, user, role, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  // Redirect if already logged in — wait for auth loading to finish so role is set
  useEffect(() => {
    if (!authLoading && user) {
      const redirectPath = role === 'admin' ? '/admin' :
                         role === 'editor' ? '/editor' :
                         role === 'writer' ? '/writer' : '/'
      navigate(redirectPath)
    }
  }, [user, role, authLoading, navigate])

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      setError('')
      await signIn()
      // Redirect will happen automatically via useEffect
    } catch (error) {
      if (error.message === 'Firebase not configured') {
        setError('Google sign-in is not configured yet. Please use the demo accounts below.')
      } else {
        setError('Sign in failed. Please try again.')
      }
      console.error('Google sign in error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEmailSignIn = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)
      setError('')
      await signInWithEmail(email, password)
      // Navigation will happen automatically via useEffect below
    } catch (error) {
      const code = error.code || ''
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setError('Invalid email or password. Please check your credentials.')
      } else if (code === 'auth/invalid-email') {
        setError('Invalid email address.')
      } else if (code === 'auth/user-disabled') {
        setError('This account has been disabled. Contact the administrator.')
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.')
      } else if (code === 'auth/operation-not-allowed') {
        setError('Email/password sign-in is not enabled. Enable it in the Firebase Console.')
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Check your internet connection.')
      } else {
        setError(error.message || 'Sign in failed. Please try again.')
      }
      console.error('Email sign in error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="main-content" style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      minHeight: '60vh'
    }}>
      <div style={{ 
        maxWidth: 400, 
        width: '100%', 
        padding: 32,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 12,
        border: '1px solid var(--border-color)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ margin: 0, marginBottom: 8, fontSize: 28 }}>
            The Headlight
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Sign in to access your dashboard
          </p>
        </div>

        {error && (
          <div style={{ 
            padding: 12, 
            backgroundColor: 'var(--error-color)', 
            color: 'white', 
            borderRadius: 6, 
            marginBottom: 20,
            fontSize: 14
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSignIn} style={{ marginBottom: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{ 
                width: '100%', 
                padding: '12px 16px', 
                borderRadius: 6, 
                border: '1px solid var(--border-color)',
                fontSize: 16,
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)'
              }}
            />
          </div>
          
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              style={{ 
                width: '100%', 
                padding: '12px 16px', 
                borderRadius: 6, 
                border: '1px solid var(--border-color)',
                fontSize: 16,
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="primary"
            style={{ 
              width: '100%', 
              padding: '12px 16px', 
              fontSize: 16,
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          marginBottom: 20,
          fontSize: 14,
          color: 'var(--text-secondary)'
        }}>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border-color)' }}></div>
          <span style={{ padding: '0 16px' }}>or</span>
          <div style={{ flex: 1, height: 1, backgroundColor: 'var(--border-color)' }}></div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          style={{ 
            width: '100%', 
            padding: '12px 16px', 
            borderRadius: 6,
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            fontSize: 16,
            cursor: 'pointer',
            opacity: loading ? 0.7 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          Sign in with Google
        </button>

        <div style={{ 
          marginTop: 24, 
          padding: 16, 
          backgroundColor: 'var(--bg-primary)', 
          borderRadius: 6,
          fontSize: 12,
          color: 'var(--text-secondary)'
        }}>
          <strong>Demo Accounts:</strong>
          <div style={{ marginTop: 8 }}>
            <div>Admin: admin@theheadlight.edu / admin123</div>
            <div>Editor: editor@theheadlight.edu / editor123</div>
            <div>Writer: writer@theheadlight.edu / writer123</div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <a href="/" style={{ color: 'var(--accent-color)', fontSize: 14 }}>
            ← Back to Homepage
          </a>
        </div>
      </div>
    </main>
  )
}

export default Login
