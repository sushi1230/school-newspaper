import { useState } from 'react'

/**
 * VideoEmbed - Embed videos from various sources (YouTube, Vimeo, Firebase Storage)
 * Supports both external embeds and direct video uploads
 */
export default function VideoEmbed({ url, title = 'Video', maxWidth = '100%' }) {
  const [error, setError] = useState(false)

  if (!url) return null

  // Check if it's a YouTube URL
  const getYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return (match && match[2].length === 11) ? match[2] : null
  }

  // Check if it's a Vimeo URL
  const getVimeoId = (url) => {
    const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i
    const match = url.match(regExp)
    return match ? match[1] : null
  }

  const youtubeId = getYouTubeId(url)
  const vimeoId = getVimeoId(url)

  // YouTube embed
  if (youtubeId) {
    return (
      <div style={{
        position: 'relative',
        paddingBottom: '56.25%', // 16:9 aspect ratio
        height: 0,
        overflow: 'hidden',
        maxWidth: maxWidth,
        margin: '0 auto'
      }}>
        <iframe
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 0
          }}
          src={`https://www.youtube.com/embed/${youtubeId}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  // Vimeo embed
  if (vimeoId) {
    return (
      <div style={{
        position: 'relative',
        paddingBottom: '56.25%',
        height: 0,
        overflow: 'hidden',
        maxWidth: maxWidth,
        margin: '0 auto'
      }}>
        <iframe
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 0
          }}
          src={`https://player.vimeo.com/video/${vimeoId}`}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  // Direct video file (from Firebase Storage or other sources)
  if (url.includes('.mp4') || url.includes('.webm') || url.includes('.ogg') || url.includes('firebasestorage')) {
    if (error) {
      return (
        <div style={{
          padding: '20px',
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          color: '#991b1b',
          textAlign: 'center'
        }}>
          Failed to load video
        </div>
      )
    }

    return (
      <div style={{ maxWidth: maxWidth, margin: '0 auto' }}>
        <video
          controls
          style={{
            width: '100%',
            borderRadius: '8px',
            backgroundColor: '#000'
          }}
          onError={() => setError(true)}
        >
          <source src={url} type="video/mp4" />
          <source src={url} type="video/webm" />
          Your browser does not support the video tag.
        </video>
      </div>
    )
  }

  // Unsupported URL
  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#fef3c7',
      border: '1px solid #fde68a',
      borderRadius: '8px',
      color: '#92400e',
      textAlign: 'center'
    }}>
      Unsupported video URL format
    </div>
  )
}
