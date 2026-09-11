/**
 * Analytics Dashboard Component
 * Displays site analytics and page view statistics
 */

import { useState, useEffect } from 'react'
import {
  getTotalSiteViews,
  getViewsByPage,
  getViewsByArticle,
  getDailyViewTrends,
  getReferrerStats,
  subscribeToAnalytics
} from '../lib/services/analyticsService'
import './AnalyticsDashboard.css'
import logger from '../utils/logger'

function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalViews: 0,
    todayViews: 0,
    topPages: [],
    topArticles: [],
    dailyTrends: [],
    referrers: []
  })

  useEffect(() => {
    loadAnalytics()

    // Subscribe to real-time updates
    const unsubscribe = subscribeToAnalytics((realtimeStats) => {
      setStats(prev => ({
        ...prev,
        totalViews: realtimeStats.totalViews,
        todayViews: realtimeStats.todayViews,
        topPages: realtimeStats.topPages
      }))
    })

    return () => unsubscribe()
  }, [])

  const loadAnalytics = async () => {
    setLoading(true)
    try {
      const [totalViews, pageViews, articleViews, trends, referrers] = await Promise.all([
        getTotalSiteViews(),
        getViewsByPage(),
        getViewsByArticle(),
        getDailyViewTrends(30),
        getReferrerStats()
      ])

      setStats({
        totalViews,
        todayViews: 0, // Will be updated by subscription
        topPages: pageViews.slice(0, 10),
        topArticles: articleViews.slice(0, 10),
        dailyTrends: trends,
        referrers: referrers.slice(0, 5)
      })
    } catch (error) {
      logger.error('Failed to load analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="analytics-dashboard">
        <div className="loading-state">Loading analytics...</div>
      </div>
    )
  }

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h2>Site Analytics</h2>
        <button onClick={loadAnalytics} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">👁️</div>
          <div className="metric-value">{stats.totalViews.toLocaleString()}</div>
          <div className="metric-label">Total Views</div>
        </div>

        <div className="metric-card highlight">
          <div className="metric-icon">📊</div>
          <div className="metric-value">{stats.todayViews.toLocaleString()}</div>
          <div className="metric-label">Today's Views</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📄</div>
          <div className="metric-value">{stats.topPages.length}</div>
          <div className="metric-label">Pages Tracked</div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">📰</div>
          <div className="metric-value">{stats.topArticles.length}</div>
          <div className="metric-label">Articles Viewed</div>
        </div>
      </div>

      {/* Top Pages */}
      <div className="analytics-section">
        <h3>Top Pages</h3>
        <div className="table-container">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Views</th>
                <th>% of Total</th>
              </tr>
            </thead>
            <tbody>
              {stats.topPages.map((page, index) => (
                <tr key={index}>
                  <td>
                    <div className="page-info">
                      <span className="page-title">{page.title}</span>
                      <span className="page-path">{page.path}</span>
                    </div>
                  </td>
                  <td className="views-cell">{page.views.toLocaleString()}</td>
                  <td className="percentage-cell">
                    {((page.views / stats.totalViews) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Articles */}
      {stats.topArticles.length > 0 && (
        <div className="analytics-section">
          <h3>Top Articles</h3>
          <div className="table-container">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Article</th>
                  <th>Views</th>
                </tr>
              </thead>
              <tbody>
                {stats.topArticles.map((article, index) => (
                  <tr key={article.articleId}>
                    <td className="rank-cell">#{index + 1}</td>
                    <td>{article.title}</td>
                    <td className="views-cell">{article.views.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daily Trends Chart */}
      <div className="analytics-section">
        <h3>30-Day View Trend</h3>
        <div className="chart-container">
          <div className="simple-chart">
            {stats.dailyTrends.map((day, index) => {
              const maxViews = Math.max(...stats.dailyTrends.map(d => d.views))
              const height = maxViews > 0 ? (day.views / maxViews) * 100 : 0

              return (
                <div key={day.date} className="chart-bar-wrapper">
                  <div
                    className="chart-bar"
                    style={{ height: `${height}%` }}
                    title={`${day.date}: ${day.views} views`}
                  />
                  {index % 5 === 0 && (
                    <div className="chart-label">
                      {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Traffic Sources */}
      {stats.referrers.length > 0 && (
        <div className="analytics-section">
          <h3>Traffic Sources</h3>
          <div className="referrers-list">
            {stats.referrers.map((ref, index) => (
              <div key={index} className="referrer-item">
                <span className="referrer-source">
                  {ref.source === 'direct' ? '🔗 Direct' : `🌐 ${ref.source}`}
                </span>
                <span className="referrer-count">{ref.count} visits</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AnalyticsDashboard
