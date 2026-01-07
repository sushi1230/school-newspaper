import { useMemo, useState } from 'react'
import { articles } from '../data/mockArticles'
import { Link } from 'react-router-dom'

function SearchPage() {
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    return articles.filter(a =>
      a.title.toLowerCase().includes(term) ||
      (a.excerpt || '').toLowerCase().includes(term) ||
      (a.category || '').toLowerCase().includes(term)
    )
  }, [q])

  return (
    <main className="main-content">
      <h1>Search</h1>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles..." style={{ width: '100%', maxWidth: 480, padding: 10, border: '1px solid var(--border-color)', borderRadius: 6 }} />
      <ul style={{ marginTop: 16 }}>
        {results.map(r => (
          <li key={r.id}><Link to={`/article/${r.id}`}>{r.title}</Link></li>
        ))}
      </ul>
    </main>
  )
}

export default SearchPage


