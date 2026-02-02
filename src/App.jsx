import './App.css'
import Header from './components/Header'
import FeaturedArticle from './components/FeaturedArticle'
import ArticleGrid from './components/ArticleGrid'
import ArticleCard from './components/ArticleCard'
import Footer from './components/Footer'
import Poll from './components/Poll'
import DonationBox from './components/DonationBox'
import TipLine from './components/TipLine'
import Sticker from './components/Sticker'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ArticlePage from './pages/ArticlePage'
import EditorialDashboard from './pages/EditorialDashboard'
import { featuredArticle as featuredArticleMock, articles as articlesMock } from './data/mockArticles'
import { SettingsProvider } from './context/SettingsContext'
import { AuthProvider } from './context/AuthContext'
import { useSettings } from './context/SettingsContext'
import { useEffect, useState } from 'react'
import PopularStories from './components/PopularStories'
import About from './pages/About'
import Category from './pages/Category'
import SearchPage from './pages/SearchPage'
import EditorWrite from './pages/EditorWrite'
import EditorProductivity from './pages/EditorProductivity'
import AdminPanel from './pages/AdminPanel'
import WritersDashboard from './pages/WritersDashboard'
import PattonPages from './pages/PattonPages'
import Features from './pages/Features'
import Podcast from './pages/Podcast'
import Staff from './pages/Staff'
import News from './pages/News'
import ArtsEntertainment from './pages/ArtsEntertainment'
import Login from './pages/Login'
import MediaManager from './pages/MediaManager'

function HomePage({ featuredArticle: initialFeaturedArticle, articles }) {
  const { settings } = useSettings()
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const [shuffleQueue, setShuffleQueue] = useState([])
  const [recentlyShown, setRecentlyShown] = useState([0])
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [rotationProgress, setRotationProgress] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [viewHistory, setViewHistory] = useState([0])
  const [transitionType, setTransitionType] = useState('fade')
  const [shuffleStats, setShuffleStats] = useState({
    totalShuffles: 0,
    manualShuffles: 0,
    autoShuffles: 0,
    articleViews: {},
    startTime: Date.now(),
    lastInteractionTime: Date.now(),
    transitionTimes: []
  })
  const [adaptiveInterval, setAdaptiveInterval] = useState(12000)
  const [transitionStartTime, setTransitionStartTime] = useState(null)

  // Pool of articles that can be featured (first 10 articles)
  const featuredPool = [initialFeaturedArticle, ...articles.slice(0, 9)]

  useEffect(() => {
    document.title = 'The Headlight — Home'
    const meta = document.querySelector('meta[name="description"]') || (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m })()
    meta.setAttribute('content', 'Latest stories and updates from The Headlight student newspaper.')
  }, [])

  // Intelligent article recommendation based on view patterns
  const getArticleScore = (index) => {
    const article = featuredPool[index]
    const views = shuffleStats.articleViews[index] || 0
    const avgViews = Object.values(shuffleStats.articleViews).reduce((a, b) => a + b, 0) /
                     Math.max(Object.keys(shuffleStats.articleViews).length, 1)

    // Lower score for heavily viewed articles (give others a chance)
    const viewScore = Math.max(0, 1 - (views / Math.max(avgViews * 2, 1)))

    // Boost score for articles with similar categories to highly viewed ones
    const categoryBoost = 1.0 // Could be enhanced with actual category matching

    return viewScore * categoryBoost * (0.5 + Math.random() * 0.5) // Add randomness
  }

  // Fisher-Yates shuffle with intelligent weighting
  const createShuffleQueue = (currentIndex) => {
    const indices = featuredPool.map((_, idx) => idx).filter(idx => idx !== currentIndex)

    // Score and sort articles by relevance
    const scoredIndices = indices.map(idx => ({
      index: idx,
      score: getArticleScore(idx)
    }))

    // Sort by score (higher is better) with some randomness
    scoredIndices.sort((a, b) => b.score - a.score)

    // Take top 60% as candidates, shuffle them
    const topCount = Math.ceil(scoredIndices.length * 0.6)
    const topIndices = scoredIndices.slice(0, topCount).map(s => s.index)

    // Shuffle the top candidates
    for (let i = topIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [topIndices[i], topIndices[j]] = [topIndices[j], topIndices[i]]
    }

    return topIndices
  }

  // Smart rotation that avoids recent articles
  const getNextArticle = () => {
    // If queue is empty, create a new shuffled queue
    if (shuffleQueue.length === 0) {
      const newQueue = createShuffleQueue(featuredIndex)
      setShuffleQueue(newQueue.slice(1))
      return newQueue[0]
    }

    // Get next from queue
    const nextIndex = shuffleQueue[0]
    setShuffleQueue(prev => prev.slice(1))
    return nextIndex
  }

  // Progress indicator for auto-rotation with adaptive interval
  useEffect(() => {
    if (settings.featuredArticle?.autoRotate && !isPaused) {
      const updateFrequency = 50 // Update every 50ms for smooth animation
      let elapsed = 0

      const progressInterval = setInterval(() => {
        elapsed += updateFrequency
        setRotationProgress((elapsed / adaptiveInterval) * 100)
      }, updateFrequency)

      return () => clearInterval(progressInterval)
    }
  }, [settings.featuredArticle?.autoRotate, adaptiveInterval, featuredIndex, isPaused])

  // Auto-rotation timer with adaptive interval
  useEffect(() => {
    if (settings.featuredArticle?.autoRotate && !isPaused) {
      const interval = setInterval(() => {
        const animations = ['fade', 'slide']
        setTransitionType(animations[Math.floor(Math.random() * animations.length)])
        setIsTransitioning(true)
        setRotationProgress(0)
        setTimeout(() => {
          const nextIndex = getNextArticle()
          setFeaturedIndex(nextIndex)
          setRecentlyShown(prev => {
            const updated = [nextIndex, ...prev].slice(0, Math.min(5, featuredPool.length))
            return updated
          })
          trackArticleView(nextIndex, false)
          setTimeout(() => setIsTransitioning(false), 50)
        }, 300) // Fade out duration
      }, adaptiveInterval)

      return () => clearInterval(interval)
    }
  }, [settings.featuredArticle?.autoRotate, adaptiveInterval, featuredPool.length, shuffleQueue, featuredIndex, isPaused])

  // Track article view and update interaction time
  const trackArticleView = (index, isManual = false) => {
    const now = Date.now()
    setShuffleStats(prev => ({
      ...prev,
      totalShuffles: prev.totalShuffles + 1,
      manualShuffles: isManual ? prev.manualShuffles + 1 : prev.manualShuffles,
      autoShuffles: !isManual ? prev.autoShuffles + 1 : prev.autoShuffles,
      articleViews: {
        ...prev.articleViews,
        [index]: (prev.articleViews[index] || 0) + 1
      },
      lastInteractionTime: isManual ? now : prev.lastInteractionTime
    }))
  }

  // Adaptive interval adjustment based on user engagement
  useEffect(() => {
    const timeSinceLastInteraction = Date.now() - shuffleStats.lastInteractionTime
    const baseInterval = settings.featuredArticle?.rotationInterval || 12000

    // If user is actively engaging, slow down auto-rotation
    if (timeSinceLastInteraction < 30000) {
      // Active user - slower rotation (1.5x base)
      setAdaptiveInterval(baseInterval * 1.5)
    } else if (timeSinceLastInteraction < 60000) {
      // Moderately active - normal speed
      setAdaptiveInterval(baseInterval)
    } else {
      // Inactive user - slightly faster rotation (0.8x base)
      setAdaptiveInterval(baseInterval * 0.8)
    }
  }, [shuffleStats.lastInteractionTime, settings.featuredArticle?.rotationInterval])

  // Navigate to next article
  const goToNext = () => {
    const animations = ['fade', 'slide', 'zoom']
    setTransitionType(animations[Math.floor(Math.random() * animations.length)])
    setTransitionStartTime(performance.now())
    setIsTransitioning(true)
    setRotationProgress(0)
    setTimeout(() => {
      const nextIndex = getNextArticle()
      setFeaturedIndex(nextIndex)
      setRecentlyShown(prev => [nextIndex, ...prev].slice(0, Math.min(5, featuredPool.length)))
      setViewHistory(prev => [...prev, nextIndex])
      trackArticleView(nextIndex, true)
      setTimeout(() => {
        setIsTransitioning(false)
        if (transitionStartTime) {
          const duration = performance.now() - transitionStartTime
          trackTransitionPerformance(duration)
        }
      }, 50)
    }, 300)
  }

  // Track transition performance
  const trackTransitionPerformance = (duration) => {
    setShuffleStats(prev => {
      const times = [...prev.transitionTimes, duration].slice(-20) // Keep last 20
      return { ...prev, transitionTimes: times }
    })
  }

  // Navigate to previous article
  const goToPrevious = () => {
    if (viewHistory.length <= 1) return // Can't go back if no history

    setTransitionType('slide-reverse')
    setIsTransitioning(true)
    setRotationProgress(0)
    setTimeout(() => {
      const newHistory = [...viewHistory]
      newHistory.pop() // Remove current
      const prevIndex = newHistory[newHistory.length - 1]
      setFeaturedIndex(prevIndex)
      setViewHistory(newHistory)
      setTimeout(() => setIsTransitioning(false), 50)
    }, 300)
  }

  // Manual shuffle with smart selection (avoids recently shown)
  const shuffleFeatured = () => {
    setTransitionType('zoom')
    setIsTransitioning(true)
    setRotationProgress(0) // Reset progress on manual shuffle
    setTimeout(() => {
      const maxRecent = Math.min(3, Math.floor(featuredPool.length / 2))
      const recentSet = new Set(recentlyShown.slice(0, maxRecent))

      const availableIndices = featuredPool
        .map((_, idx) => idx)
        .filter(idx => !recentSet.has(idx))

      if (availableIndices.length > 0) {
        const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)]
        setFeaturedIndex(randomIndex)
        setRecentlyShown(prev => [randomIndex, ...prev].slice(0, Math.min(5, featuredPool.length)))
        setViewHistory(prev => [...prev, randomIndex])
        trackArticleView(randomIndex, true)
        // Reset queue when manually shuffled
        setShuffleQueue([])
      } else {
        // Fallback: if all articles are recent, just pick any different one
        const fallbackIndices = featuredPool.map((_, idx) => idx).filter(idx => idx !== featuredIndex)
        if (fallbackIndices.length > 0) {
          const randomIndex = fallbackIndices[Math.floor(Math.random() * fallbackIndices.length)]
          setFeaturedIndex(randomIndex)
          setRecentlyShown([randomIndex])
          setViewHistory(prev => [...prev, randomIndex])
          trackArticleView(randomIndex, true)
          setShuffleQueue([])
        }
      }
      setTimeout(() => setIsTransitioning(false), 50)
    }, 300)
  }

  const currentFeatured = featuredPool[featuredIndex]

  // Preload next article image for smoother transition
  useEffect(() => {
    const nextIndex = shuffleQueue.length > 0 ? shuffleQueue[0] : (featuredIndex + 1) % featuredPool.length
    const nextArticle = featuredPool[nextIndex]

    if (nextArticle?.image) {
      const img = new Image()
      img.src = nextArticle.image
    }
  }, [featuredIndex, shuffleQueue, featuredPool])

  // Log shuffle statistics (development only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && shuffleStats.totalShuffles > 0) {
      const sessionDuration = (Date.now() - shuffleStats.startTime) / 1000 / 60 // minutes
      const avgTransitionTime = shuffleStats.transitionTimes.length > 0
        ? shuffleStats.transitionTimes.reduce((a, b) => a + b, 0) / shuffleStats.transitionTimes.length
        : 0

      console.log('📊 Shuffle Statistics:', {
        totalShuffles: shuffleStats.totalShuffles,
        manualShuffles: shuffleStats.manualShuffles,
        autoShuffles: shuffleStats.autoShuffles,
        sessionDuration: `${sessionDuration.toFixed(1)} min`,
        avgShufflesPerMin: sessionDuration > 0 ? (shuffleStats.totalShuffles / sessionDuration).toFixed(2) : 0,
        mostViewedArticle: Object.entries(shuffleStats.articleViews).sort((a, b) => b[1] - a[1])[0]?.[0] || 'none',
        avgTransitionTime: `${avgTransitionTime.toFixed(1)}ms`,
        adaptiveInterval: `${(adaptiveInterval / 1000).toFixed(1)}s`
      })
    }
  }, [shuffleStats, adaptiveInterval])

  // Keyboard shortcuts for shuffle control
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return

      // Space or 'S' key to shuffle
      if (e.key === ' ' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        shuffleFeatured()
      }
      // Arrow Right or 'N' key to go next
      else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        goToNext()
      }
      // Arrow Left or 'P' key to go previous
      else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
        e.preventDefault()
        goToPrevious()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [shuffleFeatured, goToNext, goToPrevious])

  // Split articles into sections for hierarchical layout
  const topStories = articles.slice(0, 3)
  const secondaryStories = articles.slice(3, 9)
  const moreStories = articles.slice(9)

  return (
    <main className="main-content">
      {/* Hero/Featured Section */}
      <div className="hero-section">
        <FeaturedArticle
          article={currentFeatured}
          onShuffle={shuffleFeatured}
          onNext={goToNext}
          onPrevious={goToPrevious}
          canGoBack={viewHistory.length > 1}
          isTransitioning={isTransitioning}
          rotationProgress={rotationProgress}
          showProgress={settings.featuredArticle?.autoRotate}
          currentIndex={featuredIndex + 1}
          totalArticles={featuredPool.length}
          onPauseChange={setIsPaused}
          isPaused={isPaused}
          transitionType={transitionType}
        />
      </div>

      {/* Main Content Grid */}
      <div className="content-wrapper">
        {/* Primary Content Column */}
        <div className="primary-column">
          {/* Top Stories Grid */}
          {topStories.length > 0 && (
            <section className="top-stories-section">
              <h2 className="section-header">Top Stories</h2>
              <div className="top-stories-grid">
                {topStories.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="large" />
                ))}
              </div>
            </section>
          )}

          {/* More Stories */}
          {secondaryStories.length > 0 && (
            <section className="secondary-stories-section">
              <h2 className="section-header">Latest News</h2>
              <ArticleGrid articles={secondaryStories} columns={2} />
            </section>
          )}

          {moreStories.length > 0 && (
            <section className="more-stories-section">
              <ArticleGrid articles={moreStories} columns={3} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="sidebar">
          {settings.modules.showPopular && <PopularStories />}
          {settings.modules.showPolls && <Poll />}
          {settings.modules.showDonation && <DonationBox href="https://your-donation-link.example" />}
          <TipLine formUrl="https://docs.google.com/forms/d/e/EXAMPLE/viewform?embedded=true" />
        </aside>
      </div>
    </main>
  )
}

function App() {
  const featuredArticle = featuredArticleMock
  const articles = articlesMock

  return (
    <BrowserRouter>
      <AuthProvider>
      <SettingsProvider>
        <div className="App" style={{ position: 'relative' }}>
          <Header />
          <Routes>
          <Route path="/" element={<HomePage featuredArticle={featuredArticle} articles={articles} />} />
          <Route path="/article/:id" element={<ArticlePage />} />
          <Route path="/news" element={<News />} />
          <Route path="/patton-pages" element={<PattonPages />} />
          <Route path="/features" element={<Features />} />
          <Route path="/arts-entertainment" element={<ArtsEntertainment />} />
          <Route path="/podcast" element={<Podcast />} />
          <Route path="/about" element={<About />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/editor" element={<EditorialDashboard />} />
          <Route path="/editor/write" element={<EditorWrite />} />
          <Route path="/editor/productivity" element={<EditorProductivity />} />
          <Route path="/writer" element={<WritersDashboard />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/admin/media" element={<MediaManager />} />
          </Routes>
          <div className="decorative-stickers">
            <Sticker src="/stickers/pumpkin.png" alt="pumpkin" size={72} rotation={-10} x={16} y={16} zIndex={2} />
            <Sticker src="/stickers/snowflake.png" alt="snowflake" size={64} rotation={15} x={120} y={40} zIndex={2} />
          </div>
          <Footer />
        </div>
      </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
