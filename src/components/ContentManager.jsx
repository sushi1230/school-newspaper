import { useState, useMemo } from 'react'
import { useArticles } from '../hooks/useArticles'
import { Link } from 'react-router-dom'

function ContentManager() {
  const { articles, loading, updateArticle, removeArticle } = useArticles()
  const [filter, setFilter] = useState('all') // all, draft, published
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('publishedAt') // publishedAt, title, status

  // Filter and sort articles
  const filteredArticles = useMemo(() => {
    let filtered = articles

    // Apply status filter
    if (filter === 'draft') {
      filtered = filtered.filter(a => a.status !== 'Published')
    } else if (filter === 'published') {
      filtered = filtered.filter(a => a.status === 'Published')
    }

    // Apply search
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(a =>
        a.title?.toLowerCase().includes(term) ||
        a.category?.toLowerCase().includes(term) ||
        a.writers?.some(w => w.toLowerCase().includes(term))
      )
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '')
      }
      if (sortBy === 'status') {
        return (a.status || '').localeCompare(b.status || '')
      }
      // Default: publishedAt descending
      return (b.publishedAt?.toMillis?.() || 0) - (a.publishedAt?.toMillis?.() || 0)
    })

    return filtered
  }, [articles, filter, searchTerm, sortBy])

  const handlePublish = async (articleId) => {
    await updateArticle(articleId, { status: 'Published', publishedAt: new Date() })
  }

  const handleUnpublish = async (articleId) => {
    await updateArticle(articleId, { status: 'Draft' })
  }

  const handleDelete = async (articleId) => {
    if (confirm('Are you sure you want to delete this article? This cannot be undone.')) {
      await removeArticle(articleId)
    }
  }

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center' }}>Loading articles...</div>
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Header with stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div style={{
          padding: 20,
          border: '2px solid var(--border-color)',
          borderRadius: 8,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: 'var(--accent-color)' }}>
            {articles.length}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>Total Articles</div>
        </div>
        <div style={{
          padding: 20,
          border: '2px solid var(--success-color)',
          borderRadius: 8,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: 'var(--success-color)' }}>
            {articles.filter(a => a.status === 'Published').length}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>Published</div>
        </div>
        <div style={{
          padding: 20,
          border: '2px solid var(--warning-color)',
          borderRadius: 8,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: 'var(--warning-color)' }}>
            {articles.filter(a => a.status !== 'Published').length}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>Drafts</div>
        </div>
      </div>

      {/* Filters and search */}
      <div style={{
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        flexWrap: 'wrap',
        padding: 16,
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: 8
      }}>
        <input
          type="search"
          placeholder="Search articles..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, minWidth: 200, padding: '8px 12px' }}
        />

        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ padding: '8px 12px' }}>
          <option value="all">All Status</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
        </select>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: '8px 12px' }}>
          <option value="publishedAt">Sort by Date</option>
          <option value="title">Sort by Title</option>
          <option value="status">Sort by Status</option>
        </select>
      </div>

      {/* Articles table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ padding: 12, textAlign: 'left' }}>Title</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Category</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Writers</th>
              <th style={{ padding: 12, textAlign: 'center' }}>Status</th>
              <th style={{ padding: 12, textAlign: 'center' }}>Views</th>
              <th style={{ padding: 12, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredArticles.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  No articles found
                </td>
              </tr>
            ) : (
              filteredArticles.map((article) => (
                <tr
                  key={article.id}
                  style={{ borderBottom: '1px solid var(--border-color)' }}
                >
                  <td style={{ padding: 12 }}>
                    <Link
                      to={`/article/${article.id}`}
                      style={{
                        color: 'var(--accent-color)',
                        textDecoration: 'none',
                        fontWeight: 600
                      }}
                    >
                      {article.title || 'Untitled'}
                    </Link>
                  </td>
                  <td style={{ padding: 12 }}>
                    <span style={{
                      padding: '4px 8px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 4,
                      fontSize: '0.9em'
                    }}>
                      {article.category || 'General'}
                    </span>
                  </td>
                  <td style={{ padding: 12, fontSize: '0.9em', color: 'var(--text-secondary)' }}>
                    {article.writers?.join(', ') || 'N/A'}
                  </td>
                  <td style={{ padding: 12, textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      backgroundColor: article.status === 'Published'
                        ? 'var(--success-color)'
                        : 'var(--warning-color)',
                      color: 'white',
                      borderRadius: 4,
                      fontSize: '0.85em',
                      fontWeight: 'bold'
                    }}>
                      {article.status || 'Draft'}
                    </span>
                  </td>
                  <td style={{ padding: 12, textAlign: 'center' }}>
                    {article.views || 0}
                  </td>
                  <td style={{ padding: 12 }}>
                    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                      <Link
                        to={`/editor/write?id=${article.id}`}
                        className="secondary small"
                      >
                        Edit
                      </Link>
                      {article.status === 'Published' ? (
                        <button
                          onClick={() => handleUnpublish(article.id)}
                          className="secondary small"
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePublish(article.id)}
                          className="primary small"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="danger small"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ContentManager
