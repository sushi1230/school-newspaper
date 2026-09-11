import logger from './logger'
/**
 * Service Worker Registration Utility
 * Handles registration, updates, and offline detection
 */

// Check if service workers are supported
const isSupported = 'serviceWorker' in navigator

// Check if we're in production mode
const isProduction = process.env.NODE_ENV === 'production'

/**
 * Register the service worker
 * @param {Object} config - Registration configuration
 * @returns {Promise} - Registration promise
 */
export async function register(config = {}) {
  if (!isSupported) {
    logger.info('[SW] Service workers are not supported in this browser')
    return
  }

  // Only register in production by default
  if (!isProduction && !config.forceDevelopment) {
    logger.info('[SW] Skipping service worker registration in development')
    return
  }

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js', {
      scope: '/',
    })

    logger.info('[SW] Service worker registered successfully:', registration.scope)

    // Handle updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing

      if (!newWorker) return

      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          logger.info('[SW] New content available, please refresh')

          // Notify user of update
          if (config.onUpdate) {
            config.onUpdate(registration)
          }
        }
      })
    })

    // Check for updates periodically
    if (config.checkForUpdates !== false) {
      setInterval(() => {
        registration.update()
      }, 60 * 60 * 1000) // Check every hour
    }

    // Handle success callback
    if (config.onSuccess) {
      config.onSuccess(registration)
    }

    return registration
  } catch (error) {
    logger.error('[SW] Service worker registration failed:', error)
    if (config.onError) {
      config.onError(error)
    }
  }
}

/**
 * Unregister the service worker
 * @returns {Promise<boolean>} - True if unregistered successfully
 */
export async function unregister() {
  if (!isSupported) {
    return false
  }

  try {
    const registration = await navigator.serviceWorker.ready
    const success = await registration.unregister()

    if (success) {
      logger.info('[SW] Service worker unregistered successfully')
    }

    return success
  } catch (error) {
    logger.error('[SW] Service worker unregistration failed:', error)
    return false
  }
}

/**
 * Check if the user is online
 * @returns {boolean} - Online status
 */
export function isOnline() {
  return navigator.onLine
}

/**
 * Add online/offline event listeners
 * @param {Function} onOnline - Callback when going online
 * @param {Function} onOffline - Callback when going offline
 * @returns {Function} - Cleanup function to remove listeners
 */
export function addConnectivityListeners(onOnline, onOffline) {
  const handleOnline = () => {
    logger.info('[SW] Connection restored')
    if (onOnline) onOnline()
  }

  const handleOffline = () => {
    logger.info('[SW] Connection lost')
    if (onOffline) onOffline()
  }

  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  }
}

/**
 * Request permission for push notifications
 * @returns {Promise<boolean>} - True if permission granted
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    logger.info('[SW] Notifications not supported')
    return false
  }

  if (Notification.permission === 'granted') {
    return true
  }

  if (Notification.permission === 'denied') {
    logger.info('[SW] Notification permission denied')
    return false
  }

  try {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  } catch (error) {
    logger.error('[SW] Notification permission request failed:', error)
    return false
  }
}

/**
 * Show a notification (requires permission)
 * @param {string} title - Notification title
 * @param {Object} options - Notification options
 */
export async function showNotification(title, options = {}) {
  if (!('Notification' in window)) {
    logger.info('[SW] Notifications not supported')
    return
  }

  if (Notification.permission !== 'granted') {
    logger.info('[SW] Notification permission not granted')
    return
  }

  try {
    const registration = await navigator.serviceWorker.ready

    await registration.showNotification(title, {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      vibrate: [200, 100, 200],
      ...options,
    })
  } catch (error) {
    logger.error('[SW] Show notification failed:', error)
  }
}

/**
 * Cache specific URLs for offline use
 * @param {Array<string>} urls - URLs to cache
 */
export async function cacheUrls(urls) {
  if (!isSupported) return

  try {
    const registration = await navigator.serviceWorker.ready

    registration.active.postMessage({
      type: 'CACHE_URLS',
      urls,
    })

    logger.info('[SW] Caching URLs:', urls)
  } catch (error) {
    logger.error('[SW] Cache URLs failed:', error)
  }
}

/**
 * Check if app is installed as PWA
 * @returns {boolean} - True if installed
 */
export function isInstalled() {
  // Check if running in standalone mode
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

/**
 * Get install prompt event and trigger install
 * Requires beforeinstallprompt event to be captured
 */
let deferredPrompt = null

export function captureInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault()
    // Stash the event so it can be triggered later
    deferredPrompt = e
    logger.info('[SW] Install prompt captured')
  })
}

/**
 * Show install prompt
 * @returns {Promise<boolean>} - True if user accepted install
 */
export async function showInstallPrompt() {
  if (!deferredPrompt) {
    logger.info('[SW] No install prompt available')
    return false
  }

  try {
    // Show the install prompt
    deferredPrompt.prompt()

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice

    logger.info(`[SW] User ${outcome} the install prompt`)

    // Clear the deferredPrompt for next time
    deferredPrompt = null

    return outcome === 'accepted'
  } catch (error) {
    logger.error('[SW] Install prompt failed:', error)
    return false
  }
}

/**
 * Log app install event
 */
export function onAppInstalled() {
  window.addEventListener('appinstalled', () => {
    logger.info('[SW] App installed successfully')
    deferredPrompt = null
  })
}

/**
 * Check if updates are available
 * @returns {Promise<boolean>} - True if update available
 */
export async function checkForUpdates() {
  if (!isSupported) return false

  try {
    const registration = await navigator.serviceWorker.ready
    await registration.update()

    return registration.waiting !== null
  } catch (error) {
    logger.error('[SW] Check for updates failed:', error)
    return false
  }
}

/**
 * Skip waiting and activate new service worker
 */
export async function skipWaiting() {
  if (!isSupported) return

  try {
    const registration = await navigator.serviceWorker.ready

    if (registration.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' })
    }
  } catch (error) {
    logger.error('[SW] Skip waiting failed:', error)
  }
}

export default {
  register,
  unregister,
  isOnline,
  addConnectivityListeners,
  requestNotificationPermission,
  showNotification,
  cacheUrls,
  isInstalled,
  captureInstallPrompt,
  showInstallPrompt,
  onAppInstalled,
  checkForUpdates,
  skipWaiting,
}
