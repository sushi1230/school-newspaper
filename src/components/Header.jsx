import './Header.css'
import { useState, useEffect, useRef } from 'react'
import { useSettings } from '../context/SettingsContext'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MobileNav from './MobileNav'
import { searchArticles } from '../lib/services/searchService'

function Header() {
  const { settings } = useSettings()
  const { role, user, signOut } = useAuth()
  const [q, setQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [results, setResults] = useState([])
  const debounceRef = useRef(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!q.trim() || q.trim().length < 2) {
      setResults([])
      return
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const found = await searchArticles(q.trim())
        setResults(found.slice(0, 5))
      } catch {
        setResults([])
      }
    }, 250)
    return () => clearTimeout(debounceRef.current)
  }, [q])

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <header className="header">
      <div className="header-datebar">
        <span>{today}</span>
        <span>Ida B. Wells-Barnett High School · Portland, OR</span>
      </div>
      <div className="header-main">
        {settings.branding.logoUrl ? (
          <img src={settings.branding.logoUrl} alt="logo" style={{ maxHeight: 80 }} />
        ) : (
          <h1 className="newspaper-title">The Headlight</h1>
        )}
        <p className="newspaper-tagline">{settings.branding.tagline}</p>
      </div>
      <nav className="navigation" aria-label="Main navigation">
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
            <li><NavLink to="/writer">Writer Dashboard</NavLink></li>
          )}
          {(role === 'editor' || role === 'admin') && (
            <>
              <li><NavLink to="/editor">Editor Dashboard</NavLink></li>
              <li><NavLink to="/editor/write">Write</NavLink></li>
              <li><NavLink to="/google-docs">📝 Google Docs</NavLink></li>
              <li><NavLink to="/editor/productivity">Productivity</NavLink></li>
            </>
          )}
          {role === 'admin' && (
            <li><NavLink to="/admin">Admin</NavLink></li>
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
                    to={`/search?q=${encodeURIComponent(q.trim())}`}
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
