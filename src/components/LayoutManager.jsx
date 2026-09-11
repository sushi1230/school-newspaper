/**
 * Layout Manager Component
 * Visual grid editor for managing homepage layout
 */

import { useState, useEffect } from 'react'
import { db } from '../firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import './LayoutManager.css'
import logger from '../utils/logger'

const AVAILABLE_COMPONENTS = [
  { id: 'featured', name: 'Featured Article', icon: '⭐', description: 'Large hero article' },
  { id: 'topStories', name: 'Top Stories', icon: '📰', description: '3-column grid' },
  { id: 'latestNews', name: 'Latest News', icon: '🆕', description: '2-column grid' },
  { id: 'moreStories', name: 'More Stories', icon: '📄', description: '3-column grid' },
  { id: 'poll', name: 'Poll', icon: '📊', description: 'Interactive poll' },
  { id: 'donation', name: 'Donation Box', icon: '💰', description: 'Support widget' },
  { id: 'popular', name: 'Popular Stories', icon: '🔥', description: 'Trending articles' },
  { id: 'tipLine', name: 'Tip Line', icon: '📝', description: 'Anonymous tips' },
  { id: 'newsletter', name: 'Newsletter', icon: '✉️', description: 'Email signup' },
  { id: 'social', name: 'Social Feed', icon: '📱', description: 'Social media' }
]

function LayoutManager() {
  const [layout, setLayout] = useState({
    hero: ['featured'],
    mainContent: ['topStories', 'latestNews', 'moreStories'],
    sidebar: ['popular', 'poll', 'donation', 'tipLine']
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [previewMode, setPreviewMode] = useState(false)

  useEffect(() => {
    loadLayout()
  }, [])

  const loadLayout = async () => {
    if (!db) return

    try {
      const layoutDoc = await getDoc(doc(db, 'settings', 'layout'))
      if (layoutDoc.exists()) {
        setLayout(layoutDoc.data())
      }
    } catch (error) {
      logger.error('Failed to load layout:', error)
    }
  }

  const saveLayout = async () => {
    if (!db) {
      setMessage('⚠️ Firebase not configured')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      await setDoc(doc(db, 'settings', 'layout'), layout)
      setMessage('✅ Layout saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      logger.error('Failed to save layout:', error)
      setMessage('❌ Failed to save layout')
    } finally {
      setSaving(false)
    }
  }

  const addComponent = (zone, componentId) => {
    setLayout(prev => ({
      ...prev,
      [zone]: [...prev[zone], componentId]
    }))
  }

  const removeComponent = (zone, index) => {
    setLayout(prev => ({
      ...prev,
      [zone]: prev[zone].filter((_, i) => i !== index)
    }))
  }

  const moveComponent = (zone, fromIndex, toIndex) => {
    setLayout(prev => {
      const newZone = [...prev[zone]]
      const [removed] = newZone.splice(fromIndex, 1)
      newZone.splice(toIndex, 0, removed)
      return { ...prev, [zone]: newZone }
    })
  }

  const getComponentInfo = (componentId) => {
    return AVAILABLE_COMPONENTS.find(c => c.id === componentId) || { name: componentId, icon: '📦' }
  }

  const resetToDefault = () => {
    if (confirm('Reset to default layout? This will undo all your changes.')) {
      setLayout({
        hero: ['featured'],
        mainContent: ['topStories', 'latestNews', 'moreStories'],
        sidebar: ['popular', 'poll', 'donation', 'tipLine']
      })
    }
  }

  return (
    <div className="layout-manager">
      <div className="manager-header">
        <h2>Layout Manager</h2>
        <div className="header-actions">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="preview-btn"
          >
            {previewMode ? '✏️ Edit' : '👁️ Preview'}
          </button>
          <button onClick={resetToDefault} className="secondary">
            🔄 Reset
          </button>
          <button onClick={saveLayout} disabled={saving} className="primary">
            {saving ? 'Saving...' : '💾 Save Layout'}
          </button>
        </div>
      </div>

      {message && <div className="save-message">{message}</div>}

      {previewMode ? (
        <div className="layout-preview">
          <div className="preview-notice">
            This is a visual representation. Visit the homepage to see the actual layout.
          </div>
          {renderLayoutPreview()}
        </div>
      ) : (
        <div className="layout-editor">
          {/* Available Components */}
          <div className="components-palette">
            <h3>Available Components</h3>
            <div className="component-list">
              {AVAILABLE_COMPONENTS.map(component => (
                <div key={component.id} className="component-card">
                  <div className="component-icon">{component.icon}</div>
                  <div className="component-info">
                    <div className="component-name">{component.name}</div>
                    <div className="component-desc">{component.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Layout Zones */}
          <div className="layout-zones">
            {/* Hero Zone */}
            <LayoutZone
              title="Hero Section"
              description="Full-width featured content"
              zone="hero"
              components={layout.hero}
              onAdd={(compId) => addComponent('hero', compId)}
              onRemove={(index) => removeComponent('hero', index)}
              onMove={(from, to) => moveComponent('hero', from, to)}
              getComponentInfo={getComponentInfo}
              maxComponents={1}
            />

            {/* Main Content Zone */}
            <LayoutZone
              title="Main Content"
              description="Primary article sections"
              zone="mainContent"
              components={layout.mainContent}
              onAdd={(compId) => addComponent('mainContent', compId)}
              onRemove={(index) => removeComponent('mainContent', index)}
              onMove={(from, to) => moveComponent('mainContent', from, to)}
              getComponentInfo={getComponentInfo}
            />

            {/* Sidebar Zone */}
            <LayoutZone
              title="Sidebar"
              description="Right-side widgets"
              zone="sidebar"
              components={layout.sidebar}
              onAdd={(compId) => addComponent('sidebar', compId)}
              onRemove={(index) => removeComponent('sidebar', index)}
              onMove={(from, to) => moveComponent('sidebar', from, to)}
              getComponentInfo={getComponentInfo}
            />
          </div>
        </div>
      )}
    </div>
  )

  function renderLayoutPreview() {
    return (
      <div className="preview-container">
        <div className="preview-hero">
          {layout.hero.map((compId, index) => (
            <div key={index} className="preview-component hero">
              {getComponentInfo(compId).icon} {getComponentInfo(compId).name}
            </div>
          ))}
        </div>

        <div className="preview-grid">
          <div className="preview-main">
            {layout.mainContent.map((compId, index) => (
              <div key={index} className="preview-component main">
                {getComponentInfo(compId).icon} {getComponentInfo(compId).name}
              </div>
            ))}
          </div>

          <div className="preview-sidebar">
            {layout.sidebar.map((compId, index) => (
              <div key={index} className="preview-component sidebar">
                {getComponentInfo(compId).icon} {getComponentInfo(compId).name}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
}

function LayoutZone({ title, description, zone, components, onAdd, onRemove, onMove, getComponentInfo, maxComponents }) {
  const [showAddMenu, setShowAddMenu] = useState(false)

  const canAddMore = !maxComponents || components.length < maxComponents

  return (
    <div className="layout-zone">
      <div className="zone-header">
        <div>
          <h3>{title}</h3>
          <p className="zone-desc">{description}</p>
        </div>
        {canAddMore && (
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="add-component-btn"
          >
            ➕ Add
          </button>
        )}
      </div>

      {showAddMenu && (
        <div className="add-menu">
          {AVAILABLE_COMPONENTS.map(comp => (
            <button
              key={comp.id}
              onClick={() => {
                onAdd(comp.id)
                setShowAddMenu(false)
              }}
              className="menu-item"
              disabled={components.includes(comp.id)}
            >
              {comp.icon} {comp.name}
            </button>
          ))}
        </div>
      )}

      <div className="zone-components">
        {components.length === 0 ? (
          <div className="empty-zone">
            No components. Click "Add" to add one.
          </div>
        ) : (
          components.map((compId, index) => {
            const info = getComponentInfo(compId)
            return (
              <div key={`${compId}-${index}`} className="zone-component">
                <div className="component-handle">☰</div>
                <div className="component-content">
                  <span className="component-icon">{info.icon}</span>
                  <span className="component-name">{info.name}</span>
                </div>
                <div className="component-actions">
                  {index > 0 && (
                    <button onClick={() => onMove(index, index - 1)} title="Move up">
                      ⬆️
                    </button>
                  )}
                  {index < components.length - 1 && (
                    <button onClick={() => onMove(index, index + 1)} title="Move down">
                      ⬇️
                    </button>
                  )}
                  <button onClick={() => onRemove(index)} className="remove-btn" title="Remove">
                    ❌
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default LayoutManager
