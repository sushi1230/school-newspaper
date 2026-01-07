import './FeaturedArticle.css'

function FeaturedArticle({ article, onShuffle }) {
  const showVideo = Boolean(article?.videoClip)
  return (
    <section className="featured-article">
      <div className="featured-image">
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
          <img src={article.image} alt={article.title} />
        )}
        <span className="featured-badge">Featured</span>
        {onShuffle && (
          <button
            className="shuffle-button"
            onClick={onShuffle}
            aria-label="Shuffle featured article"
            title="Show different featured article"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L21 8M21 8L16 13M21 8H9C7.93913 8 6.92172 8.42143 6.17157 9.17157C5.42143 9.92172 5 10.9391 5 12C5 13.0609 5.42143 14.0783 6.17157 14.8284C6.92172 15.5786 7.93913 16 9 16H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 21L3 16M3 16L8 11M3 16H15C16.0609 16 17.0783 15.5786 17.8284 14.8284C18.5786 14.0783 19 13.0609 19 12C19 10.9391 18.5786 9.92172 17.8284 9.17157C17.0783 8.42143 16.0609 8 15 8H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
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
