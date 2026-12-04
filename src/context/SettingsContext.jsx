import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'school-newspaper-settings'

const defaultSettings = {
  theme: 'light', // light | dark | classic | modern
  colors: {
    primary: '#2d5016',
    secondary: '#4a7c2c',
    accent: '#6fba3c',
  },
  typography: {
    fontFamily: "Georgia, 'Times New Roman', serif",
    baseFontSizePx: 16,
    lineHeight: 1.6,
  },
  branding: {
    logoUrl: '',
    faviconUrl: '',
    tagline: 'Your Voice. Your Stories. Your School.',
    sharedDocUrl: '',
  },
  modules: {
    showDonation: true,
    showPolls: true,
    showPopular: true,
    showCategoryTags: true,
  },
  featuredArticle: {
    autoRotate: true,
    rotationInterval: 12000, // 12 seconds in milliseconds - gives users time to read
  },
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultSettings
    const parsed = JSON.parse(raw)
    const merged = {
      ...defaultSettings,
      ...parsed,
      colors: { ...defaultSettings.colors, ...(parsed.colors || {}) },
      typography: { ...defaultSettings.typography, ...(parsed.typography || {}) },
      branding: { ...defaultSettings.branding, ...(parsed.branding || {}) },
      modules: { ...defaultSettings.modules, ...(parsed.modules || {}) },
      featuredArticle: { ...defaultSettings.featuredArticle, ...(parsed.featuredArticle || {}) },
    }
    // Removed forced override: merged.featuredArticle.autoRotate = true
    // Now respects user's saved preference
    return merged
  } catch {
    return defaultSettings
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // ignore
  }
}

const SettingsContext = createContext({ settings: defaultSettings, setSettings: () => {} })

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings)

  // Allow components to broadcast lightweight settings updates
  useEffect(() => {
    function onUpdate(e) {
      const patch = e.detail || {}
      setSettings(prev => ({
        ...prev,
        ...patch,
        colors: { ...prev.colors, ...(patch.colors || {}) },
        typography: { ...prev.typography, ...(patch.typography || {}) },
        branding: { ...prev.branding, ...(patch.branding || {}) },
        modules: { ...prev.modules, ...(patch.modules || {}) },
      }))
    }
    window.addEventListener('settings:update', onUpdate)
    return () => window.removeEventListener('settings:update', onUpdate)
  }, [])

  // Apply CSS variables and document-level effects
  useEffect(() => {
    saveSettings(settings)

    // Set data-theme on body so CSS selector blocks (dark, spooky, etc.) activate
    if (settings.theme && settings.theme !== 'light') {
      document.body.dataset.theme = settings.theme
    } else {
      delete document.body.dataset.theme
    }

    const root = document.documentElement
    // Only override colors via JS when NOT using a CSS-driven theme preset
    if (!['dark', 'spooky', 'winter', 'spring'].includes(settings.theme)) {
      root.style.setProperty('--primary-color', settings.colors.primary)
      root.style.setProperty('--secondary-color', settings.colors.secondary)
      root.style.setProperty('--accent-color', settings.colors.accent)
    }
    root.style.setProperty('--base-font-size', `${settings.typography.baseFontSizePx}px`)
    document.body.style.fontFamily = settings.typography.fontFamily
    document.body.style.lineHeight = String(settings.typography.lineHeight)

    // Favicon update
    if (settings.branding.faviconUrl) {
      let link = document.querySelector("link[rel='icon']")
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = settings.branding.faviconUrl
    }
  }, [settings])

  const value = useMemo(() => ({ settings, setSettings }), [settings])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  return useContext(SettingsContext)
}


