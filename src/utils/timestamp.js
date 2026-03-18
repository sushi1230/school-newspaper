/**
 * Timestamp Utility Functions
 * Provides consistent handling of Firestore Timestamps across the application
 */

/**
 * Safely converts a Firestore Timestamp to a JavaScript Date object
 * @param {*} timestamp - Firestore Timestamp, Date object, or timestamp string
 * @returns {Date} - JavaScript Date object
 */
export function toDate(timestamp) {
  if (!timestamp) return new Date()

  // Already a Date object
  if (timestamp instanceof Date) return timestamp

  // Firestore Timestamp with toDate method
  if (timestamp.toDate && typeof timestamp.toDate === 'function') {
    return timestamp.toDate()
  }

  // Unix timestamp (number)
  if (typeof timestamp === 'number') {
    return new Date(timestamp)
  }

  // ISO string or other date string
  if (typeof timestamp === 'string') {
    return new Date(timestamp)
  }

  // Fallback to current date
  return new Date()
}

/**
 * Safely converts a Firestore Timestamp to an ISO string
 * @param {*} timestamp - Firestore Timestamp, Date object, or timestamp string
 * @returns {string} - ISO 8601 date string
 */
export function toISOString(timestamp) {
  if (!timestamp) return new Date().toISOString()
  return toDate(timestamp).toISOString()
}

/**
 * Formats a timestamp for display (e.g., "2 hours ago", "3 days ago")
 * @param {*} timestamp - Firestore Timestamp, Date object, or timestamp string
 * @returns {string} - Formatted relative time string
 */
export function formatRelativeTime(timestamp) {
  if (!timestamp) return ''

  const date = toDate(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`

  return date.toLocaleDateString()
}

/**
 * Formats a timestamp for display (e.g., "January 15, 2024")
 * @param {*} timestamp - Firestore Timestamp, Date object, or timestamp string
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string} - Formatted date string
 */
export function formatDate(timestamp, options = {}) {
  if (!timestamp) return ''

  const date = toDate(timestamp)
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  }

  return date.toLocaleDateString(undefined, defaultOptions)
}

/**
 * Formats a timestamp for display with time (e.g., "January 15, 2024 at 3:30 PM")
 * @param {*} timestamp - Firestore Timestamp, Date object, or timestamp string
 * @returns {string} - Formatted date and time string
 */
export function formatDateTime(timestamp) {
  if (!timestamp) return ''

  const date = toDate(timestamp)
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

/**
 * Checks if a timestamp is valid
 * @param {*} timestamp - Any value to check
 * @returns {boolean} - True if timestamp can be converted to a valid date
 */
export function isValidTimestamp(timestamp) {
  if (!timestamp) return false

  try {
    const date = toDate(timestamp)
    return date instanceof Date && !isNaN(date.getTime())
  } catch {
    return false
  }
}
