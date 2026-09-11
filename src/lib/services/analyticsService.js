/**
 * Analytics Service
 * Track page views and user interactions
 */

import {
  addDocument,
  getDocuments,
  subscribeToCollection,
  incrementField,
  updateDocument
} from '../../api/firebase/firestore'
import { COLLECTIONS } from '../models/constants'
import logger from '../../utils/logger'

const ANALYTICS_COLLECTION = 'analytics'
const PAGE_VIEWS_COLLECTION = 'pageViews'

/**
 * Track a page view
 */
export const trackPageView = async (pageData) => {
  const { path, title, articleId = null, category = null } = pageData

  try {
    // Add to page views collection
    await addDocument(PAGE_VIEWS_COLLECTION, {
      path,
      title,
      articleId,
      category,
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      referrer: document.referrer || 'direct'
    })

    // Update aggregated stats
    const today = new Date().toISOString().split('T')[0]
    const statsKey = `${today}-${path}`

    // Increment daily page view count
    await incrementDailyStats(today, path)

    return true
  } catch (error) {
    logger.error('Failed to track page view:', error)
    return false
  }
}

/**
 * Increment daily statistics
 */
const incrementDailyStats = async (date, path) => {
  try {
    const statsId = `${date}-${path.replace(/\//g, '-')}`

    // Try to increment existing stat or create new one
    await updateDocument(ANALYTICS_COLLECTION, statsId, {
      views: 1,
      lastUpdated: new Date()
    }).catch(async () => {
      // If doesn't exist, create it
      await addDocument(ANALYTICS_COLLECTION, {
        id: statsId,
        date,
        path,
        views: 1,
        lastUpdated: new Date()
      })
    })
  } catch (error) {
    logger.error('Failed to update daily stats:', error)
  }
}

/**
 * Get total site views
 */
export const getTotalSiteViews = async () => {
  try {
    const views = await getDocuments(PAGE_VIEWS_COLLECTION)
    return views.length
  } catch (error) {
    logger.error('Failed to get total views:', error)
    return 0
  }
}

/**
 * Get views by page
 */
export const getViewsByPage = async (startDate = null, endDate = null) => {
  try {
    const views = await getDocuments(PAGE_VIEWS_COLLECTION)

    // Group by path
    const viewsByPage = {}
    views.forEach(view => {
      const path = view.path || 'unknown'
      if (!viewsByPage[path]) {
        viewsByPage[path] = {
          path,
          title: view.title || path,
          views: 0,
          lastViewed: view.timestamp
        }
      }
      viewsByPage[path].views++

      // Update last viewed if more recent
      if (view.timestamp > viewsByPage[path].lastViewed) {
        viewsByPage[path].lastViewed = view.timestamp
      }
    })

    // Convert to array and sort by views
    return Object.values(viewsByPage).sort((a, b) => b.views - a.views)
  } catch (error) {
    logger.error('Failed to get views by page:', error)
    return []
  }
}

/**
 * Get views by article
 */
export const getViewsByArticle = async () => {
  try {
    const views = await getDocuments(PAGE_VIEWS_COLLECTION)

    // Filter and group by article
    const articleViews = {}
    views.forEach(view => {
      if (view.articleId) {
        if (!articleViews[view.articleId]) {
          articleViews[view.articleId] = {
            articleId: view.articleId,
            title: view.title || 'Untitled',
            views: 0
          }
        }
        articleViews[view.articleId].views++
      }
    })

    return Object.values(articleViews).sort((a, b) => b.views - a.views)
  } catch (error) {
    logger.error('Failed to get article views:', error)
    return []
  }
}

/**
 * Get daily view trends
 */
export const getDailyViewTrends = async (days = 30) => {
  try {
    const views = await getDocuments(PAGE_VIEWS_COLLECTION)

    // Group by date
    const dailyViews = {}
    const today = new Date()

    // Initialize last N days
    for (let i = 0; i < days; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      dailyViews[dateStr] = 0
    }

    // Count views per day
    views.forEach(view => {
      if (view.timestamp) {
        const date = new Date(view.timestamp.seconds * 1000)
        const dateStr = date.toISOString().split('T')[0]
        if (dailyViews.hasOwnProperty(dateStr)) {
          dailyViews[dateStr]++
        }
      }
    })

    // Convert to array format for charts
    return Object.entries(dailyViews)
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date))
  } catch (error) {
    logger.error('Failed to get daily trends:', error)
    return []
  }
}

/**
 * Get real-time analytics (subscribes to changes)
 */
export const subscribeToAnalytics = (callback) => {
  return subscribeToCollection(
    PAGE_VIEWS_COLLECTION,
    (views) => {
      const stats = {
        totalViews: views.length,
        todayViews: views.filter(v => {
          const viewDate = new Date(v.timestamp?.seconds * 1000)
          const today = new Date()
          return viewDate.toDateString() === today.toDateString()
        }).length,
        topPages: getTopPages(views, 5),
        recentViews: views.slice(-10).reverse()
      }
      callback(stats)
    },
    { orderByField: 'timestamp', orderDirection: 'desc' }
  )
}

/**
 * Helper: Get top N pages
 */
const getTopPages = (views, limit = 5) => {
  const pageMap = {}

  views.forEach(view => {
    const path = view.path || 'unknown'
    if (!pageMap[path]) {
      pageMap[path] = { path, title: view.title || path, views: 0 }
    }
    pageMap[path].views++
  })

  return Object.values(pageMap)
    .sort((a, b) => b.views - a.views)
    .slice(0, limit)
}

/**
 * Get referrer stats
 */
export const getReferrerStats = async () => {
  try {
    const views = await getDocuments(PAGE_VIEWS_COLLECTION)

    const referrers = {}
    views.forEach(view => {
      const ref = view.referrer || 'direct'
      referrers[ref] = (referrers[ref] || 0) + 1
    })

    return Object.entries(referrers)
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
  } catch (error) {
    logger.error('Failed to get referrer stats:', error)
    return []
  }
}
