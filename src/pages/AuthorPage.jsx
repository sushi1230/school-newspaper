import { useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useArticles } from '../hooks/useArticles'
import { useStaff } from '../hooks/useStaff'
import ArticleCard from '../components/ArticleCard'
import { articles as mockArticles, featuredArticle as mockFeatured } from '../mocks'

function AuthorPage() {
  const { name } = useParams()
  const decodedName = decodeURIComponent(name)
  const { articles: firestoreArticles, loading } = useArticles('published')
  const { staff } = useStaff()

  const staffMember = useMemo(() =>
    staff.find(m => m.name?.toLowerCase() === decodedName.toLowerCase()),
  [staff, decodedName])

  const authorArticles = useMemo(() => {
    const pool = firestoreArticles.length > 0 ? firestoreArticles : [mockFeatured, ...mockArticles]
    return pool.filter(a => {
      const names = [...(a.writers || []), ...(a.authors || []), ...(a.editors || [])]
      return names.some(n => n?.toLowerCase() === decodedName.toLowerCase())
    })
  }, [firestoreArticles, decodedName])

  useEffect(() => {
    document.title = `${decodedName} — The Headlight`
  }, [decodedName])

  const initials = decodedName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <main className="main-content">
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px' }}>
        <Link to="/" style={{ color: 'var(--forest-rich)', fontWeight: 600, fontSize: 14, display: 'inline-block', marginBottom: 32 }}>
          ← Back to Homepage
        </Link>

        {/* Author header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 40, flexWrap: 'wrap' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            backgroundColor: 'var(--forest-deep)', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 700, flexShrink: 0, overflow: 'hidden',
          }}>
            {staffMember?.profileImage
              ? <img src={staffMember.profileImage} alt={decodedName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : initials}
          </div>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 'var(--font-size-2xl)' }}>{decodedName}</h1>
            {staffMember?.roles?.[0] && (
              <p style={{ margin: '0 0 6px', color: 'var(--forest-medium)', fontWeight: 600, fontSize: 14 }}>
                {staffMember.roles[0]}
              </p>
            )}
            {staffMember?.bio && (
              <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 520, lineHeight: 1.6 }}>
                {staffMember.bio}
              </p>
            )}
          </div>
        </div>

        {/* Articles */}
        <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 20, paddingBottom: 12, borderBottom: '2px solid var(--forest-deep)', color: 'var(--forest-deep)' }}>
          Articles by {decodedName}
          <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 10 }}>
            ({authorArticles.length})
          </span>
        </h2>

        {loading && firestoreArticles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>Loading…</div>
        ) : authorArticles.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {authorArticles.map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <div style={{ padding: '40px 20px', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
            No published articles found for {decodedName}.
          </div>
        )}
      </div>
    </main>
  )
}

export default AuthorPage
