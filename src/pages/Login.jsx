import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signIn, user, role } = useAuth()
  const navigate = useNavigate()

  // Redirect if already logged in
  if (user) {
    const redirectPath = role === 'admin' ? '/admin' : 
                       role === 'editor' ? '/editor' : 
                       role === 'writer' ? '/writer' : '/'
    navigate(redirectPath)
    return null
  }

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
    setLoading(true)
    setError('')
    
    // In real implementation, this would use Firebase email/password auth
    // For demo purposes, we'll simulate authentication
    setTimeout(() => {
      if (email === 'admin@theheadlight.edu' && password === 'admin123') {
        // Simulate admin login
        localStorage.setItem('school-newspaper-role', 'admin')
        window.location.reload()
      } else if (email === 'editor@theheadlight.edu' && password === 'editor123') {
        // Simulate editor login
        localStorage.setItem('school-newspaper-role', 'editor')
        window.location.reload()
      } else if (email === 'writer@theheadlight.edu' && password === 'writer123') {
        // Simulate writer login
        localStorage.setItem('school-newspaper-role', 'writer')
        window.location.reload()
      } else {
        setError('Invalid email or password')
      }
      setLoading(false)
    }, 1000)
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
          <span>🔍</span>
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
