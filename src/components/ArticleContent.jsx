import DOMPurify from 'dompurify'
import PropTypes from 'prop-types'
import VideoEmbed from './VideoEmbed'
import { DocumentViewer } from './DocumentAttachment'

/**
 * ArticleContent - Render article content with embedded media support
 * Handles rich text with images, videos, and document attachments
 */
export default function ArticleContent({ content, videos = [], attachments = [] }) {
  // Sanitize HTML content to prevent XSS attacks
  const sanitizedContent = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img', 'blockquote', 'code', 'pre', 'span', 'div'],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id', 'style'],
    ALLOW_DATA_ATTR: false
  })

  return (
    <div style={{
      fontSize: '1.1em',
      lineHeight: '1.8',
      color: 'var(--text-primary)'
    }}>
      {/* Main Content */}
      <div
        dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        style={{
          marginBottom: '24px'
        }}
      />

      {/* Embedded Videos */}
      {videos && videos.length > 0 && (
        <div style={{ marginTop: '32px', marginBottom: '32px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.2em', fontWeight: '600' }}>
            Related Videos
          </h3>
          {videos.map((video, index) => (
            <div key={index} style={{ marginBottom: '24px' }}>
              <VideoEmbed url={video.url} title={video.title} />
              {video.title && (
                <div style={{
                  marginTop: '8px',
                  fontSize: '0.9em',
                  fontWeight: '500',
                  color: 'var(--text-primary)'
                }}>
                  {video.title}
                </div>
              )}
              {video.description && (
                <div style={{
                  marginTop: '4px',
                  fontSize: '0.85em',
                  color: 'var(--text-secondary)'
                }}>
                  {video.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Document Attachments */}
      {attachments && attachments.length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.2em', fontWeight: '600' }}>
            Attachments
          </h3>
          {attachments.map((attachment, index) => (
            <DocumentViewer key={index} attachment={attachment} />
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * ArticleMetadata - Display article metadata (author, date, category)
 */
export function ArticleMetadata({ article }) {
  return (
    <div style={{
      padding: '16px 0',
      borderTop: '1px solid var(--border-color)',
      borderBottom: '1px solid var(--border-color)',
      marginBottom: '24px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      alignItems: 'center',
      fontSize: '0.9em',
      color: 'var(--text-secondary)'
    }}>
      {/* Category */}
      {article.category && (
        <span style={{
          backgroundColor: 'var(--accent-color)',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '4px',
          fontSize: '0.85em',
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {article.category}
        </span>
      )}

      {/* Author(s) */}
      {article.author && (
        <span>
          <strong>By:</strong> {article.author}
        </span>
      )}
      {article.authors && article.authors.length > 0 && (
        <span>
          <strong>By:</strong> {article.authors.join(', ')}
        </span>
      )}

      {/* Date */}
      {article.date && (
        <span>
          {article.date}
        </span>
      )}

      {/* Additional Credits */}
      {article.writers && article.writers.length > 0 && (
        <span>
          <strong>Writers:</strong> {article.writers.join(', ')}
        </span>
      )}
      {article.editors && article.editors.length > 0 && (
        <span>
          <strong>Editors:</strong> {article.editors.join(', ')}
        </span>
      )}
    </div>
  )
}

/**
 * ArticleImage - Display article featured image with caption
 */
export function ArticleImage({ src, alt, caption, credit }) {
  if (!src) return null

  return (
    <figure style={{ margin: '0 0 24px 0' }}>
      <img
        src={src}
        alt={alt || 'Article image'}
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          display: 'block'
        }}
      />
      {(caption || credit) && (
        <figcaption style={{
          marginTop: '8px',
          fontSize: '0.85em',
          color: 'var(--text-secondary)',
          fontStyle: 'italic'
        }}>
          {caption}
          {caption && credit && ' '}
          {credit && <span style={{ fontWeight: '500' }}>Photo: {credit}</span>}
        </figcaption>
      )}
    </figure>
  )
}

ArticleContent.propTypes = {
  content: PropTypes.string.isRequired,
  videos: PropTypes.arrayOf(
    PropTypes.shape({
      url: PropTypes.string.isRequired,
      title: PropTypes.string,
      description: PropTypes.string,
    })
  ),
  attachments: PropTypes.arrayOf(
    PropTypes.shape({
      url: PropTypes.string.isRequired,
      name: PropTypes.string,
      type: PropTypes.string,
    })
  ),
}

ArticleMetadata.propTypes = {
  article: PropTypes.shape({
    category: PropTypes.string,
    author: PropTypes.string,
    authors: PropTypes.arrayOf(PropTypes.string),
    writers: PropTypes.arrayOf(PropTypes.string),
    editors: PropTypes.arrayOf(PropTypes.string),
    copyEditors: PropTypes.arrayOf(PropTypes.string),
    artists: PropTypes.arrayOf(PropTypes.string),
    date: PropTypes.string,
  }).isRequired,
}

ArticleImage.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  caption: PropTypes.string,
  credit: PropTypes.string,
}
