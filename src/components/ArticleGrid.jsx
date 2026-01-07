import ArticleCard from './ArticleCard'
import './ArticleGrid.css'
import { useMemo, useState } from 'react'

function ArticleGrid({ articles, columns = 3, showShuffle = false }) {
  const [shuffleSeed, setShuffleSeed] = useState(0)

  const shuffled = useMemo(() => {
    const arr = [...articles]
    if (!arr.length) return arr
    const seed = shuffleSeed || 1
    // Deterministic shuffle (xorshift-like) so button reorders predictably per click
    let x = seed * 2654435761 % 4294967296
    for (let i = arr.length - 1; i > 0; i -= 1) {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5
      const j = Math.abs(x) % (i + 1)
      const tmp = arr[i]
      arr[i] = arr[j]
      arr[j] = tmp
    }
    return arr
  }, [articles, shuffleSeed])

  return (
    <section className="article-grid">
      {showShuffle && (
        <div className="section-header">
          <h2 className="section-title">Latest Stories</h2>
          <button className="shuffle-button" onClick={() => setShuffleSeed(prev => prev + 1)}>Shuffle</button>
        </div>
      )}
      <div className={`grid grid-cols-${columns}`}>
        {shuffled.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  )
}

export default ArticleGrid
