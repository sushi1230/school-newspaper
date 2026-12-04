import './Footer.css'
import { Link } from 'react-router-dom'

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const EmailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="M2 7l10 7 10-7" />
  </svg>
)

const TipIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-content">

        {/* Brand */}
        <div className="footer-section footer-brand">
          <h3 className="footer-brand-name">The Headlight</h3>
          <p className="footer-brand-desc">
            The official student newspaper of Ida B. Wells High School in Portland, Oregon.
            Committed to accurate, independent journalism that gives every voice a place to be heard.
          </p>
          <div className="footer-social">
            <a
              href="https://www.instagram.com/ibwheadlight/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-link"
              aria-label="Follow us on Instagram"
            >
              <InstagramIcon />
              <span>@ibwheadlight</span>
            </a>
            <a
              href="mailto:theheadlight@ibw.pps.net"
              className="footer-social-link"
              aria-label="Email the Headlight"
            >
              <EmailIcon />
              <span>theheadlight@ibw.pps.net</span>
            </a>
            <Link to="/tips" className="footer-social-link">
              <TipIcon />
              <span>Submit a tip</span>
            </Link>
          </div>
        </div>

        {/* Sections */}
        <div className="footer-section">
          <h3>Sections</h3>
          <ul>
            <li><Link to="/news">News</Link></li>
            <li><Link to="/patton-pages">Patton Pages</Link></li>
            <li><Link to="/features">Features</Link></li>
            <li><Link to="/arts-entertainment">Arts &amp; Entertainment</Link></li>
            <li><Link to="/podcast">Podcast</Link></li>
            <li><Link to="/student-art">Student Art</Link></li>
          </ul>
        </div>

        {/* About */}
        <div className="footer-section">
          <h3>About</h3>
          <ul>
            <li><Link to="/about">About The Headlight</Link></li>
            <li><Link to="/staff">Our Staff</Link></li>
            <li><Link to="/search">Search</Link></li>
            <li><Link to="/saved">Saved Articles</Link></li>
          </ul>
        </div>

        {/* Staff */}
        <div className="footer-section">
          <h3>Staff Portal</h3>
          <ul>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/writer">Writer Dashboard</Link></li>
            <li><Link to="/editor">Editor Dashboard</Link></li>
            <li><Link to="/admin">Admin Panel</Link></li>
          </ul>
        </div>

      </div>

      <div className="footer-bottom">
        <p>&copy; {year} The Headlight · Ida B. Wells High School · Portland, OR</p>
        <div className="footer-legal">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/accessibility">Accessibility</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
