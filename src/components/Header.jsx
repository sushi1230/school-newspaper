import './Header.css'
import { useEffect, useState } from 'react'
import { useSettings } from '../context/SettingsContext'
import { useMemo } from 'react'
import { articles } from '../data/mockArticles'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MobileNav from './MobileNav'

function Header() {
  const { settings } = useSettings()
  const { role, setRole, user, signOut } = useAuth()
  const [now, setNow] = useState(new Date())
  const [q, setQ] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    return articles.filter(a =>
      a.title.toLowerCase().includes(term) ||
      (a.excerpt || '').toLowerCase().includes(term) ||
      (a.category || '').toLowerCase().includes(term)
    ).slice(0, 5)
  }, [q])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatted = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(now)

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Sign out failed:', error)
    }
  }

  return (
    <header className="header">
      <div className="header-top">
        <div className="date">{formatted}</div>
        <div className="theme-switcher" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          justifyContent: 'flex-end'
        }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                Welcome, {user.displayName || user.email}
              </span>
              <span style={{
                fontSize: 12,
                padding: '4px 8px',
                backgroundColor: 'var(--accent-color)',
                color: 'white',
                borderRadius: 4,
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}>
                {role.toUpperCase()}
              </span>
              <button
                onClick={handleSignOut}
                className="secondary"
                style={{ fontSize: 12, padding: '4px 8px', whiteSpace: 'nowrap' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/login" className="primary" style={{ fontSize: 14, padding: '6px 12px', whiteSpace: 'nowrap' }}>
                Sign In
              </Link>
              <label htmlFor="role-select" style={{ marginRight: 8, fontSize: 14, whiteSpace: 'nowrap' }}>Demo Role:</label>
              <select id="role-select" value={role} onChange={(e) => setRole(e.target.value)} style={{ marginRight: 12, fontSize: 14 }}>
                <option value="reader">Reader</option>
                <option value="writer">Writer</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}
          <button
            className="shuffle-button"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              const next = settings.theme === 'dark' ? 'light' : 'dark'
              const map = { dark: { primary: '#121212', secondary: '#777777', accent: '#ff4d67' }, light: { primary: '#1a1a1a', secondary: '#333333', accent: '#c41e3a' } }
              const colors = map[next]
              // update via custom event to SettingsPanel through context
              const evt = new CustomEvent('settings:update', { detail: { theme: next, colors } })
              window.dispatchEvent(evt)
            }}
          >
            {settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>
      
      {/* Latest Update Ticker */}
      <div style={{ 
        backgroundColor: 'var(--accent-color)', 
        color: 'white', 
        padding: '8px 0', 
        textAlign: 'center',
        fontSize: 14,
        fontWeight: 'bold',
        overflow: 'hidden',
        position: 'relative'
      }}>
        <div style={{ 
          display: 'inline-block',
          animation: 'ticker 20s linear infinite',
          whiteSpace: 'nowrap'
        }}>
          🔴 BREAKING: Student Government Elections Results Announced • New Podcast Episode: "Mental Health Awareness Week" • GNN Video: Behind the Scenes of Election Coverage • 
        </div>
        <style>{`
          @keyframes ticker {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
        `}</style>
      </div>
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
          <li><Link to="/about">About The Headlight</Link></li>
          <li><Link to="/staff">Staff Page</Link></li>
          {(role === 'editor' || role === 'admin') && (
            <>
              <li><Link to="/editor">Editor Dashboard</Link></li>
              <li><Link to="/writer">Writer Dashboard</Link></li>
              <li><Link to="/editor/write">Write</Link></li>
              <li><Link to="/editor/productivity">Productivity</Link></li>
            </>
          )}
          {role === 'admin' && (
            <li><Link to="/admin">Admin</Link></li>
          )}
        </ul>
        <div style={{ maxWidth: 360, margin: '8px auto 0', position: 'relative' }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 6, border: '1px solid var(--border-color)' }}
          />
          {q && results.length > 0 && (
            <div style={{ position: 'absolute', top: '110%', left: 0, right: 0, background: '#fff', border: '1px solid var(--border-color)', borderRadius: 6, boxShadow: '0 4px 14px rgba(0,0,0,0.12)', zIndex: 10 }}>
              {results.map(r => (
                <Link key={r.id} to={`/article/${r.id}`} style={{ display: 'block', padding: 10, color: 'inherit' }}>
                  {r.title}
                </Link>
              ))}
              <div style={{ borderTop: '1px solid var(--border-color)' }}>
                <Link to={`/search`} style={{ display: 'block', padding: 10, color: 'var(--accent-color)', fontWeight: 600 }}>Open full search…</Link>
              </div>
            </div>
          )}
        </div>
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
