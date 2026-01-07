import './Footer.css'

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
            <li><a href="/about">About Us</a></li>
            <li><a href="/staff">Our Staff</a></li>
            <li><a href="/podcast">Podcast</a></li>
            <li><a href="/news">News</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Connect</h3>
          <div className="social-links">
            <a href="https://twitter.com/theheadlight" target="_blank" rel="noopener noreferrer">
              Twitter
            </a>
            <a href="https://instagram.com/theheadlight" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href="https://facebook.com/theheadlight" target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            <a href="https://youtube.com/theheadlight" target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
          </div>
        </div>

        <div className="footer-section">
          <h3>Staff Login</h3>
          <ul>
            <li><a href="/login">Sign In</a></li>
            <li><a href="/writer">Writer Dashboard</a></li>
            <li><a href="/editor">Editor Dashboard</a></li>
            <li><a href="/admin">Admin Panel</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2024 The Headlight. All rights reserved.</p>
        <div style={{ display: 'flex', gap: 16 }}>
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
          <a href="/accessibility">Accessibility</a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
