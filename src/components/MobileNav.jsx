import './MobileNav.css'
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function MobileNav({ isOpen, onClose, role }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [mobileQuery, setMobileQuery] = useState('')

  // Close menu when route changes
  useEffect(() => {
    onClose()
  }, [location, onClose])

  // Close menu on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="mobile-nav-overlay"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <nav
        className={`mobile-nav-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-label="Mobile navigation"
        aria-modal="true"
      >
        <div className="mobile-nav-header">
          <span className="mobile-nav-brand">The Headlight</span>
          <button
            className="mobile-nav-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search bar in mobile menu */}
        <div style={{ padding: 16, borderBottom: '1px solid var(--border-color)' }}>
          <label htmlFor="mobile-search" className="sr-only">
            Search articles
          </label>
          <input
            id="mobile-search"
            type="search"
            value={mobileQuery}
            onChange={(e) => setMobileQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && mobileQuery.trim()) {
                navigate(`/search?q=${encodeURIComponent(mobileQuery.trim())}`)
                setMobileQuery('')
                onClose()
              }
            }}
            placeholder="Search articles..."
            style={{
              width: '100%',
              padding: 12,
              borderRadius: 6,
              border: '1px solid var(--border-color)',
              fontSize: 16
            }}
            aria-label="Search articles in mobile menu"
          />
        </div>

        <ul className="mobile-nav-links">
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/news">News</NavLink></li>
          <li><NavLink to="/patton-pages">Patton Pages</NavLink></li>
          <li><NavLink to="/features">Features</NavLink></li>
          <li><NavLink to="/arts-entertainment">Arts & Entertainment</NavLink></li>
          <li><NavLink to="/podcast">Podcast</NavLink></li>
          <li><NavLink to="/student-art">Student Art</NavLink></li>
          <li><NavLink to="/about">About The Headlight</NavLink></li>
          <li><NavLink to="/staff">Staff Page</NavLink></li>
          <li><NavLink to="/saved">Saved</NavLink></li>

          {(role === 'writer' || role === 'editor' || role === 'admin') && (
            <>
              <li className="mobile-nav-divider"></li>
              <li><NavLink to="/writer">Writer Dashboard</NavLink></li>
              <li><NavLink to="/writer/google-docs">Google Docs</NavLink></li>
            </>
          )}
          {(role === 'editor' || role === 'admin') && (
            <>
              <li><NavLink to="/editor">Editor Dashboard</NavLink></li>
              <li><NavLink to="/editor/write">Write</NavLink></li>
              <li><NavLink to="/editor/productivity">Productivity</NavLink></li>
              <li><NavLink to="/editor/google-docs">Google Docs</NavLink></li>
            </>
          )}

          {role === 'admin' && (
            <li><NavLink to="/admin">Admin</NavLink></li>
          )}

          <li className="mobile-nav-divider"></li>
          {user ? (
            <li>
              <button
                onClick={() => signOut()}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '16px',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}
              >
                Sign Out
              </button>
            </li>
          ) : (
            <li><NavLink to="/login">Sign In</NavLink></li>
          )}
        </ul>
      </nav>
    </>
  )
}

export default MobileNav
