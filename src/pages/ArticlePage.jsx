import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'

function ArticlePage() {
  const { id } = useParams()
  const numericId = Number(id)
  const article = useMemo(() => articles.find(a => a.id === numericId), [numericId])

  if (!article) {
    return (
      <main className="main-content">
        <p>Article not found.</p>
        <p><Link to="/">Back to Home</Link></p>
      </main>
    )
  }

  return (
    <main className="main-content">
      <p><Link to="/">← Back to Home</Link></p>
      <article style={{ background: '#fff', border: '1px solid var(--border-color)', padding: 20 }}>
        <div style={{ marginBottom: 16 }}>
          <img alt={article.title} src={article.image} style={{ width: '100%', height: 'auto', borderRadius: 8 }} />
        </div>
        <h1 style={{ marginBottom: 8 }}>{article.title}</h1>
        <div style={{ color: 'var(--secondary-color)', marginBottom: 16 }}>
          <span style={{ marginRight: 12 }}>{article.category}</span>
          <span>By {article.author} • {article.date}</span>
        </div>
        <p style={{ fontSize: '1.1em', lineHeight: 1.7 }}>{article.excerpt}</p>
      </article>
    </main>
  )
}

export default ArticlePage
