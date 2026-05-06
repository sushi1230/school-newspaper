import './MobileNav.css'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function MobileNav({ isOpen, onClose, role }) {
  const location = useLocation()
  const { user, signOut } = useAuth()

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
          <li><Link to="/">Home</Link></li>
          <li><Link to="/news">News</Link></li>
          <li><Link to="/patton-pages">Patton Pages</Link></li>
          <li><Link to="/features">Features</Link></li>
          <li><Link to="/arts-entertainment">Arts & Entertainment</Link></li>
          <li><Link to="/podcast">Podcast</Link></li>
          <li><Link to="/student-art">Student Art</Link></li>
          <li><Link to="/about">About The Headlight</Link></li>
          <li><Link to="/staff">Staff Page</Link></li>

          {(role === 'editor' || role === 'admin') && (
            <>
              <li className="mobile-nav-divider"></li>
              <li><Link to="/editor">Editor Dashboard</Link></li>
              <li><Link to="/writer">Writer Dashboard</Link></li>
              <li><Link to="/editor/write">Write</Link></li>
              <li><Link to="/editor/productivity">Productivity</Link></li>
            </>
          )}

          {role === 'admin' && (
            <li><Link to="/admin">Admin</Link></li>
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
            <li><Link to="/login">Sign In</Link></li>
          )}
        </ul>
      </nav>
    </>
  )
}

export default MobileNav
