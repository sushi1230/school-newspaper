import { useState, useEffect, useRef } from 'react'
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore'
import { db } from '../api/firebase'
import ArticleCard from './ArticleCard'
import { articles as mockArticles } from '../mocks'

function LiveArticleGrid({ columns = 3, maxArticles = 6, category }) {
  const [articles, setArticles] = useState([])
  const [live, setLive] = useState(false)

  useEffect(() => {
    if (document.getElementById('live-grid-keyframes')) return
    const style = document.createElement('style')
    style.id = 'live-grid-keyframes'
    style.textContent = '@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }'
    document.head.appendChild(style)
    return () => { const el = document.getElementById('live-grid-keyframes'); if (el) el.remove() }
  }, [])

  useEffect(() => {
    if (!db) {
      const filtered = category
        ? mockArticles.filter(a => a.category === category)
        : mockArticles
      setArticles(filtered.slice(0, maxArticles))
      return
    }

    const constraints = [
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc'),
      limit(maxArticles),
    ]
    if (category) constraints.unshift(where('category', '==', category))

    const q = query(collection(db, 'articles'), ...constraints)
    const unsub = onSnapshot(
      q,
      snap => { setArticles(snap.docs.map(d => ({ id: d.id, ...d.data() }))); setLive(true) },
      () => setLive(false)
    )
    return () => unsub()
  }, [category, maxArticles])

  return (
    <div>
      {live && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            backgroundColor: '#22c55e',
            boxShadow: '0 0 0 2px rgba(34,197,94,0.3)',
            display: 'inline-block',
            animation: 'pulse 2s infinite',
          }} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Live
          </span>
        </div>
      )}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 'var(--space-md)',
      }}>
        {articles.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  )
}

export default LiveArticleGrid
