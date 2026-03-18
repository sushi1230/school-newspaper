import { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'

/**
 * OptimizedImage - A component for optimized image loading
 * Features: lazy loading, responsive images, blur placeholder
 */
function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  loading = 'lazy',
  placeholder = null,
  onLoad,
  onError,
  ...props
}) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  const imgRef = useRef(null)

  useEffect(() => {
    const img = imgRef.current
    if (!img) return

    // If image is already loaded (from cache)
    if (img.complete) {
      setLoaded(true)
    }
  }, [])

  const handleLoad = (e) => {
    setLoaded(true)
    if (onLoad) onLoad(e)
  }

  const handleError = (e) => {
    setError(true)
    if (onError) onError(e)
  }

  return (
    <div
      className={`optimized-image-container ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: width || '100%',
        height: height || 'auto',
      }}
    >
      {/* Placeholder (blur or skeleton) */}
      {!loaded && !error && placeholder && (
        <div
          className="image-placeholder"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: '#e0e0e0',
            backgroundImage: placeholder ? `url(${placeholder})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(10px)',
            transform: 'scale(1.1)',
          }}
        />
      )}

      {/* Actual image */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={handleLoad}
        onError={handleError}
        className={`optimized-image ${loaded ? 'loaded' : ''} ${error ? 'error' : ''}`}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
        }}
        {...props}
      />

      {/* Error state */}
      {error && (
        <div
          className="image-error"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f5f5f5',
            color: '#999',
          }}
        >
          <span>Image failed to load</span>
        </div>
      )}
    </div>
  )
}

OptimizedImage.propTypes = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  className: PropTypes.string,
  loading: PropTypes.oneOf(['lazy', 'eager']),
  placeholder: PropTypes.string,
  onLoad: PropTypes.func,
  onError: PropTypes.func,
}

export default OptimizedImage
