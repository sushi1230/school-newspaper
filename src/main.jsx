import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './components/Button.css'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import * as serviceWorkerRegistration from './utils/serviceWorkerRegistration'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

// Register service worker for PWA support
serviceWorkerRegistration.register({
  onSuccess: (registration) => {
    console.log('PWA registered successfully')
  },
  onUpdate: (registration) => {
    console.log('New content available, please refresh')
    // Optionally show user a notification to refresh
    if (confirm('New version available! Reload to update?')) {
      serviceWorkerRegistration.skipWaiting()
      window.location.reload()
    }
  },
  onError: (error) => {
    console.error('Service worker registration failed:', error)
  },
  checkForUpdates: true, // Check for updates hourly
})

// Capture install prompt
serviceWorkerRegistration.captureInstallPrompt()
serviceWorkerRegistration.onAppInstalled()

// Add online/offline listeners
serviceWorkerRegistration.addConnectivityListeners(
  () => {
    console.log('Back online!')
    // Optionally show a toast notification
  },
  () => {
    console.log('Offline mode')
    // Optionally show a toast notification
  }
)
