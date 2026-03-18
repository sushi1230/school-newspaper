import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

/**
 * NewsTicker - Scrolling news ticker like Cleveland Clarion
 * Displays breaking news and recent headlines
 */
export default function NewsTicker({ items = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (items.length === 0) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length)
    }, 5000) // Change every 5 seconds

    return () => clearInterval(interval)
  }, [items.length])

  if (items.length === 0) return null

  return (
    <div style={{
      backgroundColor: '#dc2626',
      color: 'white',
      padding: '8px 0',
      overflow: 'hidden',
      fontSize: '0.9em',
      fontWeight: '500'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          backgroundColor: 'white',
          color: '#dc2626',
          padding: '4px 12px',
          borderRadius: '4px',
          fontWeight: '700',
          fontSize: '0.85em',
          letterSpacing: '0.5px',
          flexShrink: 0
        }}>
          BREAKING
        </div>
        <div style={{
          flex: 1,
          overflow: 'hidden',
          position: 'relative',
          height: '24px'
        }}>
          {items.map((item, index) => (
            <div
              key={index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                opacity: index === currentIndex ? 1 : 0,
                transform: `translateY(${index === currentIndex ? 0 : 10}px)`,
                transition: 'opacity 0.5s ease, transform 0.5s ease',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {item.title}
            </div>
          ))}
        </div>
        <div style={{
          display: 'flex',
          gap: '4px',
          flexShrink: 0
        }}>
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: index === currentIndex ? 'white' : 'rgba(255,255,255,0.5)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                transition: 'background-color 0.3s'
              }}
              aria-label={`Go to news item ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * SubtleNewsTicker - Alternative subtle news ticker
 */
export function SubtleNewsTicker({ items = [] }) {
  if (items.length === 0) return null

  return (
    <div style={{
      backgroundColor: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      borderBottom: '1px solid var(--border-color)',
      padding: '10px 0',
      fontSize: '0.85em'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px'
      }}>
        <span style={{
          fontWeight: '700',
          color: 'var(--text-primary)',
          flexShrink: 0
        }}>
          Recent Updates:
        </span>
        <div style={{
          flex: 1,
          display: 'flex',
          gap: '24px',
          overflow: 'hidden'
        }}>
          {items.slice(0, 3).map((item, index) => (
            <Link
              key={index}
              to={`/article/${item.id}`}
              style={{
                color: 'var(--accent-color)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
