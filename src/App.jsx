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

  // Pool of articles that can be featured (first 10 articles)
  const featuredPool = [initialFeaturedArticle, ...articles.slice(0, 9)]

  useEffect(() => {
    document.title = 'The Headlight — Home'
    const meta = document.querySelector('meta[name="description"]') || (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m })()
    meta.setAttribute('content', 'Latest stories and updates from The Headlight student newspaper.')
  }, [])

  // Auto-rotation timer
  useEffect(() => {
    if (settings.featuredArticle?.autoRotate) {
      const interval = setInterval(() => {
        setFeaturedIndex((prev) => (prev + 1) % featuredPool.length)
      }, settings.featuredArticle?.rotationInterval || 10000) // Default 10 seconds

      return () => clearInterval(interval)
    }
  }, [settings.featuredArticle?.autoRotate, settings.featuredArticle?.rotationInterval, featuredPool.length])

  // Shuffle to a random article (excluding current)
  const shuffleFeatured = () => {
    const availableIndices = featuredPool
      .map((_, idx) => idx)
      .filter(idx => idx !== featuredIndex)

    if (availableIndices.length > 0) {
      const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)]
      setFeaturedIndex(randomIndex)
    }
  }

  const currentFeatured = featuredPool[featuredIndex]

  // Split articles into sections for hierarchical layout
  const topStories = articles.slice(0, 3)
  const secondaryStories = articles.slice(3, 9)
  const moreStories = articles.slice(9)

  return (
    <main className="main-content">
      {/* Hero/Featured Section */}
      <div className="hero-section">
        <FeaturedArticle article={currentFeatured} onShuffle={shuffleFeatured} />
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
