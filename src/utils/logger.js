/**
 * Logger Utility
 * Provides environment-aware logging with different log levels
 *
 * Usage:
 *   import logger from './utils/logger'
 *   logger.debug('Debug message', data)
 *   logger.info('Info message')
 *   logger.warn('Warning message', error)
 *   logger.error('Error message', error)
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
}

class Logger {
  constructor() {
    // Determine log level based on environment
    this.logLevel = this.getLogLevel()
    this.isDevelopment = import.meta.env.MODE === 'development'
  }

  /**
   * Get the current log level from environment
   * @returns {number} - Log level threshold
   */
  getLogLevel() {
    const envLevel = import.meta.env.VITE_LOG_LEVEL?.toUpperCase()

    // In production, default to WARN (only warnings and errors)
    if (import.meta.env.PROD) {
      return LOG_LEVELS[envLevel] ?? LOG_LEVELS.WARN
    }

    // In development, default to DEBUG (show everything)
    return LOG_LEVELS[envLevel] ?? LOG_LEVELS.DEBUG
  }

  /**
   * Check if a log level should be output
   * @param {number} level - Level to check
   * @returns {boolean} - Whether to output this level
   */
  shouldLog(level) {
    return level >= this.logLevel
  }

  /**
   * Format log message with timestamp and context
   * @param {string} level - Log level name
   * @param {string} message - Log message
   * @param {any[]} args - Additional arguments
   * @returns {string} - Formatted message
   */
  formatMessage(level, message, args) {
    if (this.isDevelopment) {
      const timestamp = new Date().toLocaleTimeString()
      return `[${timestamp}] [${level}] ${message}`
    }
    return `[${level}] ${message}`
  }

  /**
   * Log debug messages (development only by default)
   * @param {string} message - Message to log
   * @param {...any} args - Additional data to log
   */
  debug(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.DEBUG)) {
      console.debug(this.formatMessage('DEBUG', message), ...args)
    }
  }

  /**
   * Log informational messages
   * @param {string} message - Message to log
   * @param {...any} args - Additional data to log
   */
  info(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.INFO)) {
      console.info(this.formatMessage('INFO', message), ...args)
    }
  }

  /**
   * Log warning messages
   * @param {string} message - Message to log
   * @param {...any} args - Additional data to log
   */
  warn(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.WARN)) {
      console.warn(this.formatMessage('WARN', message), ...args)
    }
  }

  /**
   * Log error messages (always logged)
   * @param {string} message - Message to log
   * @param {...any} args - Additional data to log (typically Error objects)
   */
  error(message, ...args) {
    if (this.shouldLog(LOG_LEVELS.ERROR)) {
      console.error(this.formatMessage('ERROR', message), ...args)
    }

    // In production, you might want to send errors to a logging service
    // this.sendToLoggingService(message, args)
  }

  /**
   * Log a group of related messages (development only)
   * @param {string} label - Group label
   * @param {Function} callback - Function containing logs to group
   */
  group(label, callback) {
    if (this.isDevelopment && this.shouldLog(LOG_LEVELS.DEBUG)) {
      console.group(label)
      try {
        callback()
      } finally {
        console.groupEnd()
      }
    } else {
      // Still execute callback but don't group
      callback()
    }
  }

  /**
   * Log execution time of an operation (development only)
   * @param {string} label - Timer label
   * @param {Function} callback - Async function to time
   * @returns {Promise<any>} - Result of callback
   */
  async time(label, callback) {
    if (this.isDevelopment && this.shouldLog(LOG_LEVELS.DEBUG)) {
      const start = performance.now()
      try {
        const result = await callback()
        const duration = (performance.now() - start).toFixed(2)
        this.debug(`${label} completed in ${duration}ms`)
        return result
      } catch (error) {
        const duration = (performance.now() - start).toFixed(2)
        this.error(`${label} failed after ${duration}ms`, error)
        throw error
      }
    }
    return callback()
  }

  /**
   * Create a namespaced logger for a specific module
   * @param {string} namespace - Module namespace (e.g., 'AuthContext', 'ArticleService')
   * @returns {Object} - Logger with namespace prefix
   */
  namespace(namespace) {
    return {
      debug: (message, ...args) => this.debug(`[${namespace}] ${message}`, ...args),
      info: (message, ...args) => this.info(`[${namespace}] ${message}`, ...args),
      warn: (message, ...args) => this.warn(`[${namespace}] ${message}`, ...args),
      error: (message, ...args) => this.error(`[${namespace}] ${message}`, ...args),
      group: (label, callback) => this.group(`[${namespace}] ${label}`, callback),
      time: (label, callback) => this.time(`[${namespace}] ${label}`, callback)
    }
  }

  /**
   * Send errors to an external logging service (placeholder)
   * Implement this when integrating with Sentry, LogRocket, etc.
   * @param {string} message - Error message
   * @param {any[]} args - Error data
   */
  sendToLoggingService(message, args) {
    // TODO: Implement external logging service integration
    // Example: Sentry.captureException(args[0])
  }
}

// Create singleton instance
const logger = new Logger()

export default logger

// Also export namespaced loggers for common modules
export const authLogger = logger.namespace('Auth')
export const articleLogger = logger.namespace('Articles')
export const firebaseLogger = logger.namespace('Firebase')
export const sheetsLogger = logger.namespace('Sheets')
export const docsLogger = logger.namespace('Docs')
