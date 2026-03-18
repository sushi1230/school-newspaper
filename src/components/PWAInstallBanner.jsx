import { useState, useEffect } from 'react'
import { showInstallPrompt, isInstalled } from '../utils/serviceWorkerRegistration'
import './PWAInstallBanner.css'

/**
 * PWAInstallBanner - Prompt users to install the PWA
 * Shows a banner with install button if app is installable
 */
function PWAInstallBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Don't show if already installed or dismissed
    if (isInstalled() || dismissed) {
      return
    }

    // Check if user has dismissed the banner before
    const wasDismissed = localStorage.getItem('pwa-install-dismissed')
    if (wasDismissed) {
      return
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstall = () => {
      setShowBanner(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
    }
  }, [dismissed])

  const handleInstall = async () => {
    const accepted = await showInstallPrompt()

    if (accepted) {
      setShowBanner(false)
    }
  }

  const handleDismiss = () => {
    setShowBanner(false)
    setDismissed(true)
    localStorage.setItem('pwa-install-dismissed', 'true')
  }

  if (!showBanner) {
    return null
  }

  return (
    <div className="pwa-install-banner" role="alert" aria-live="polite">
      <div className="pwa-install-content">
        <div className="pwa-install-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>

        <div className="pwa-install-text">
          <h3>Install The Headlight</h3>
          <p>Get quick access and read offline</p>
        </div>

        <div className="pwa-install-actions">
          <button
            onClick={handleInstall}
            className="pwa-install-button"
            aria-label="Install app"
          >
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="pwa-dismiss-button"
            aria-label="Dismiss install prompt"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}

export default PWAInstallBanner
