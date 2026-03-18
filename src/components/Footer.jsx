import './Footer.css'
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>The Headlight</h3>
          <p>The official student newspaper, committed to delivering news, sports, and stories that matter to our community.</p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/staff">Our Staff</Link></li>
            <li><Link to="/podcast">Podcast</Link></li>
            <li><Link to="/news">News</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Connect</h3>
          <div className="social-links">
            <a href="https://twitter.com/theheadlight" target="_blank" rel="noopener noreferrer">Twitter</a>
            <a href="https://instagram.com/theheadlight" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://facebook.com/theheadlight" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://youtube.com/theheadlight" target="_blank" rel="noopener noreferrer">YouTube</a>
          </div>
        </div>

        <div className="footer-section">
          <h3>Staff Login</h3>
          <ul>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/writer">Writer Dashboard</Link></li>
            <li><Link to="/editor">Editor Dashboard</Link></li>
            <li><Link to="/admin">Admin Panel</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2025 The Headlight. All rights reserved.</p>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/accessibility">Accessibility</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
