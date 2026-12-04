import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import SitePreview from './SitePreview'
import { useToast } from '../context/ToastContext'

const DEFAULTS = {
  announcement: '',
  tagline: 'Ida B. Wells High School Student Newspaper',
  accentColor: '',
  showTicker: true,
  heroStyle: 'standard',
}

function SiteEditor() {
  const [settings, setSettings] = useState(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    if (!db) { setLoading(false); return }
    getDoc(doc(db, 'settings', 'site'))
      .then(snap => { if (snap.exists()) setSettings(s => ({ ...DEFAULTS, ...snap.data() })) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function set(field, value) {
    setSettings(s => ({ ...s, [field]: value }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (db) await setDoc(doc(db, 'settings', 'site'), settings, { merge: true })
      addToast('Site settings saved.', 'success')
    } catch {
      addToast('Failed to save settings.', 'error')
    }
    setSaving(false)
  }

  async function handleReset() {
    setSettings(DEFAULTS)
    if (db) await setDoc(doc(db, 'settings', 'site'), DEFAULTS)
    addToast('Settings reset to defaults.', 'success')
  }

  if (loading) return <p style={{ padding: 20, color: 'var(--text-secondary)' }}>Loading…</p>

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
      {/* Editor panel */}
      <div style={{ display: 'grid', gap: 20 }}>
        <div>
          <h3 style={{ margin: '0 0 4px' }}>Site Editor</h3>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            Customize site-wide content and appearance. Changes are reflected immediately in the preview.
          </p>
        </div>

        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, backgroundColor: 'var(--bg-secondary)', display: 'grid', gap: 18 }}>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              Announcement Banner
            </label>
            <input
              value={settings.announcement}
              onChange={e => set('announcement', e.target.value)}
              placeholder="e.g. Issue 12 is now available in the library! (leave blank to hide)"
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              Displays as a colored banner at the very top of the site.
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              Site Tagline
            </label>
            <input
              value={settings.tagline}
              onChange={e => set('tagline', e.target.value)}
              placeholder="Ida B. Wells High School Student Newspaper"
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              Accent Color Override
            </label>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="color"
                value={settings.accentColor || '#2c7a3a'}
                onChange={e => set('accentColor', e.target.value)}
                style={{ width: 44, height: 36, padding: 2, border: '1px solid var(--border-color)', borderRadius: 6, cursor: 'pointer' }}
              />
              <input
                value={settings.accentColor}
                onChange={e => set('accentColor', e.target.value)}
                placeholder="#2c7a3a (leave blank for default)"
                style={{ flex: 1, boxSizing: 'border-box' }}
              />
              {settings.accentColor && (
                <button className="secondary" style={{ fontSize: 12 }} onClick={() => set('accentColor', '')}>
                  Reset
                </button>
              )}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              Hero Style
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['standard', 'tall'].map(style => (
                <label key={style} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 14 }}>
                  <input type="radio" name="heroStyle" value={style} checked={settings.heroStyle === style} onChange={() => set('heroStyle', style)} />
                  {style.charAt(0).toUpperCase() + style.slice(1)}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
              <input type="checkbox" checked={settings.showTicker} onChange={e => set('showTicker', e.target.checked)} />
              Show News Ticker
            </label>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-secondary)' }}>
              Scrolling headline bar below the header.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button className="secondary" onClick={handleReset}>
            Reset to Defaults
          </button>
        </div>
      </div>

      {/* Preview panel */}
      <div style={{ position: 'sticky', top: 20 }}>
        <SitePreview settings={settings} />
        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, textAlign: 'center' }}>
          Preview updates as you type
        </p>
      </div>
    </div>
  )
}

export default SiteEditor
