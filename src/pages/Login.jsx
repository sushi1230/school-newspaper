import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import logger from '../utils/logger'

function Login() {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const { signIn, signInWithEmail, signUpWithEmail, user, role, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  // Debug logging
  useEffect(() => {
    logger.info('[Login] Auth state:', { user: user?.email, role, authLoading })
  }, [user, role, authLoading])

  // Redirect if already logged in — wait for auth loading to finish so role is set
  useEffect(() => {
    if (!authLoading && user) {
      const redirectPath = role === 'admin' ? '/admin' :
                         role === 'editor' ? '/editor' :
                         role === 'writer' ? '/writer' : '/'
      logger.info('Redirecting to:', redirectPath, 'Role:', role)
      navigate(redirectPath)
    }
  }, [user, role, authLoading, navigate])

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      setError('')
      await signIn()
    } catch (error) {
      if (error.message === 'Firebase not configured') {
        setError('Google sign-in is not configured yet. Please use email/password.')
      } else {
        setError('Sign in failed. Please try again.')
      }
      logger.error('Google sign in error:', error)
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
      // Redirect will be handled by useEffect after auth state updates
      logger.info('Sign in successful, waiting for redirect...')
    } catch (error) {
      const code = error.code || ''
      if (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password') {
        setError('Invalid email or password.')
      } else if (code === 'auth/invalid-email') {
        setError('Invalid email address.')
      } else if (code === 'auth/user-disabled') {
        setError('This account has been disabled. Contact the administrator.')
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.')
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Check your internet connection.')
      } else {
        setError(error.message || 'Sign in failed. Please try again.')
      }
      setLoading(false)
    }
  }

  const handleSignUp = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    try {
      setLoading(true)
      setError('')
      await signUpWithEmail(email, password)
      // Navigation handled by useEffect
    } catch (error) {
      const code = error.code || ''
      if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Try signing in.')
      } else if (code === 'auth/invalid-email') {
        setError('Invalid email address.')
      } else if (code === 'auth/weak-password') {
        setError('Password is too weak. Use at least 6 characters.')
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Check your internet connection.')
      } else {
        setError(error.message || 'Sign up failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setSuccessMessage('')
    setPassword('')
    setConfirmPassword('')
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
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <h1 style={{ margin: 0, marginBottom: 8, fontSize: 28 }}>
            The Headlight
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            {mode === 'signin' ? 'Sign in to access your dashboard' : 'Create a new account'}
          </p>
        </div>

        {/* Mode toggle */}
        <div style={{
          display: 'flex',
          borderRadius: 8,
          border: '1px solid var(--border-color)',
          overflow: 'hidden',
          marginBottom: 24
        }}>
          <button
            type="button"
            onClick={() => switchMode('signin')}
            style={{
              flex: 1,
              padding: '10px 0',
              border: 'none',
              backgroundColor: mode === 'signin' ? 'var(--accent-color)' : 'transparent',
              color: mode === 'signin' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: mode === 'signin' ? 'bold' : 'normal',
              fontSize: 14
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            style={{
              flex: 1,
              padding: '10px 0',
              border: 'none',
              borderLeft: '1px solid var(--border-color)',
              backgroundColor: mode === 'signup' ? 'var(--accent-color)' : 'transparent',
              color: mode === 'signup' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: mode === 'signup' ? 'bold' : 'normal',
              fontSize: 14
            }}
          >
            Sign Up
          </button>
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

        {successMessage && (
          <div style={{
            padding: 12,
            backgroundColor: '#22c55e',
            color: 'white',
            borderRadius: 6,
            marginBottom: 20,
            fontSize: 14
          }}>
            {successMessage}
          </div>
        )}

        {mode === 'signin' ? (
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
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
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
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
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
        ) : (
          <form onSubmit={handleSignUp} style={{ marginBottom: 24 }}>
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
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 6,
                  border: '1px solid var(--border-color)',
                  fontSize: 16,
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 6,
                  border: '1px solid var(--border-color)',
                  fontSize: 16,
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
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
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 12, marginBottom: 0, textAlign: 'center' }}>
              New accounts start with reader access. An admin can upgrade your role.
            </p>
          </form>
        )}

        <div style={{
          marginTop: 8,
          padding: '10px 14px',
          backgroundColor: 'var(--bg-primary)',
          borderRadius: 6,
          fontSize: 13,
          color: 'var(--text-secondary)',
          lineHeight: 1.5
        }}>
          Use your personal email (e.g. Gmail) — PPS school accounts are not supported for login.
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <a href="/" style={{ color: 'var(--accent-color)', fontSize: 14 }}>
            Back to Homepage
          </a>
          <button
            onClick={() => {
              localStorage.clear()
              window.location.reload()
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              fontSize: 12,
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Clear Session & Reload
          </button>
        </div>
      </div>
    </main>
  )
}

export default Login
