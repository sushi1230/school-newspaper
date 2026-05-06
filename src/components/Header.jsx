import './Header.css'
import { useState, useMemo } from 'react'
import { useSettings } from '../context/SettingsContext'
import { articles, featuredArticle } from '../mocks'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MobileNav from './MobileNav'

function Header() {
  const { settings } = useSettings()
  const { role, user, signOut } = useAuth()
  const [q, setQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const allArticles = useMemo(() => [featuredArticle, ...articles], [])
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    return allArticles.filter(a =>
      a.title.toLowerCase().includes(term) ||
      (a.excerpt || '').toLowerCase().includes(term) ||
      (a.category || '').toLowerCase().includes(term)
    ).slice(0, 5)
  }, [q, allArticles])

  return (
    <header className="header">
      <div className="header-main">
        {settings.branding.logoUrl ? (
          <img src={settings.branding.logoUrl} alt="logo" style={{ maxHeight: 80 }} />
        ) : (
          <h1 className="newspaper-title">The Headlight</h1>
        )}
        <p className="newspaper-tagline">{settings.branding.tagline}</p>
      </div>
      <nav className="navigation">
        <button
          className="hamburger-button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menu"
          aria-expanded={mobileMenuOpen}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>

        <ul>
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
              <li><Link to="/editor">Editor Dashboard</Link></li>
              <li><Link to="/writer">Writer Dashboard</Link></li>
              <li><Link to="/editor/write">Write</Link></li>
              <li><Link to="/google-docs">📝 Google Docs</Link></li>
              <li><Link to="/editor/productivity">Productivity</Link></li>
            </>
          )}
          {role === 'admin' && (
            <li><Link to="/admin">Admin</Link></li>
          )}
        </ul>

        {/* Search toggle button */}
        <button
          className="search-toggle"
          onClick={() => { setSearchOpen(o => !o); setQ('') }}
          aria-label={searchOpen ? 'Close search' : 'Open search'}
          aria-expanded={searchOpen}
        >
          {searchOpen ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          )}
        </button>

        {/* Login/Logout button */}
        {user ? (
          <button
            className="auth-button"
            onClick={() => signOut()}
            aria-label="Sign out"
            style={{
              padding: '8px 16px',
              marginLeft: '12px',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            Sign Out
          </button>
        ) : (
          <Link
            to="/login"
            className="auth-button"
            aria-label="Sign in"
            style={{
              padding: '8px 16px',
              marginLeft: '12px',
              borderRadius: '6px',
              border: '1px solid var(--accent-color)',
              backgroundColor: 'var(--accent-color)',
              color: 'white',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              textDecoration: 'none',
              display: 'inline-block',
              transition: 'all 0.2s'
            }}
          >
            Sign In
          </Link>
        )}

        {/* Search panel */}
        {searchOpen && (
          <div className="search-panel" role="search">
            <div className="search-panel-inner">
              <label htmlFor="header-search" className="sr-only">Search articles</label>
              <input
                id="header-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles..."
                autoFocus
                aria-label="Search articles"
                aria-autocomplete="list"
                aria-controls="search-results"
                aria-expanded={!!(q && results.length > 0)}
              />
              {q && results.length > 0 && (
                <div id="search-results" role="listbox" aria-label="Search results" className="search-results">
                  {results.map(r => (
                    <Link
                      key={r.id}
                      to={`/article/${r.id}`}
                      role="option"
                      className="search-result-item"
                      aria-label={`Article: ${r.title}`}
                      onClick={() => setSearchOpen(false)}
                    >
                      {r.title}
                    </Link>
                  ))}
                  <Link
                    to="/search"
                    className="search-result-more"
                    onClick={() => setSearchOpen(false)}
                  >
                    View all results →
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <MobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        role={role}
      />
    </header>
  )
}

export default Header
