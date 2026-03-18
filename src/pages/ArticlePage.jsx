import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { articles, featuredArticle } from '../mocks'
import './ArticlePage.css'

const allArticles = [featuredArticle, ...articles]

function ArticlePage() {
  const { id } = useParams()
  const numericId = Number(id)
  const article = useMemo(() => allArticles.find(a => a.id === numericId), [numericId])
  const [copied, setCopied] = useState(false)

  const relatedArticles = useMemo(() => {
    if (!article) return []
    return allArticles
      .filter(a => a.id !== article.id && a.category === article.category)
      .slice(0, 3)
      .concat(
        allArticles.filter(a => a.id !== article.id && a.category !== article.category).slice(0, Math.max(0, 3 - allArticles.filter(a => a.id !== article.id && a.category === article.category).length))
      )
      .slice(0, 3)
  }, [article])

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const shareTwitter = () => {
    const url = encodeURIComponent(window.location.href)
    const text = encodeURIComponent(article.title)
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer')
  }

  const shareFacebook = () => {
    const url = encodeURIComponent(window.location.href)
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'noopener,noreferrer')
  }

  if (!article) {
    return (
      <main className="main-content">
        <div className="article-not-found">
          <h2>Article not found</h2>
          <p>The article you're looking for doesn't exist or may have been removed.</p>
          <Link to="/" className="back-link">← Back to Homepage</Link>
        </div>
      </main>
    )
  }

  const bodyParagraphs = article.body ? article.body.split('\n\n').filter(Boolean) : [article.excerpt]

  return (
    <main className="main-content">
      <article className="article-page">
        <Link to="/" className="article-back-link">← Back to Homepage</Link>

        <header className="article-header">
          <span className="article-category-tag">{article.category}</span>
          <h1 className="article-page-title">{article.title}</h1>
          <div className="article-meta-row">
            <div className="article-byline">
              {article.authors?.length > 0 && <span>By {article.authors.join(', ')}</span>}
              {article.editors?.length > 0 && <span className="meta-divider">•</span>}
              {article.editors?.length > 0 && <span>Edited by {article.editors.join(', ')}</span>}
            </div>
            <span className="article-date-display">{article.date}</span>
          </div>
        </header>

        {article.image && (
          <div className="article-hero-image">
            <img src={article.image} alt={article.title} />
          </div>
        )}

        <div className="article-body">
          {bodyParagraphs.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="article-share">
          <span className="share-label">Share this story</span>
          <div className="share-buttons">
            <button className="share-btn share-twitter" onClick={shareTwitter} aria-label="Share on Twitter">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </button>
            <button className="share-btn share-facebook" onClick={shareFacebook} aria-label="Share on Facebook">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </button>
            <button className="share-btn share-copy" onClick={handleCopyLink} aria-label="Copy link">
              {copied ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="5" r="1"/><circle cx="19" cy="19" r="1"/><circle cx="5" cy="19" r="1"/><line x1="12" y1="12" x2="19" y2="6"/><line x1="12" y1="12" x2="19" y2="18"/><line x1="12" y1="12" x2="5" y2="18"/></svg>
              )}
              <span>{copied ? 'Copied!' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <section className="related-articles">
            <h2>Related Stories</h2>
            <div className="related-grid">
              {relatedArticles.map(a => (
                <Link key={a.id} to={`/article/${a.id}`} className="related-card">
                  {a.image && <img src={a.image} alt={a.title} />}
                  <div className="related-card-content">
                    <span className="related-card-category">{a.category}</span>
                    <h3>{a.title}</h3>
                    <span className="related-card-date">{a.date}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  )
}

export default ArticlePage
