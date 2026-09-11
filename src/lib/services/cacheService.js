import logger from '../../utils/logger'
/**
 * Simple cache service for API responses
 * Uses in-memory cache with localStorage fallback
 */

class CacheService {
  constructor() {
    this.memoryCache = new Map()
    this.cacheExpiry = new Map()
  }

  /**
   * Get cached value
   * @param {string} key - Cache key
   * @returns {any} - Cached value or null
   */
  get(key) {
    // Check memory cache first
    if (this.memoryCache.has(key)) {
      const expiry = this.cacheExpiry.get(key)
      if (expiry && expiry > Date.now()) {
        return this.memoryCache.get(key)
      } else {
        // Expired, remove from cache
        this.delete(key)
      }
    }

    // Check localStorage
    try {
      const stored = localStorage.getItem(`cache_${key}`)
      if (stored) {
        const { value, expiry } = JSON.parse(stored)
        if (expiry > Date.now()) {
          // Restore to memory cache
          this.memoryCache.set(key, value)
          this.cacheExpiry.set(key, expiry)
          return value
        } else {
          localStorage.removeItem(`cache_${key}`)
        }
      }
    } catch (error) {
      logger.warn('Cache get error:', error)
    }

    return null
  }

  /**
   * Set cached value
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in milliseconds (default: 5 minutes)
   */
  set(key, value, ttl = 5 * 60 * 1000) {
    const expiry = Date.now() + ttl

    // Set in memory cache
    this.memoryCache.set(key, value)
    this.cacheExpiry.set(key, expiry)

    // Set in localStorage (for persistence)
    try {
      localStorage.setItem(`cache_${key}`, JSON.stringify({ value, expiry }))
    } catch (error) {
      logger.warn('Cache set error:', error)
    }
  }

  /**
   * Delete cached value
   * @param {string} key - Cache key
   */
  delete(key) {
    this.memoryCache.delete(key)
    this.cacheExpiry.delete(key)
    try {
      localStorage.removeItem(`cache_${key}`)
    } catch (error) {
      logger.warn('Cache delete error:', error)
    }
  }

  /**
   * Clear all cache
   */
  clear() {
    this.memoryCache.clear()
    this.cacheExpiry.clear()
    try {
      // Clear only cache items from localStorage
      const keysToRemove = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('cache_')) {
          keysToRemove.push(key)
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key))
    } catch (error) {
      logger.warn('Cache clear error:', error)
    }
  }

  /**
   * Wrap an async function with caching
   * @param {string} key - Cache key
   * @param {Function} fn - Async function to cache
   * @param {number} ttl - Time to live in milliseconds
   * @returns {Promise} - Cached or fresh result
   */
  async cached(key, fn, ttl) {
    const cached = this.get(key)
    if (cached !== null) {
      return cached
    }

    const result = await fn()
    this.set(key, result, ttl)
    return result
  }
}

// Export singleton instance
export const cache = new CacheService()

// Helper function for common use case
export async function withCache(key, fn, ttl = 5 * 60 * 1000) {
  return cache.cached(key, fn, ttl)
}

// Export cache time constants
export const CACHE_TIMES = {
  ONE_MINUTE: 60 * 1000,
  FIVE_MINUTES: 5 * 60 * 1000,
  FIFTEEN_MINUTES: 15 * 60 * 1000,
  ONE_HOUR: 60 * 60 * 1000,
  ONE_DAY: 24 * 60 * 60 * 1000,
}
