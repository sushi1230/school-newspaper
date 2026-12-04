import { RequireRole } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { useMemo, useEffect } from 'react'
import { useArticles } from '../hooks/useArticles'
import { formatDate } from '../utils/timestamp'

function EditorProductivity() {
  useEffect(() => { document.title = 'Productivity — The Headlight' }, [])
  const { articles } = useArticles()

  const stats = useMemo(() => {
    const published = articles.filter(a => (a.status || '').toLowerCase() === 'published').length
    const underReview = articles.filter(a => (a.status || '').toLowerCase() === 'submitted').length
    const drafts = articles.filter(a => (a.status || '').toLowerCase() === 'draft').length
    return [
      { label: 'Total Articles', value: articles.length, color: 'var(--primary-color)' },
      { label: 'Published', value: published, color: 'var(--success-color)' },
      { label: 'Under Review', value: underReview, color: 'var(--warning-color)' },
      { label: 'Drafts', value: drafts, color: 'var(--text-secondary)' }
    ]
  }, [articles])

  const totalWords = useMemo(() =>
    articles.reduce((sum, a) => sum + (a.wordCount || 0), 0)
  , [articles])

  const recentActivity = useMemo(() =>
    [...articles]
      .sort((a, b) => {
        const ta = (a.updatedAt?.seconds || a.publishedAt?.seconds || 0)
        const tb = (b.updatedAt?.seconds || b.publishedAt?.seconds || 0)
        return tb - ta
      })
      .slice(0, 5)
      .map(a => ({
        title: a.title,
        status: a.status || 'Draft',
        date: a.date || formatDate(a.updatedAt || a.publishedAt),
        author: (a.writers || a.authors || []).join(', ') || '—'
      }))
  , [articles])

  const getStatusColor = (status) => {
    switch (status) {
      case 'Published': return 'var(--success-color)'
      case 'Under Review': return 'var(--warning-color)'
      case 'In Progress': return '#3b82f6'
      case 'Draft': return 'var(--text-secondary)'
      default: return 'var(--text-secondary)'
    }
  }

  return (
    <RequireRole minRole="editor">
      <main className="main-content">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ marginBottom: 8 }}>Editor Productivity</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Track your team's output and submission pipeline.
          </p>
        </div>

        {/* Stats Overview */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
          {stats.map(stat => (
            <div key={stat.label} style={{
              textAlign: 'center',
              padding: 20,
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Weekly Word Count Bar */}
        <div style={{
          padding: 20,
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: 8,
          border: '1px solid var(--border-color)',
          marginBottom: 32
        }}>
          <h3 style={{ margin: 0, marginBottom: 12 }}>Weekly Word Count Goal</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ flex: 1, height: 16, backgroundColor: 'var(--border-color)', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, Math.round((totalWords / 5000) * 100))}%`, height: '100%', backgroundColor: 'var(--accent-color)', borderRadius: 8 }}></div>
            </div>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{totalWords.toLocaleString()} / 5,000 words</span>
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{
          border: '1px solid var(--border-color)',
          borderRadius: 8,
          overflow: 'hidden'
        }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
            <h3 style={{ margin: 0 }}>Recent Activity</h3>
          </div>
          <div style={{ display: 'grid' }}>
            {recentActivity.map((item, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 20px',
                borderBottom: i < recentActivity.length - 1 ? '1px solid var(--border-color)' : 'none'
              }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>By {item.author} • {item.date}</div>
                </div>
                <span style={{
                  backgroundColor: getStatusColor(item.status),
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 'bold'
                }}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Link to="/editor" className="secondary" style={{ fontSize: 14 }}>← Back to Editorial Dashboard</Link>
        </div>
      </main>
    </RequireRole>
  )
}

export default EditorProductivity


