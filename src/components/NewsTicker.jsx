import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useArticles } from '../hooks/useArticles'

function NewsTicker() {
  const { articles } = useArticles('published')
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (document.getElementById('news-ticker-keyframes')) return
    const style = document.createElement('style')
    style.id = 'news-ticker-keyframes'
    style.textContent = '@keyframes ticker-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }'
    document.head.appendChild(style)
    return () => { const el = document.getElementById('news-ticker-keyframes'); if (el) el.remove() }
  }, [])

  const headlines = articles.slice(0, 10)
  if (headlines.length === 0) return null

  const items = [...headlines, ...headlines]

  return (
    <div style={{
      backgroundColor: 'var(--forest-deep, #1a3a1a)',
      color: 'white',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      height: 34,
      fontSize: 13,
    }}>
      <span style={{
        backgroundColor: 'var(--accent-color)',
        padding: '0 14px',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        fontWeight: 700,
        flexShrink: 0,
        fontSize: 11,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
      }}>
        LATEST
      </span>
      <div
        style={{ overflow: 'hidden', flex: 1 }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div style={{
          display: 'inline-block',
          whiteSpace: 'nowrap',
          animation: 'ticker-scroll 50s linear infinite',
          animationPlayState: paused ? 'paused' : 'running',
          paddingLeft: '100%',
        }}>
          {items.map((article, i) => (
            <span key={`${article.id}-${i}`}>
              <Link
                to={`/article/${article.id}`}
                style={{ color: 'rgba(255,255,255,0.88)', textDecoration: 'none', padding: '0 4px' }}
              >
                {article.title}
              </Link>
              <span style={{ color: 'var(--accent-color)', margin: '0 14px', opacity: 0.7 }}>◆</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default NewsTicker
