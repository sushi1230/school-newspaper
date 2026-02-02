import ArticleCard from './ArticleCard'
import './ArticleGrid.css'
import { useMemo, useState, useEffect } from 'react'

function ArticleGrid({ articles, columns = 3, showShuffle = false, autoShuffle = true, shuffleInterval = 15000 }) {
  const [shuffleSeed, setShuffleSeed] = useState(0)
  const [previousOrder, setPreviousOrder] = useState([])

  // Auto-shuffle timer
  useEffect(() => {
    if (autoShuffle && showShuffle) {
      const interval = setInterval(() => {
        setShuffleSeed(prev => prev + 1)
      }, shuffleInterval)
      return () => clearInterval(interval)
    }
  }, [autoShuffle, showShuffle, shuffleInterval])

  const shuffled = useMemo(() => {
    const arr = [...articles]
    if (!arr.length) return arr

    if (shuffleSeed === 0) {
      // First render - don't shuffle
      setPreviousOrder(arr.map(a => a.id))
      return arr
    }

    // Fisher-Yates shuffle with improved randomization
    // Use both time and seed for better entropy
    const seed = shuffleSeed * Date.now()
    let random = seed

    // Simple seeded random number generator (mulberry32)
    const seededRandom = () => {
      random = (random + 0x6D2B79F5) | 0
      let t = Math.imul(random ^ (random >>> 15), 1 | random)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }

    // Fisher-Yates shuffle
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(seededRandom() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }

    // Check if shuffle is too similar to previous order
    const currentOrder = arr.map(a => a.id)
    let samePositions = 0
    for (let i = 0; i < Math.min(3, arr.length); i++) {
      if (currentOrder[i] === previousOrder[i]) {
        samePositions++
      }
    }

    // If top 3 articles are too similar, shuffle again with different seed
    if (samePositions >= 2 && arr.length > 3) {
      random = seed * 31
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(seededRandom() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]]
      }
    }

    setPreviousOrder(arr.map(a => a.id))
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
