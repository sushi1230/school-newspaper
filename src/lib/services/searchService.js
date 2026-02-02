import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'
import { db } from '../../api/firebase'
import { withCache, CACHE_TIMES } from './cacheService'

/**
 * Search articles by title, content, category, or author
 * @param {string} searchTerm - The search query
 * @param {Object} filters - Optional filters (category, author, etc.)
 * @returns {Promise<Array>} - Array of matching articles
 */
export async function searchArticles(searchTerm, filters = {}) {
  if (!searchTerm || searchTerm.trim().length < 2) {
    return []
  }

  const searchLower = searchTerm.toLowerCase().trim()

  try {
    // Get all published articles (we'll filter client-side for better search)
    let q = query(
      collection(db, 'articles'),
      where('status', '==', 'published'),
      orderBy('publishedAt', 'desc'),
      limit(100)
    )

    // Add category filter if specified
    if (filters.category) {
      q = query(
        collection(db, 'articles'),
        where('status', '==', 'published'),
        where('category', '==', filters.category),
        orderBy('publishedAt', 'desc'),
        limit(100)
      )
    }

    const snapshot = await getDocs(q)
    const articles = []

    snapshot.forEach(doc => {
      const data = doc.data()
      articles.push({ id: doc.id, ...data })
    })

    // Client-side filtering for better search
    const results = articles.filter(article => {
      const titleMatch = article.title?.toLowerCase().includes(searchLower)
      const excerptMatch = article.excerpt?.toLowerCase().includes(searchLower)
      const contentMatch = article.content?.toLowerCase().includes(searchLower)
      const categoryMatch = article.category?.toLowerCase().includes(searchLower)
      const authorsMatch = article.writers?.some(author =>
        author.toLowerCase().includes(searchLower)
      )
      const tagsMatch = article.tags?.some(tag =>
        tag.toLowerCase().includes(searchLower)
      )

      return titleMatch || excerptMatch || contentMatch || categoryMatch || authorsMatch || tagsMatch
    })

    // Sort by relevance (title matches first, then excerpt, then content)
    results.sort((a, b) => {
      const aTitle = a.title?.toLowerCase().includes(searchLower)
      const bTitle = b.title?.toLowerCase().includes(searchLower)

      if (aTitle && !bTitle) return -1
      if (!aTitle && bTitle) return 1

      return 0
    })

    return results
  } catch (error) {
    console.error('Search error:', error)
    throw error
  }
}

/**
 * Get popular search terms (tracked in analytics)
 * @returns {Promise<Array>} - Array of popular search terms
 */
export async function getPopularSearches() {
  try {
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
    console.error('Error getting popular searches:', error)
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
    console.log('Search tracked:', searchTerm)
  } catch (error) {
    console.error('Error tracking search:', error)
  }
}
