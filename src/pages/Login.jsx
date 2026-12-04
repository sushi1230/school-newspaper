import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { sendPasswordResetEmail, isMagicLinkCallback } from '../api/firebase/auth'
import { useNavigate } from 'react-router-dom'
import logger from '../utils/logger'

function Login() {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup' | 'reset' | 'magic'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [magicLinkSent, setMagicLinkSent] = useState(false)
  const [magicEmail, setMagicEmail] = useState('')
  const { signIn, signInWithEmail, signUpWithEmail, sendMagicLink, completeMagicLinkSignIn, user, role, loading: authLoading } = useAuth()
  const [resetEmail, setResetEmail] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Sign In — The Headlight'
  }, [])

  // Complete magic link sign-in if landing back from email link
  useEffect(() => {
    if (isMagicLinkCallback()) {
      const savedEmail = localStorage.getItem('mockMagicLinkEmail') || localStorage.getItem('emailForSignIn') || ''
      setMode('magic')
      setMagicEmail(savedEmail)
      setLoading(true)
      completeMagicLinkSignIn(savedEmail).catch((err) => {
        setError('Magic link sign-in failed. Please request a new link.')
        logger.error('Magic link completion error:', err)
      }).finally(() => setLoading(false))
    }
  }, [])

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

  // Normalize error messages from both Supabase and mock auth
  function authError(err) {
    const msg = (err?.message || '').toLowerCase()
    if (msg.includes('invalid login') || msg.includes('invalid credential') || msg.includes('user not found') || msg.includes('wrong password') || err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
      return 'Invalid email or password.'
    }
    if (msg.includes('email not confirmed') || msg.includes('email not verified')) {
      return 'Please verify your email before signing in. Check your inbox for a confirmation link.'
    }
    if (msg.includes('already registered') || msg.includes('already in use') || err?.code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Try signing in.'
    }
    if (msg.includes('weak password') || msg.includes('at least 6') || err?.code === 'auth/weak-password') {
      return 'Password is too weak. Use at least 6 characters.'
    }
    if (msg.includes('invalid email') || err?.code === 'auth/invalid-email') {
      return 'Invalid email address.'
    }
    if (msg.includes('disabled') || err?.code === 'auth/user-disabled') {
      return 'This account has been disabled. Contact the administrator.'
    }
    if (msg.includes('too many') || msg.includes('rate limit') || err?.code === 'auth/too-many-requests') {
      return 'Too many failed attempts. Please wait a moment and try again.'
    }
    if (msg.includes('network') || err?.code === 'auth/network-request-failed') {
      return 'Network error. Check your internet connection.'
    }
    if (msg.includes('not configured') || msg.includes('not set up')) {
      return 'Google sign-in is not configured yet. Please use email/password.'
    }
    return err?.message || 'Something went wrong. Please try again.'
  }

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true)
      setError('')
      await signIn()
    } catch (error) {
      setError(authError(error))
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
      logger.info('Sign in successful, waiting for redirect...')
    } catch (error) {
      setError(authError(error))
    } finally {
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
      setSuccessMessage('Account created! An admin will assign your role shortly. You can explore the site in the meantime.')
    } catch (error) {
      setError(authError(error))
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    if (!resetEmail.trim()) { setError('Enter your email address.'); return }
    try {
      setLoading(true)
      setError('')
      await sendPasswordResetEmail(resetEmail.trim())
      setSuccessMessage('Password reset email sent! Check your inbox.')
      setResetEmail('')
    } catch (err) {
      setError(authError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleMagicLink = async (e) => {
    e.preventDefault()
    if (!magicEmail.trim()) { setError('Enter your email address.'); return }
    try {
      setLoading(true)
      setError('')
      await sendMagicLink(magicEmail.trim())
      setMagicLinkSent(true)
    } catch (err) {
      setError('Failed to send sign-in link. Please try again.')
      logger.error('Magic link send error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSimulateMagicLink = async () => {
    try {
      setLoading(true)
      setError('')
      await completeMagicLinkSignIn(magicEmail.trim())
    } catch (err) {
      setError('Sign-in failed. Please request a new link.')
      logger.error('Magic link sim error:', err)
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
    setResetEmail('')
    setMagicLinkSent(false)
    setMagicEmail('')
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
            {mode === 'signin' ? 'Sign in to access your dashboard' :
             mode === 'signup' ? 'Create a new account' :
             mode === 'magic' ? 'Sign in with a link sent to your email' :
             'Reset your password'}
          </p>
        </div>

        {/* Mode toggle */}
        {mode !== 'reset' && mode !== 'magic' && (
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
        )}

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

        {mode === 'magic' ? (
          <div style={{ marginBottom: 24 }}>
            {!magicLinkSent ? (
              <form onSubmit={handleMagicLink}>
                <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-secondary)' }}>
                  Enter your email and we'll send you a one-click sign-in link — no password needed.
                </p>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>Email</label>
                  <input
                    type="email"
                    value={magicEmail}
                    onChange={(e) => setMagicEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    autoFocus
                    style={{ width: '100%', padding: '12px 16px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 16, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                  />
                </div>
                <button type="submit" disabled={loading} className="primary" style={{ width: '100%', padding: '12px 16px', fontSize: 16, marginBottom: 12 }}>
                  {loading ? 'Sending…' : 'Send Sign-in Link'}
                </button>
                <button type="button" onClick={() => switchMode('signin')} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: 14, cursor: 'pointer', width: '100%' }}>
                  ← Back to Sign In
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📬</div>
                <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>Check your email</h3>
                <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  We sent a sign-in link to <strong>{magicEmail}</strong>. Click the link in the email to sign in.
                </p>
                {import.meta.env.DEV && (
                  <div style={{ padding: '12px 16px', backgroundColor: 'var(--light-gray)', borderRadius: 8, marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <strong>Dev mode:</strong> no real email is sent.
                    <br />
                    <button
                      type="button"
                      onClick={handleSimulateMagicLink}
                      disabled={loading}
                      style={{ marginTop: 10, padding: '8px 16px', backgroundColor: 'var(--forest-medium)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 600 }}
                    >
                      {loading ? 'Signing in…' : 'Simulate clicking the email link →'}
                    </button>
                  </div>
                )}
                <button type="button" onClick={() => { setMagicLinkSent(false) }} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: 13, cursor: 'pointer' }}>
                  Use a different email
                </button>
              </div>
            )}
          </div>
        ) : mode === 'reset' ? (
          <form onSubmit={handlePasswordReset} style={{ marginBottom: 24 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>Reset Password</h2>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-secondary)' }}>
              Enter your email and we'll send a reset link.
            </p>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, fontWeight: 'bold' }}>Email</label>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="your@email.com"
                required
                style={{ width: '100%', padding: '12px 16px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 16, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              />
            </div>
            <button type="submit" disabled={loading} className="primary" style={{ width: '100%', padding: '12px 16px', fontSize: 16, marginBottom: 12 }}>
              {loading ? 'Sending…' : 'Send Reset Email'}
            </button>
            <button type="button" onClick={() => switchMode('signin')} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: 14, cursor: 'pointer', width: '100%' }}>
              ← Back to Sign In
            </button>
          </form>
        ) : mode === 'signin' ? (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <button
                type="button"
                onClick={() => switchMode('magic')}
                style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: 13, cursor: 'pointer' }}
              >
                Sign in with email link
              </button>
              <button
                type="button"
                onClick={() => switchMode('reset')}
                style={{ background: 'none', border: 'none', color: 'var(--accent-color)', fontSize: 13, cursor: 'pointer' }}
              >
                Forgot password?
              </button>
            </div>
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
          Staff: use your assigned Headlight login credentials. New members: create an account with your personal email — an admin will upgrade your role.
        </div>

        {import.meta.env.DEV && import.meta.env.VITE_DEV_EMAIL && (
          <div style={{
            marginTop: 16,
            padding: '12px 14px',
            backgroundColor: '#fefce8',
            border: '1px solid #fde047',
            borderRadius: 6,
            fontSize: 13,
          }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: '#854d0e' }}>Dev Quick Login</div>
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                try {
                  setLoading(true)
                  setError('')
                  await signInWithEmail(import.meta.env.VITE_DEV_EMAIL, import.meta.env.VITE_DEV_PASSWORD)
                } catch (err) {
                  setError(authError(err))
                } finally {
                  setLoading(false)
                }
              }}
              style={{
                width: '100%',
                padding: '8px 12px',
                backgroundColor: '#854d0e',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {loading ? 'Signing in…' : `Sign in as ${import.meta.env.VITE_DEV_EMAIL}`}
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <a href="/" style={{ color: 'var(--accent-color)', fontSize: 14 }}>
            Back to Homepage
          </a>
          <button
            onClick={() => {
              localStorage.removeItem('mockAuthUser')
              localStorage.removeItem('school-newspaper-role')
              localStorage.removeItem('google_access_token')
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
