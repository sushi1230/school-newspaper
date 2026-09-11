import './App.css'
import { lazy, Suspense, useEffect, useState, useCallback } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import FeaturedArticle from './components/FeaturedArticle'
import ArticleGrid from './components/ArticleGrid'
import ArticleCard from './components/ArticleCard'
import Footer from './components/Footer'
import Poll from './components/Poll'
import DonationBox from './components/DonationBox'
import TipLine from './components/TipLine'
import Sticker from './components/Sticker'
import PopularStories from './components/PopularStories'
import { featuredArticle as featuredArticleMock, articles as articlesMock } from './mocks'
import { SettingsProvider, useSettings } from './context/SettingsContext'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import ErrorBoundary from './ErrorBoundary'
import { ContentSkeleton } from './components/LoadingSkeleton'
import logger from './utils/logger'

// Lazy-loaded pages
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
const News = lazy(() => import('./pages/News'))
const PattonPages = lazy(() => import('./pages/PattonPages'))
const Features = lazy(() => import('./pages/Features'))
const ArtsEntertainment = lazy(() => import('./pages/ArtsEntertainment'))
const Podcast = lazy(() => import('./pages/Podcast'))
const About = lazy(() => import('./pages/About'))
const Staff = lazy(() => import('./pages/Staff'))
const Category = lazy(() => import('./pages/Category'))
const SearchPage = lazy(() => import('./pages/SearchPage'))
const Login = lazy(() => import('./pages/Login'))
const EditorialDashboard = lazy(() => import('./pages/EditorialDashboard'))
const EditorWrite = lazy(() => import('./pages/EditorWrite'))
const EditorProductivity = lazy(() => import('./pages/EditorProductivity'))
const WritersDashboard = lazy(() => import('./pages/WritersDashboard'))
const AdminPanel = lazy(() => import('./pages/AdminPanel'))
const MediaManager = lazy(() => import('./pages/MediaManager'))
const StaticPage = lazy(() => import('./pages/StaticPage'))
const StudentArt = lazy(() => import('./pages/StudentArt'))
const GoogleDriveIntegration = lazy(() => import('./components/GoogleDriveIntegration'))
const GoogleDocsPage = lazy(() => import('./pages/GoogleDocsPage'))

function HomePage({ featuredArticle: initialFeaturedArticle, articles }) {
  const { settings } = useSettings()

  useEffect(() => {
    document.title = 'The Headlight — Home'
    const meta = document.querySelector('meta[name="description"]') || (() => { const m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m); return m })()
    meta.setAttribute('content', 'Latest stories and updates from The Headlight student newspaper.')
  }, [])

  // Pool of 5 featured articles for rotation
  const featuredArticles = [initialFeaturedArticle, ...articles.slice(0, 4)]

  // Split articles into sections for magazine layout
  const topStories = articles.slice(0, 3)
  const latestNews = articles.slice(3, 9)
  const moreStories = articles.slice(9)

  return (
    <main className="main-content">
      {/* Hero/Featured Section */}
      <div className="hero-section">
        <FeaturedArticle articles={featuredArticles} />
      </div>

      {/* Main Layout with Sidebar */}
      <div className="layout-container">
        {/* Main Content Area */}
        <div className="content-wrapper">
          {/* Top Stories Grid */}
          {topStories.length > 0 && (
            <section className="top-stories-section">
              <h2 className="section-header">Top Stories</h2>
              <div className="top-stories-grid">
                {topStories.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            </section>
          )}

          {/* Latest News */}
          {latestNews.length > 0 && (
            <section className="latest-news-section">
              <h2 className="section-header">Latest News</h2>
              <ArticleGrid articles={latestNews} columns={3} />
            </section>
          )}

          {/* More Stories */}
          {moreStories.length > 0 && (
            <section className="more-stories-section">
              <ArticleGrid articles={moreStories} columns={3} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="sidebar">
          {settings.modules.showPolls && (
            <section className="sidebar-section poll-section">
              <Poll />
            </section>
          )}

          {settings.modules.showPopular && (
            <section className="sidebar-section popular-section">
              <PopularStories />
            </section>
          )}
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
      <NotificationProvider>
      <SettingsProvider>
        <div className="App" style={{ position: 'relative' }}>
          <Header />
          <ErrorBoundary>
            <Suspense fallback={
              <div className="main-content" style={{ padding: 'var(--space-xl)' }}>
                <ContentSkeleton lines={8} />
              </div>
            }>
              <Routes>
              <Route path="/" element={<HomePage featuredArticle={featuredArticle} articles={articles} />} />
              <Route path="/article/:id" element={<ArticlePage />} />
              <Route path="/news" element={<News />} />
              <Route path="/patton-pages" element={<PattonPages />} />
              <Route path="/features" element={<Features />} />
              <Route path="/arts-entertainment" element={<ArtsEntertainment />} />
              <Route path="/podcast" element={<Podcast />} />
              <Route path="/student-art" element={<StudentArt />} />
              <Route path="/google-docs" element={<GoogleDocsPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/staff" element={<Staff />} />
              <Route path="/category/:slug" element={<Category />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/editor" element={<EditorialDashboard />} />
              <Route path="/editor/write" element={<EditorWrite />} />
              <Route path="/editor/productivity" element={<EditorProductivity />} />
              <Route path="/editor/google-docs" element={<GoogleDriveIntegration />} />
              <Route path="/writer" element={<WritersDashboard />} />
              <Route path="/writer/google-docs" element={<GoogleDriveIntegration />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/admin/media" element={<MediaManager />} />
              <Route path="/admin/google-docs" element={<GoogleDriveIntegration />} />
              <Route path="/privacy" element={<StaticPage />} />
              <Route path="/terms" element={<StaticPage />} />
              <Route path="/accessibility" element={<StaticPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
          <Footer />
        </div>
      </SettingsProvider>
      </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
