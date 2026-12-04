import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import './NotFoundPage.css'

function NotFoundPage() {
  useEffect(() => {
    document.title = '404 — Page Not Found · The Headlight'
  }, [])

  return (
    <main className="notfound-page">
      <div className="notfound-inner">
        <div className="notfound-edition">Extra! Extra!</div>
        <h1 className="notfound-headline">404</h1>
        <p className="notfound-deck">
          We searched every column inch and couldn't find this page.
          It may have been moved, removed, or never went to press.
        </p>
        <div className="notfound-rule" />
        <div className="notfound-actions">
          <Link to="/" className="notfound-btn notfound-btn--primary">
            Back to Front Page
          </Link>
          <Link to="/search" className="notfound-btn notfound-btn--secondary">
            Search Stories
          </Link>
        </div>
        <p className="notfound-tip">
          Looking for something specific?{' '}
          <Link to="/tips">Send us a tip</Link> or{' '}
          <Link to="/about">contact the newsroom</Link>.
        </p>
      </div>
    </main>
  )
}

export default NotFoundPage
