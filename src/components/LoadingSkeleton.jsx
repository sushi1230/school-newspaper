import './LoadingSkeleton.css'
import PropTypes from 'prop-types'

/**
 * Base skeleton component for shimmer effect
 */
export function Skeleton({ width = '100%', height = '20px', borderRadius = '4px', style = {} }) {
  return (
    <div
      className="skeleton"
      style={{
        width,
        height,
        borderRadius,
        ...style
      }}
      aria-hidden="true"
    />
  )
}

/**
 * Loading skeleton for article cards
 */
export function ArticleCardSkeleton({ variant = 'medium' }) {
  const isLarge = variant === 'large'

  return (
    <div className={`article-card-skeleton ${variant}`} role="status" aria-label="Loading article">
      <Skeleton
        width="100%"
        height={isLarge ? '250px' : '180px'}
        borderRadius="8px"
        style={{ marginBottom: '12px' }}
      />
      <div style={{ padding: '0 16px 16px 16px' }}>
        <Skeleton width="40%" height="14px" style={{ marginBottom: '8px' }} />
        <Skeleton width="90%" height="20px" style={{ marginBottom: '8px' }} />
        <Skeleton width="100%" height="16px" style={{ marginBottom: '4px' }} />
        <Skeleton width="85%" height="16px" style={{ marginBottom: '12px' }} />
        <Skeleton width="50%" height="14px" />
      </div>
      <span className="sr-only">Loading article content...</span>
    </div>
  )
}

/**
 * Loading skeleton for article page
 */
export function ArticlePageSkeleton() {
  return (
    <div className="article-page-skeleton" role="status" aria-label="Loading article page">
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
        {/* Category badge */}
        <Skeleton width="100px" height="24px" borderRadius="12px" style={{ marginBottom: '16px' }} />

        {/* Title */}
        <Skeleton width="90%" height="36px" style={{ marginBottom: '8px' }} />
        <Skeleton width="70%" height="36px" style={{ marginBottom: '24px' }} />

        {/* Metadata */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          <Skeleton width="120px" height="16px" />
          <Skeleton width="100px" height="16px" />
          <Skeleton width="80px" height="16px" />
        </div>

        {/* Featured image */}
        <Skeleton width="100%" height="400px" borderRadius="8px" style={{ marginBottom: '32px' }} />

        {/* Content paragraphs */}
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ marginBottom: '16px' }}>
            <Skeleton width="100%" height="18px" style={{ marginBottom: '8px' }} />
            <Skeleton width="100%" height="18px" style={{ marginBottom: '8px' }} />
            <Skeleton width="100%" height="18px" style={{ marginBottom: '8px' }} />
            <Skeleton width="85%" height="18px" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading full article...</span>
    </div>
  )
}

/**
 * Loading skeleton for featured article
 */
export function FeaturedArticleSkeleton() {
  return (
    <div className="featured-article-skeleton" role="status" aria-label="Loading featured article">
      <Skeleton width="100%" height="500px" borderRadius="12px" />
      <div style={{ position: 'absolute', bottom: '24px', left: '24px', right: '24px' }}>
        <Skeleton width="120px" height="20px" style={{ marginBottom: '12px' }} />
        <Skeleton width="80%" height="32px" style={{ marginBottom: '8px' }} />
        <Skeleton width="60%" height="32px" style={{ marginBottom: '16px' }} />
        <Skeleton width="50%" height="18px" />
      </div>
      <span className="sr-only">Loading featured article...</span>
    </div>
  )
}

/**
 * Loading skeleton for article grid
 */
export function ArticleGridSkeleton({ count = 6, columns = 3 }) {
  return (
    <div
      className="article-grid-skeleton"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: '24px'
      }}
      role="status"
      aria-label={`Loading ${count} articles`}
    >
      {[...Array(count)].map((_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading articles grid...</span>
    </div>
  )
}

/**
 * Loading skeleton for search results
 */
export function SearchResultsSkeleton({ count = 5 }) {
  return (
    <div className="search-results-skeleton" role="status" aria-label="Loading search results">
      {[...Array(count)].map((_, i) => (
        <div key={i} style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--border-color)' }}>
          <Skeleton width="100px" height="14px" style={{ marginBottom: '8px' }} />
          <Skeleton width="70%" height="24px" style={{ marginBottom: '8px' }} />
          <Skeleton width="100%" height="16px" style={{ marginBottom: '4px' }} />
          <Skeleton width="90%" height="16px" style={{ marginBottom: '8px' }} />
          <Skeleton width="150px" height="14px" />
        </div>
      ))}
      <span className="sr-only">Loading search results...</span>
    </div>
  )
}

/**
 * Loading skeleton for staff member cards
 */
export function StaffCardSkeleton() {
  return (
    <div className="staff-card-skeleton" role="status" aria-label="Loading staff member">
      <Skeleton width="120px" height="120px" borderRadius="50%" style={{ margin: '0 auto 16px auto' }} />
      <Skeleton width="80%" height="20px" style={{ margin: '0 auto 8px auto' }} />
      <Skeleton width="60%" height="16px" style={{ margin: '0 auto 8px auto' }} />
      <Skeleton width="70%" height="14px" style={{ margin: '0 auto' }} />
      <span className="sr-only">Loading staff information...</span>
    </div>
  )
}

/**
 * Generic content loading skeleton
 */
export function ContentSkeleton({ lines = 5 }) {
  return (
    <div className="content-skeleton" role="status" aria-label="Loading content">
      {[...Array(lines)].map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? '75%' : '100%'}
          height="18px"
          style={{ marginBottom: '12px' }}
        />
      ))}
      <span className="sr-only">Loading content...</span>
    </div>
  )
}

export default Skeleton

// PropTypes
Skeleton.propTypes = {
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  borderRadius: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  style: PropTypes.object,
}

ArticleCardSkeleton.propTypes = {
  variant: PropTypes.oneOf(['small', 'medium', 'large']),
}

ArticleGridSkeleton.propTypes = {
  count: PropTypes.number,
  columns: PropTypes.number,
}

SearchResultsSkeleton.propTypes = {
  count: PropTypes.number,
}

ContentSkeleton.propTypes = {
  lines: PropTypes.number,
}
