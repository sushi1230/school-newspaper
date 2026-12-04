import { articles as mockArticles, featuredArticle } from '../../mocks'
import logger from '../../utils/logger'

const allMockArticles = [featuredArticle, ...mockArticles]

function filterArticles(pool, searchLower, filters) {
  let results = pool.filter(article => {
    if (filters.category && article.category !== filters.category) return false
    const titleMatch = article.title?.toLowerCase().includes(searchLower)
    const excerptMatch = article.excerpt?.toLowerCase().includes(searchLower)
    const bodyMatch = article.body?.toLowerCase().includes(searchLower)
    const categoryMatch = article.category?.toLowerCase().includes(searchLower)
    const authorsMatch = article.authors?.some(a => a.toLowerCase().includes(searchLower))
    return titleMatch || excerptMatch || bodyMatch || categoryMatch || authorsMatch
  })

  // Title matches ranked first
  results.sort((a, b) => {
    const aTitle = a.title?.toLowerCase().includes(searchLower) ? 1 : 0
    const bTitle = b.title?.toLowerCase().includes(searchLower) ? 1 : 0
    return bTitle - aTitle
  })

  return results
}

/**
 * Search articles by title, content, category, or author.
 * Falls back to mock data when Firebase is not available.
 */
export async function searchArticles(searchTerm, filters = {}) {
  if (!searchTerm || searchTerm.trim().length < 2) {
    return []
  }

  const searchLower = searchTerm.toLowerCase().trim()

  try {
    const { collection, query, where, getDocs, orderBy, limit } = await import('firebase/firestore')
    const { db } = await import('../../api/firebase')

    // Check if Firebase is initialized
    if (!db) {
      logger.warn('Firebase not initialized, using mock data for search')
      return filterArticles(allMockArticles, searchLower, filters)
    }

    let q = query(
      collection(db, 'articles'),
      where('status', '==', 'Published'),
      orderBy('published_at', 'desc'),
      limit(100)
    )

    if (filters.category) {
      q = query(
        collection(db, 'articles'),
        where('status', '==', 'Published'),
        where('category', '==', filters.category),
        orderBy('published_at', 'desc'),
        limit(100)
      )
    }

    const snapshot = await getDocs(q)
    const articles = []
    snapshot.forEach(doc => articles.push({ id: doc.id, ...doc.data() }))

    return filterArticles(articles, searchLower, filters)
  } catch {
    return filterArticles(allMockArticles, searchLower, filters)
  }
}

/**
 * Get popular search terms (tracked in analytics)
 * @returns {Promise<Array>} - Array of popular search terms
 */
export async function getPopularSearches() {
  try {
    const { collection, query, orderBy, limit, getDocs } = await import('firebase/firestore')
    const { db } = await import('../../api/firebase')

    // Check if Firebase is initialized
    if (!db) {
      logger.warn('Firebase not initialized, cannot fetch popular searches')
      return []
    }

    const q = query(
      collection(db, 'searchAnalytics'),
      orderBy('count', 'desc'),
      limit(10)
    )

    const snapshot = await getDocs(q)
    const searches = []

    snapshot.forEach(doc => {
      searches.push({ term: doc.id, count: doc.data().count })
    })

    return searches
  } catch (error) {
    logger.error('Error getting popular searches:', error)
    return []
  }
}

/**
 * Track search query for analytics
 * @param {string} searchTerm - The search query
 */
export async function trackSearch(searchTerm) {
  if (!searchTerm || searchTerm.trim().length < 2) return

  try {
    // This would typically be done server-side via Cloud Function
    // For now, we'll just log it
    logger.info('Search tracked:', searchTerm)
  } catch (error) {
    logger.error('Error tracking search:', error)
  }
}
