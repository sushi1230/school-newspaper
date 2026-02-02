import './FeaturedArticle.css'
import { useState, useEffect } from 'react'

function FeaturedArticle({ article, onShuffle, onNext, onPrevious, canGoBack = false, isTransitioning = false, rotationProgress = 0, showProgress = false, currentIndex = 1, totalArticles = 1, onPauseChange, isPaused = false, transitionType = 'fade' }) {
  const showVideo = Boolean(article?.videoClip)
  const [touchStart, setTouchStart] = useState(null)
  const [touchEnd, setTouchEnd] = useState(null)
  const [previousImage, setPreviousImage] = useState(article?.image)

  // Update previous image when article changes
  useEffect(() => {
    if (!isTransitioning && article?.image) {
      setPreviousImage(article.image)
    }
  }, [article?.image, isTransitioning])

  // Calculate stroke dashoffset for circular progress
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (rotationProgress / 100) * circumference

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50

  const onTouchStart = (e) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return

    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > minSwipeDistance
    const isRightSwipe = distance < -minSwipeDistance

    if (isLeftSwipe) {
      onNext && onNext()
    } else if (isRightSwipe && canGoBack) {
      onPrevious && onPrevious()
    }
  }

  return (
    <section
      className={`featured-article ${isTransitioning ? 'transitioning' : ''} ${isPaused ? 'paused' : ''} transition-${transitionType}`}
      onMouseEnter={() => onPauseChange && onPauseChange(true)}
      onMouseLeave={() => onPauseChange && onPauseChange(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-label="Featured article carousel"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="featured-image">
        {!showVideo && previousImage && previousImage !== article.image && (
          <img
            src={previousImage}
            alt="Previous article"
            className="featured-image-previous"
          />
        )}
        {showVideo ? (
          <video
            className="featured-video"
            src={article.videoClip}
            autoPlay
            muted
            playsInline
            loop
            preload="metadata"
            controls={false}
            aria-label={`${article.title} intro clip`}
          />
        ) : (
          <img src={article.image} alt={article.title} className="featured-image-current" />
        )}
        <span className="featured-badge">Featured</span>
        {onShuffle && (
          <button
            className="shuffle-button"
            onClick={onShuffle}
            aria-label="Shuffle featured article"
            title="Show different featured article"
          >
            {showProgress && (
              <svg className="progress-ring" width="56" height="56" viewBox="0 0 56 56">
                <circle
                  className="progress-ring-circle"
                  stroke="var(--accent-color)"
                  strokeWidth="3"
                  fill="transparent"
                  r={radius}
                  cx="28"
                  cy="28"
                  style={{
                    strokeDasharray: `${circumference} ${circumference}`,
                    strokeDashoffset: strokeDashoffset,
                  }}
                />
              </svg>
            )}
            <svg className="shuffle-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L21 8M21 8L16 13M21 8H9C7.93913 8 6.92172 8.42143 6.17157 9.17157C5.42143 9.92172 5 10.9391 5 12C5 13.0609 5.42143 14.0783 6.17157 14.8284C6.92172 15.5786 7.93913 16 9 16H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 21L3 16M3 16L8 11M3 16H15C16.0609 16 17.0783 15.5786 17.8284 14.8284C18.5786 14.0783 19 13.0609 19 12C19 10.9391 18.5786 9.92172 17.8284 9.17157C17.0783 8.42143 16.0609 8 15 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        {totalArticles > 1 && (
          <div className="article-counter" role="status" aria-label={`Article ${currentIndex} of ${totalArticles}`}>
            <span className="counter-text" aria-hidden="true">{currentIndex} / {totalArticles}</span>
          </div>
        )}
        {onPrevious && (
          <button
            className={`nav-arrow nav-arrow-left ${!canGoBack ? 'disabled' : ''}`}
            onClick={onPrevious}
            disabled={!canGoBack}
            aria-label="Previous article"
            title="Previous article (← or P)"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        {onNext && (
          <button
            className="nav-arrow nav-arrow-right"
            onClick={onNext}
            aria-label="Next article"
            title="Next article (→ or N)"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
      </div>
      <div className="featured-content">
        <span className="category-tag">{article.category}</span>
        <h2 className="featured-title">{article.title}</h2>
        <p className="featured-excerpt">{article.excerpt}</p>
        <div className="article-meta">
          <span className="author">
            {(() => {
              const writers = article.writers || article.authors || []
              const editors = article.editors || []
              const copyEditors = article.copyEditors || []
              const artists = article.artists || []
              const parts = []
              if (writers.length) parts.push(`By ${writers.join(', ')}`)
              if (editors.length) parts.push(`Ed. ${editors.join(', ')}`)
              if (copyEditors.length) parts.push(`Copy ${copyEditors.join(', ')}`)
              if (artists.length) parts.push(`Art ${artists.join(', ')}`)
              return parts.join(' • ')
            })()}
          </span>
          <span className="date">{article.date}</span>
        </div>
        <button className="read-more">Read Full Article</button>
      </div>
    </section>
  )
}

export default FeaturedArticle
