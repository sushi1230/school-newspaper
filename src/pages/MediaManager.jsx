import { useState } from 'react'
import MediaLibrary from '../components/MediaLibrary'
import VideoUpload from '../components/VideoUpload'
import StickerManager from '../components/StickerManager'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import logger from '../utils/logger'

/**
 * MediaManager - Central hub for managing all media (images, videos, documents, stickers)
 */
export default function MediaManager() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('library')

  if (!user) {
    return (
      <main className="main-content" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Please Sign In</h2>
        <p>You need to be signed in to access the media manager.</p>
        <Link to="/login" style={{ color: 'var(--accent-color)', textDecoration: 'underline' }}>
          Go to Login
        </Link>
      </main>
    )
  }

  const tabs = [
    { id: 'library', label: 'Media Library', icon: '🖼️' },
    { id: 'videos', label: 'Videos', icon: '🎬' },
    { id: 'stickers', label: 'Stickers', icon: '✨' }
  ]

  const tabStyle = (isActive) => ({
    padding: '12px 24px',
    backgroundColor: isActive ? 'var(--accent-color)' : 'var(--bg-secondary)',
    color: isActive ? 'white' : 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    borderBottom: isActive ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
    cursor: 'pointer',
    fontSize: '0.95em',
    fontWeight: '500',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  })

  return (
    <main className="main-content">
      <div style={{ marginBottom: '24px' }}>
        <Link to="/admin" style={{ color: 'var(--accent-color)', textDecoration: 'none', fontSize: '0.9em' }}>
          ← Back to Admin Panel
        </Link>
      </div>

      <div style={{
        backgroundColor: 'var(--bg-secondary)',
        borderRadius: '8px',
        border: '1px solid var(--border-color)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid var(--border-color)'
        }}>
          <h1 style={{ margin: 0, marginBottom: '8px' }}>Media Manager</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95em' }}>
            Upload and manage images, videos, documents, and stickers for your articles
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-secondary)'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={tabStyle(activeTab === tab.id)}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '500px' }}>
          {activeTab === 'library' && <MediaLibrary />}
          {activeTab === 'videos' && (
            <div style={{ padding: '20px' }}>
              <VideoUpload onUploadComplete={(video) => {
                logger.info('Video uploaded:', video)
                alert('Video uploaded successfully!')
              }} />
            </div>
          )}
          {activeTab === 'stickers' && (
            <div style={{ padding: '20px' }}>
              <StickerManager />
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
