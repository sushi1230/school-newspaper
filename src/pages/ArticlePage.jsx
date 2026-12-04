import { useMemo, useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { articles as mockArticles, featuredArticle as mockFeatured } from '../mocks'
import { useArticles } from '../hooks/useArticles'
import { useBookmarks } from '../hooks/useBookmarks'
import ArticleInteractions from '../components/ArticleInteractions'
import Comments from '../components/Comments'
import { formatDate } from '../utils/timestamp'
import './ArticlePage.css'

const mockAll = [mockFeatured, ...mockArticles]

function ArticlePage() {
  const { id } = useParams()
  const { articles: firestoreArticles, loading, incrementViews } = useArticles('published')
  const { isBookmarked, toggleBookmark } = useBookmarks()
  const [copied, setCopied] = useState(false)
  const viewTracked = useRef(false)

  // Try Firestore first (string ID), fall back to mock (numeric ID)
  const article = useMemo(() => {
    const fromFirestore = firestoreArticles.find(a => a.id === id)
    if (fromFirestore) return fromFirestore
    return mockAll.find(a => a.id === Number(id))
  }, [id, firestoreArticles])

  const isFirestoreArticle = firestoreArticles.some(a => a.id === id)

  // Track view once per page load
  useEffect(() => {
    if (isFirestoreArticle && !viewTracked.current) {
      viewTracked.current = true
      incrementViews(id).catch(() => {})
    }
  }, [isFirestoreArticle, id, incrementViews])

  const relatedArticles = useMemo(() => {
    if (!article) return []
    const pool = firestoreArticles.length > 0 ? firestoreArticles : mockAll
    return pool
      .filter(a => String(a.id) !== id && a.id !== Number(id) && a.category === article.category)
      .slice(0, 3)
  }, [article, firestoreArticles, id])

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

  // SEO meta tags — must stay above any conditional returns (Rules of Hooks)
  useEffect(() => {
    if (!article) return
    document.title = `${article.title} — The Headlight`

    const setMeta = (property, content, attr = 'property') => {
      if (!content) return
      let el = document.querySelector(`meta[${attr}="${property}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, property)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    const desc = article.excerpt || `Read ${article.title} on The Headlight.`
    const img = article.image || ''
    const url = window.location.href

    setMeta('og:title', article.title)
    setMeta('og:description', desc)
    setMeta('og:image', img)
    setMeta('og:url', url)
    setMeta('og:type', 'article')
    setMeta('twitter:card', 'summary_large_image', 'name')
    setMeta('twitter:title', article.title, 'name')
    setMeta('twitter:description', desc, 'name')
    setMeta('twitter:image', img, 'name')
    setMeta('description', desc, 'name')

    return () => {
      document.title = 'The Headlight'
    }
  }, [article])

  if (loading && firestoreArticles.length === 0) {
    return (
      <main className="main-content">
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div className="loading" style={{ margin: '0 auto' }}></div>
        </div>
      </main>
    )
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

  const isHtmlBody = article.body && /<[a-z][\s\S]*>/i.test(article.body)
  const sanitizedHtml = isHtmlBody ? DOMPurify.sanitize(article.body) : null
  const bodyParagraphs = !isHtmlBody ? (article.body ? article.body.split('\n\n').filter(Boolean) : [article.excerpt]) : []
  const authors = article.authors || article.writers || []

  return (
    <main className="main-content">
      <article className="article-page">
        <Link to="/" className="article-back-link">← Back to Homepage</Link>

        <header className="article-header">
          <span className="article-category-tag">{article.category}</span>
          <h1 className="article-page-title">{article.title}</h1>
          <div className="article-meta-row">
            <div className="article-byline">
              {authors.length > 0 && (
                <span>By {authors.map((author, i) => (
                  <span key={author}>
                    <Link to={`/author/${encodeURIComponent(author)}`} className="author-link">{author}</Link>
                    {i < authors.length - 1 ? ', ' : ''}
                  </span>
                ))}</span>
              )}
              {article.editors?.length > 0 && <span className="meta-divider">•</span>}
              {article.editors?.length > 0 && <span>Edited by {article.editors.join(', ')}</span>}
            </div>
            <span className="article-date-display">
              {article.date || formatDate(article.publishedAt, { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </header>

        {article.image && (
          <div className="article-hero-image">
            <img src={article.image} alt={article.title} />
          </div>
        )}

        <div className="article-body">
          {isHtmlBody
            ? <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
            : bodyParagraphs.map((para, i) => <p key={i}>{para}</p>)
          }
        </div>

        <div className="article-share">
          <span className="share-label">Share this story</span>
          <div className="share-buttons">
            <button
              className={`share-btn share-bookmark ${isBookmarked(id) ? 'bookmarked' : ''}`}
              onClick={() => toggleBookmark(article)}
              aria-label={isBookmarked(id) ? 'Remove bookmark' : 'Save for later'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={isBookmarked(id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
              </svg>
              <span>{isBookmarked(id) ? 'Saved' : 'Save'}</span>
            </button>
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

        {isFirestoreArticle && <ArticleInteractions articleId={id} />}

        <Comments articleId={id} />

        {relatedArticles.length > 0 && (
          <section className="related-articles">
            <h2>Related Stories</h2>
            <div className="related-grid">
              {relatedArticles.map(a => (
                <Link key={a.id} to={`/article/${a.id}`} className="related-card">
                  {a.image && <img src={a.image} alt={a.title} loading="lazy" />}
                  <div className="related-card-content">
                    <span className="related-card-category">{a.category}</span>
                    <h3>{a.title}</h3>
                    <span className="related-card-date">{a.date || formatDate(a.publishedAt)}</span>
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
