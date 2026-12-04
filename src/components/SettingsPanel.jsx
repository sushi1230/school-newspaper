import { useMemo } from 'react'
import { useSettings } from '../context/SettingsContext'
import './SettingsPanel.css'

const presetThemes = {
  light: { primary: '#1a1a1a', secondary: '#333333', accent: '#c41e3a' },
  dark: { primary: '#121212', secondary: '#777777', accent: '#ff4d67' },
  classic: { primary: '#111111', secondary: '#444444', accent: '#2a6f97' },
  modern: { primary: '#0f172a', secondary: '#475569', accent: '#22c55e' },
}

const fontOptions = [
  { label: 'Georgia', value: "Georgia, 'Times New Roman', serif" },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Inter', value: "Inter, system-ui, -apple-system, Segoe UI, Roboto, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji'" },
  { label: 'Arial', value: "Arial, Helvetica, sans-serif" },
]

function SettingsPanel() {
  const { settings, setSettings } = useSettings()

  function update(path, value) {
    setSettings(prev => {
      const next = { ...prev }
      const parts = path.split('.')
      let ref = next
      for (let i = 0; i < parts.length - 1; i += 1) ref = ref[parts[i]]
      ref[parts[parts.length - 1]] = value
      return next
    })
  }

  function applyPreset(name) {
    const colors = presetThemes[name]
    if (colors) {
      setSettings(prev => ({ ...prev, theme: name, colors }))
    }
  }

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h2>Site Settings</h2>
        <p className="settings-description">Customize your newspaper's appearance and functionality</p>
      </div>

      <div className="settings-grid">
        {/* Theme Section */}
        <div className="settings-card">
          <h3>Theme & Colors</h3>

          <div className="form-group">
            <label>Preset Theme</label>
            <select value={settings.theme} onChange={(e) => applyPreset(e.target.value)} className="form-control">
              {Object.keys(presetThemes).map(k => (
                <option key={k} value={k}>{k.charAt(0).toUpperCase() + k.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="color-grid">
            <div className="form-group">
              <label>Primary Color</label>
              <input type="color" value={settings.colors.primary} onChange={(e) => update('colors.primary', e.target.value)} className="color-input" />
              <span className="color-value">{settings.colors.primary}</span>
            </div>
            <div className="form-group">
              <label>Secondary Color</label>
              <input type="color" value={settings.colors.secondary} onChange={(e) => update('colors.secondary', e.target.value)} className="color-input" />
              <span className="color-value">{settings.colors.secondary}</span>
            </div>
            <div className="form-group">
              <label>Accent Color</label>
              <input type="color" value={settings.colors.accent} onChange={(e) => update('colors.accent', e.target.value)} className="color-input" />
              <span className="color-value">{settings.colors.accent}</span>
            </div>
          </div>
        </div>

        {/* Typography Section */}
        <div className="settings-card">
          <h3>Typography</h3>

          <div className="form-group">
            <label>Font Family</label>
            <select value={settings.typography.fontFamily} onChange={(e) => update('typography.fontFamily', e.target.value)} className="form-control">
              {fontOptions.map(f => (
                <option key={f.label} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Base Size (px)</label>
              <input type="number" min="12" max="22" value={settings.typography.baseFontSizePx} onChange={(e) => update('typography.baseFontSizePx', Number(e.target.value))} className="form-control" />
            </div>
            <div className="form-group">
              <label>Line Height</label>
              <input type="number" step="0.1" min="1.2" max="2.0" value={settings.typography.lineHeight} onChange={(e) => update('typography.lineHeight', Number(e.target.value))} className="form-control" />
            </div>
          </div>
        </div>

        {/* Branding Section */}
        <div className="settings-card">
          <h3>Branding</h3>

          <div className="form-group">
            <label>Tagline</label>
            <input type="text" value={settings.branding.tagline} onChange={(e) => update('branding.tagline', e.target.value)} className="form-control" placeholder="Your Voice. Your Stories." />
          </div>

          <div className="form-group">
            <label>Logo URL</label>
            <input type="url" value={settings.branding.logoUrl} onChange={(e) => update('branding.logoUrl', e.target.value)} className="form-control" placeholder="https://example.com/logo.png" />
          </div>

          <div className="form-group">
            <label>Favicon URL</label>
            <input type="url" value={settings.branding.faviconUrl} onChange={(e) => update('branding.faviconUrl', e.target.value)} className="form-control" placeholder="https://example.com/favicon.ico" />
          </div>

          <div className="form-group">
            <label>Shared Writing Doc URL</label>
            <input type="url" value={settings.branding.sharedDocUrl || ''} onChange={(e) => update('branding.sharedDocUrl', e.target.value)} className="form-control" placeholder="https://docs.google.com/document/d/.../pub?embedded=true" />
            <p className="help-text">Paste a published Google Doc embed link to show it in the Writer Dashboard</p>
          </div>
        </div>

        {/* Modules Section */}
        <div className="settings-card">
          <h3>Sidebar Modules</h3>
          <p className="card-description">Choose which widgets appear in the sidebar</p>

          <div className="checkbox-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={settings.modules.showDonation} onChange={(e) => update('modules.showDonation', e.target.checked)} />
              <span>Donation box</span>
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={settings.modules.showPolls} onChange={(e) => update('modules.showPolls', e.target.checked)} />
              <span>Polls</span>
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={settings.modules.showPopular} onChange={(e) => update('modules.showPopular', e.target.checked)} />
              <span>Popular stories</span>
            </label>
          </div>
        </div>

        {/* Content Display Section */}
        <div className="settings-card">
          <h3>Content Display</h3>
          <p className="card-description">Control how articles are displayed</p>

          <div className="checkbox-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={settings.modules.showCategoryTags} onChange={(e) => update('modules.showCategoryTags', e.target.checked)} />
              <span>Show category tags on articles</span>
            </label>
            <p className="help-text">Display category badges on article cards</p>
          </div>
        </div>

        {/* Featured Article Section */}
        <div className="settings-card">
          <h3>Featured Article</h3>
          <p className="card-description">Configure featured article rotation</p>

          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={settings.featuredArticle?.autoRotate || false}
                onChange={(e) => update('featuredArticle.autoRotate', e.target.checked)}
              />
              <span>Auto-rotate featured article</span>
            </label>
            <p className="help-text">Automatically cycle through featured articles</p>
          </div>

          {settings.featuredArticle?.autoRotate && (
            <div className="form-group">
              <label>Rotation Interval (seconds)</label>
              <input
                type="number"
                min="5"
                max="60"
                value={(settings.featuredArticle?.rotationInterval || 10000) / 1000}
                onChange={(e) => update('featuredArticle.rotationInterval', Number(e.target.value) * 1000)}
                className="form-control"
              />
              <p className="help-text">How often to automatically shuffle (5-60 seconds)</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SettingsPanel


