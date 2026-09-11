import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useSettings } from '../context/SettingsContext'

// ─── Layout zones & available components ────────────────────────────────────

const DEFAULT_LAYOUT = {
  hero: ['featured'],
  mainContent: ['topStories', 'latestNews', 'moreStories'],
  sidebar: ['popular', 'poll', 'donation', 'tipLine'],
}

const COMPONENTS = {
  featured:    { name: 'FeaturedArticle', icon: '⭐', desc: 'Large rotating hero article at the top of the page' },
  topStories:  { name: 'ArticleCard (Top Stories)', icon: '📰', desc: '3-column grid of top story cards' },
  latestNews:  { name: 'ArticleGrid (Latest News)', icon: '🆕', desc: 'Responsive grid for latest articles' },
  moreStories: { name: 'ArticleGrid (More Stories)', icon: '📄', desc: 'Additional articles below latest news' },
  poll:        { name: 'Poll', icon: '📊', desc: 'Interactive reader poll widget' },
  donation:    { name: 'DonationBox', icon: '💰', desc: 'Support the paper call-to-action' },
  popular:     { name: 'PopularStories', icon: '🔥', desc: 'List of most-viewed articles' },
  tipLine:     { name: 'TipLine', icon: '📝', desc: 'Anonymous tip submission form' },
  newsletter:  { name: 'Newsletter', icon: '✉️', desc: 'Email newsletter signup' },
  social:      { name: 'SocialFeed', icon: '📱', desc: 'Social media feed widget' },
}

const ZONES = [
  { key: 'hero', label: 'Hero', desc: 'Full-width top section', color: '#0ea5e9', max: 1 },
  { key: 'mainContent', label: 'Main Content', desc: 'Primary article sections', color: '#10b981' },
  { key: 'sidebar', label: 'Sidebar', desc: 'Right-side widgets', color: '#f59e0b' },
]

const FIXED_COMPONENTS = [
  { id: 'header', name: 'Header', icon: '🔝', desc: 'Site name, tagline, and navigation links', color: '#6366f1', editPanel: 'header' },
  { id: 'footer', name: 'Footer', icon: '⬇️', desc: 'Footer links, copyright, and social icons', color: '#6b7280', editPanel: 'footer' },
]

// ─── Edit panels per component ───────────────────────────────────────────────

function HeaderEditor({ settings, setSettings }) {
  const branding = settings.branding || {}
  const navLinks = settings.navigation?.links || []

  function updateBranding(key, val) {
    setSettings(s => ({ ...s, branding: { ...s.branding, [key]: val } }))
  }

  function updateLink(i, key, val) {
    const links = [...navLinks]
    links[i] = { ...links[i], [key]: val }
    setSettings(s => ({ ...s, navigation: { ...s.navigation, links } }))
  }

  function addLink() {
    setSettings(s => ({
      ...s,
      navigation: { ...s.navigation, links: [...navLinks, { label: 'New Page', path: '/' }] }
    }))
  }

  function removeLink(i) {
    const links = navLinks.filter((_, idx) => idx !== i)
    setSettings(s => ({ ...s, navigation: { ...s.navigation, links } }))
  }

  function moveLink(i, dir) {
    const links = [...navLinks]
    const j = i + dir
    if (j < 0 || j >= links.length) return
    ;[links[i], links[j]] = [links[j], links[i]]
    setSettings(s => ({ ...s, navigation: { ...s.navigation, links } }))
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <label style={labelStyle}>Site Name</label>
        <input style={inputStyle} value={branding.siteName || ''} onChange={e => updateBranding('siteName', e.target.value)} placeholder="The Headlight" />
      </div>
      <div>
        <label style={labelStyle}>Tagline</label>
        <input style={inputStyle} value={branding.tagline || ''} onChange={e => updateBranding('tagline', e.target.value)} placeholder="Your Voice. Your Stories." />
      </div>
      <div>
        <label style={labelStyle}>Logo URL <span style={{ fontWeight: 400, color: '#888' }}>(leave blank to use site name)</span></label>
        <input style={inputStyle} value={branding.logoUrl || ''} onChange={e => updateBranding('logoUrl', e.target.value)} placeholder="https://..." />
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Navigation Links</label>
          <button onClick={addLink} className="primary" style={{ fontSize: 12, padding: '4px 10px' }}>+ Add</button>
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {navLinks.map((link, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input
                style={{ ...inputStyle, flex: 1, marginBottom: 0 }}
                value={link.label}
                onChange={e => updateLink(i, 'label', e.target.value)}
                placeholder="Label"
              />
              <input
                style={{ ...inputStyle, flex: 1, marginBottom: 0 }}
                value={link.path}
                onChange={e => updateLink(i, 'path', e.target.value)}
                placeholder="/path"
              />
              <button onClick={() => moveLink(i, -1)} disabled={i === 0} style={iconBtn} aria-label="Move link up">↑</button>
              <button onClick={() => moveLink(i, 1)} disabled={i === navLinks.length - 1} style={iconBtn} aria-label="Move link down">↓</button>
              <button onClick={() => removeLink(i)} style={{ ...iconBtn, color: '#ef4444' }} aria-label="Remove link">✕</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ColorsEditor({ settings, setSettings }) {
  const colors = settings.colors || {}
  function update(key, val) {
    setSettings(s => ({ ...s, colors: { ...s.colors, [key]: val } }))
  }
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {[
        { key: 'primary', label: 'Primary Color' },
        { key: 'secondary', label: 'Secondary Color' },
        { key: 'accent', label: 'Accent Color' },
      ].map(({ key, label }) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input type="color" value={colors[key] || '#000000'} onChange={e => update(key, e.target.value)}
            style={{ width: 40, height: 36, border: '1px solid var(--border-color)', borderRadius: 6, cursor: 'pointer', padding: 2 }} />
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>{label}</label>
            <input style={{ ...inputStyle, marginBottom: 0 }} value={colors[key] || ''} onChange={e => update(key, e.target.value)} />
          </div>
        </div>
      ))}
    </div>
  )
}

function ModulesEditor({ settings, setSettings }) {
  const modules = settings.modules || {}
  function toggle(key) {
    setSettings(s => ({ ...s, modules: { ...s.modules, [key]: !s.modules[key] } }))
  }
  const items = [
    { key: 'showPopular', label: 'Popular Stories widget' },
    { key: 'showPolls', label: 'Poll widget' },
    { key: 'showDonation', label: 'Donation box' },
    { key: 'showCategoryTags', label: 'Category tags on articles' },
  ]
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {items.map(({ key, label }) => (
        <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14 }}>
          <input type="checkbox" checked={!!modules[key]} onChange={() => toggle(key)} style={{ width: 16, height: 16 }} />
          {label}
        </label>
      ))}
    </div>
  )
}

// ─── Shared styles ───────────────────────────────────────────────────────────

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }
const inputStyle = { width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', boxSizing: 'border-box', marginBottom: 0 }
const iconBtn = { padding: '4px 7px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-primary)', cursor: 'pointer', fontSize: 12, lineHeight: 1 }

// ─── Zone block ──────────────────────────────────────────────────────────────

function ZoneBlock({ zone, items, selected, onSelect, onMove, onRemove, onAdd, allAdded }) {
  const color = zone.color
  return (
    <div style={{ border: `2px solid ${color}33`, borderRadius: 8, overflow: 'hidden' }}>
      <div style={{ background: color + '22', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontWeight: 700, fontSize: 13, color }}>{zone.label}</span>
          <span style={{ fontSize: 11, color: 'var(--text-secondary)', marginLeft: 8 }}>{zone.desc}</span>
        </div>
        {(!zone.max || items.length < zone.max) && (
          <select
            defaultValue=""
            onChange={e => { if (e.target.value) { onAdd(e.target.value); e.target.value = '' } }}
            style={{ fontSize: 12, padding: '3px 6px', borderRadius: 4, border: `1px solid ${color}`, background: 'var(--bg-primary)', color: 'var(--text-primary)', cursor: 'pointer' }}
          >
            <option value="" disabled>+ Add</option>
            {Object.entries(COMPONENTS).filter(([id]) => !allAdded.includes(id)).map(([id, c]) => (
              <option key={id} value={id}>{c.icon} {c.name}</option>
            ))}
          </select>
        )}
      </div>
      {items.length === 0 ? (
        <div style={{ padding: '16px 12px', fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>Empty — add a component above</div>
      ) : (
        <div style={{ display: 'grid', gap: 1 }}>
          {items.map((id, i) => {
            const comp = COMPONENTS[id] || { name: id, icon: '📦', desc: '' }
            const isSelected = selected?.id === id && selected?.zone === zone.key
            return (
              <div
                key={id + i}
                onClick={() => onSelect({ id, zone: zone.key, ...comp })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 12px',
                  backgroundColor: isSelected ? color + '33' : 'var(--bg-secondary)',
                  borderLeft: isSelected ? `3px solid ${color}` : '3px solid transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
              >
                <span style={{ fontSize: 16 }}>{comp.icon}</span>
                <span style={{ flex: 1, fontSize: 13, fontWeight: 600, fontFamily: 'monospace' }}>{comp.name}</span>
                <div style={{ display: 'flex', gap: 2 }} onClick={e => e.stopPropagation()}>
                  <button onClick={() => onMove(zone.key, i, i - 1)} disabled={i === 0} style={iconBtn} aria-label="Move item up">↑</button>
                  <button onClick={() => onMove(zone.key, i, i + 1)} disabled={i === items.length - 1} style={iconBtn} aria-label="Move item down">↓</button>
                  <button onClick={() => onRemove(zone.key, i)} style={{ ...iconBtn, color: '#ef4444' }} aria-label="Remove item">✕</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Main SiteEditor ─────────────────────────────────────────────────────────

export default function SiteEditor() {
  const { settings, setSettings } = useSettings()
  const [layout, setLayout] = useState(DEFAULT_LAYOUT)
  const [selected, setSelected] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!db) return
    getDoc(doc(db, 'settings', 'layout')).then(d => { if (d.exists()) setLayout(d.data()) }).catch(() => {})
  }, [])

  async function saveAll() {
    setSaving(true)
    try {
      if (db) await setDoc(doc(db, 'settings', 'layout'), layout)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally {
      setSaving(false)
    }
  }

  function moveComponent(zone, from, to) {
    if (to < 0 || to >= layout[zone].length) return
    setLayout(prev => {
      const arr = [...prev[zone]]
      ;[arr[from], arr[to]] = [arr[to], arr[from]]
      return { ...prev, [zone]: arr }
    })
  }

  function removeComponent(zone, idx) {
    setLayout(prev => ({ ...prev, [zone]: prev[zone].filter((_, i) => i !== idx) }))
  }

  function addComponent(zone, id) {
    setLayout(prev => ({ ...prev, [zone]: [...prev[zone], id] }))
  }

  const allAdded = Object.values(layout).flat()

  // Right panel content
  function renderEditPanel() {
    if (!selected) return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>👈</div>
        <p style={{ margin: 0 }}>Click any component to edit it</p>
      </div>
    )

    const color = selected.color || '#6366f1'

    return (
      <div>
        <div style={{ padding: '14px 16px', background: color, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>{selected.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 15 }}>&lt;{selected.name}&gt;</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{selected.file || selected.editPanel}</div>
          </div>
        </div>
        <div style={{ padding: 16 }}>
          <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{selected.desc}</p>

          {selected.editPanel === 'header' && <HeaderEditor settings={settings} setSettings={setSettings} />}
          {selected.editPanel === 'colors' && <ColorsEditor settings={settings} setSettings={setSettings} />}
          {selected.editPanel === 'modules' && <ModulesEditor settings={settings} setSettings={setSettings} />}
          {!selected.editPanel && (
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '12px', background: 'var(--bg-primary)', borderRadius: 6 }}>
              This component's content is managed in the <strong>Content Manager</strong> tab.
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Site Editor</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Click a component to edit it. Drag sections with the arrows. Changes save to Firebase.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a href="/" target="_blank" rel="noopener noreferrer" className="secondary" style={{ fontSize: 13 }}>Open Site</a>
          <button onClick={saveAll} disabled={saving} className="primary" style={{ fontSize: 13 }}>
            {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save Layout'}
          </button>
        </div>
      </div>

      <div className="sidebar-layout-right" style={{ gap: 20 }}>

        {/* Left: Visual layout */}
        <div style={{ display: 'grid', gap: 6 }}>

          {/* Fixed: Header */}
          {FIXED_COMPONENTS.filter(c => c.id === 'header').map(comp => (
            <div
              key={comp.id}
              onClick={() => setSelected({ ...comp })}
              style={{
                padding: '12px 16px', borderRadius: 8, cursor: 'pointer',
                border: `2px solid ${comp.color}`,
                backgroundColor: selected?.id === comp.id ? comp.color + '22' : 'var(--bg-secondary)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <span>{comp.icon}</span>
              <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13, color: comp.color }}>&lt;{comp.name}&gt;</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>— {comp.desc}</span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: comp.color, fontWeight: 600 }}>CLICK TO EDIT</span>
            </div>
          ))}

          {/* Zones */}
          {ZONES.map(zone => (
            <ZoneBlock
              key={zone.key}
              zone={zone}
              items={layout[zone.key] || []}
              selected={selected}
              onSelect={c => setSelected({ ...c, color: zone.color })}
              onMove={moveComponent}
              onRemove={removeComponent}
              onAdd={id => addComponent(zone.key, id)}
              allAdded={allAdded}
            />
          ))}

          {/* Fixed: Footer */}
          {FIXED_COMPONENTS.filter(c => c.id === 'footer').map(comp => (
            <div
              key={comp.id}
              onClick={() => setSelected({ ...comp })}
              style={{
                padding: '12px 16px', borderRadius: 8, cursor: 'pointer',
                border: `2px solid ${comp.color}`,
                backgroundColor: selected?.id === comp.id ? comp.color + '22' : 'var(--bg-secondary)',
                display: 'flex', alignItems: 'center', gap: 10,
              }}
            >
              <span>{comp.icon}</span>
              <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: 13, color: comp.color }}>&lt;{comp.name}&gt;</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>— {comp.desc}</span>
            </div>
          ))}

          {/* Special edit shortcuts */}
          <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={selected?.editPanel === 'colors' ? 'primary' : 'secondary'}
              style={{ fontSize: 12 }}
              onClick={() => setSelected({ id: 'colors', name: 'Colors & Theme', icon: '🎨', desc: 'Primary, secondary, and accent colors for the site', editPanel: 'colors', color: '#ec4899' })}
            >
              🎨 Edit Colors
            </button>
            <button
              className={selected?.editPanel === 'modules' ? 'primary' : 'secondary'}
              style={{ fontSize: 12 }}
              onClick={() => setSelected({ id: 'modules', name: 'Modules', icon: '🧩', desc: 'Toggle widgets on/off across the site', editPanel: 'modules', color: '#8b5cf6' })}
            >
              🧩 Toggle Modules
            </button>
          </div>
        </div>

        {/* Right: Edit panel */}
        <div style={{
          border: '1px solid var(--border-color)', borderRadius: 10,
          overflow: 'hidden', backgroundColor: 'var(--bg-secondary)',
          position: 'sticky', top: 20
        }}>
          {renderEditPanel()}
        </div>
      </div>
    </div>
  )
}
