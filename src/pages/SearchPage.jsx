import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { searchArticles, trackSearch } from '../lib/services/searchService'
import ArticleCard from '../components/ArticleCard'

function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [category, setCategory] = useState('')

  const performSearch = useCallback(async (searchTerm) => {
    if (!searchTerm || searchTerm.trim().length < 2) {
      setResults([])
      setHasSearched(false)
      return
    }

    setLoading(true)
    setHasSearched(true)

    try {
      const filters = category ? { category } : {}
      const searchResults = await searchArticles(searchTerm, filters)
      setResults(searchResults)
      trackSearch(searchTerm)
    } catch (error) {
      console.error('Search failed:', error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [category])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query)
    }, 300)

    return () => clearTimeout(timer)
  }, [query, performSearch])

  return (
    <main className="main-content">
      <div className="content-wrapper" style={{ padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.5em', marginBottom: '10px', color: 'var(--primary-color)' }}>
          Search Articles
        </h1>
        <p style={{ color: 'var(--secondary-color)', marginBottom: '30px' }}>
          Find articles by title, content, category, or author
        </p>

        {/* Search Box */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for articles..."
              style={{
                flex: 1,
                minWidth: '300px',
                padding: '14px 16px',
                fontSize: '16px',
                border: '2px solid var(--border-color)',
                borderRadius: '8px',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--accent-color)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: '14px 16px',
                fontSize: '16px',
                border: '2px solid var(--border-color)',
                borderRadius: '8px',
                backgroundColor: 'white',
                cursor: 'pointer'
              }}
            >
              <option value="">All Categories</option>
              <option value="News">News</option>
              <option value="Sports">Sports</option>
              <option value="Opinion">Opinion</option>
              <option value="Features">Features</option>
              <option value="Arts & Entertainment">Arts & Entertainment</option>
              <option value="Patton Pages">Patton Pages</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="loading" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: '12px', color: 'var(--secondary-color)' }}>Searching...</p>
          </div>
        )}

        {/* Results */}
        {!loading && hasSearched && (
          <>
            <p style={{ marginBottom: '20px', fontSize: '18px', color: 'var(--secondary-color)' }}>
              {results.length} {results.length === 1 ? 'result' : 'results'} found
              {category && ` in ${category}`}
            </p>

            {results.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '24px'
              }}>
                {results.map(article => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                backgroundColor: 'var(--light-gray)',
                borderRadius: '12px'
              }}>
                <h3 style={{ marginBottom: '12px', color: 'var(--primary-color)' }}>
                  No results found
                </h3>
                <p style={{ color: 'var(--secondary-color)' }}>
                  Try different keywords or remove filters
                </p>
              </div>
            )}
          </>
        )}

        {/* Initial State */}
        {!loading && !hasSearched && (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'var(--light-gray)',
            borderRadius: '12px'
          }}>
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto 20px', opacity: 0.5 }}>
              <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h3 style={{ marginBottom: '12px', color: 'var(--primary-color)' }}>
              Start Searching
            </h3>
            <p style={{ color: 'var(--secondary-color)' }}>
              Enter keywords above to find articles
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

export default SearchPage


