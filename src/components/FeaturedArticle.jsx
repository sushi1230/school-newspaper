import './FeaturedArticle.css'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useSettings } from '../context/SettingsContext'
import { formatDate } from '../utils/timestamp'

function FeaturedArticle({ articles }) {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const safeIndex = currentIndex >= articles.length ? 0 : currentIndex
  const currentArticle = articles[safeIndex]
  const showVideo = Boolean(currentArticle?.videoClip)

  // Get rotation settings with defaults
  const autoRotate = settings?.featuredArticle?.autoRotate ?? true
  const rotationInterval = settings?.featuredArticle?.rotationInterval ?? 12000

  const goTo = (index) => {
    setCurrentIndex(index)
  }

  const handlePrev = (e) => {
    e.stopPropagation()
    goTo((currentIndex - 1 + articles.length) % articles.length)
  }

  const handleNext = (e) => {
    e.stopPropagation()
    goTo((currentIndex + 1) % articles.length)
  }

  const handleMouseEnter = () => {
    setIsPaused(true)
  }

  const handleMouseLeave = () => {
    setIsPaused(false)
  }

  // Auto-rotate based on settings (pause on hover)
  useEffect(() => {
    if (articles.length > 1 && autoRotate && !isPaused) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % articles.length)
      }, rotationInterval)
      return () => clearInterval(timer)
    }
  }, [articles.length, autoRotate, rotationInterval, isPaused])

  return (
    <section
      className="featured-article"
      role="region"
      aria-label="Featured article"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="featured-image">
        {showVideo ? (
          <video
            className="featured-video"
            src={currentArticle.videoClip}
            autoPlay
            muted
            playsInline
            loop
            preload="metadata"
            controls={false}
            aria-label={`${currentArticle.title} intro clip`}
          />
        ) : (
          <img key={safeIndex} src={currentArticle.image} alt={currentArticle.title} className="featured-image-current" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.style.opacity = '0' }} />
        )}
      </div>

      {articles.length > 1 && (
        <>
          <button className="nav-arrow nav-arrow-left" onClick={handlePrev} aria-label="Previous article">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button className="nav-arrow nav-arrow-right" onClick={handleNext} aria-label="Next article">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
          <div className="dot-indicators" role="tablist" aria-label="Featured articles">
            {articles.map((_, i) => (
              <button
                key={i}
                className={`dot ${i === safeIndex ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); goTo(i) }}
                aria-label={`Article ${i + 1}`}
                aria-selected={i === safeIndex}
                role="tab"
              >
                {autoRotate && !isPaused && i === safeIndex && (
                  <span
                    className="dot-progress"
                    style={{ animationDuration: `${rotationInterval}ms` }}
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}

      <div key={safeIndex} className="featured-content">
        <span className="category-tag">{currentArticle.category}</span>
        <h2 className="featured-title">{currentArticle.title}</h2>
        <p className="featured-excerpt">{currentArticle.excerpt}</p>
        <div className="article-meta">
          <span className="author">
            {(() => {
              const writers = currentArticle.writers || currentArticle.authors || []
              const editors = currentArticle.editors || []
              const parts = []
              if (writers.length) parts.push(`By ${writers.join(', ')}`)
              if (editors.length) parts.push(`Ed. ${editors.join(', ')}`)
              return parts.join(' • ')
            })()}
          </span>
          <span className="date">{currentArticle.date || formatDate(currentArticle.publishedAt)}</span>
        </div>
        <button className="read-more" onClick={() => navigate(`/article/${currentArticle.id}`)} aria-label={`Read full article: ${currentArticle.title}`}>
          Read Full Article
        </button>
      </div>
    </section>
  )
}

export default FeaturedArticle

FeaturedArticle.propTypes = {
  articles: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      title: PropTypes.string.isRequired,
      excerpt: PropTypes.string,
      image: PropTypes.string,
      videoClip: PropTypes.string,
      category: PropTypes.string,
      date: PropTypes.string,
      authors: PropTypes.arrayOf(PropTypes.string),
      writers: PropTypes.arrayOf(PropTypes.string),
      editors: PropTypes.arrayOf(PropTypes.string),
    })
  ).isRequired,
}
