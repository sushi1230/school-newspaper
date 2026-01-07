import { useState } from 'react'
import MediaLibrary from '../components/MediaLibrary'
import VideoUpload from '../components/VideoUpload'
import StickerManager from '../components/StickerManager'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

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
        <Link to="/login" style={{ color: '#2563eb', textDecoration: 'underline' }}>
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
    backgroundColor: isActive ? '#2563eb' : 'white',
    color: isActive ? 'white' : '#374151',
    border: '1px solid var(--border-color)',
    borderBottom: isActive ? '1px solid #2563eb' : '1px solid var(--border-color)',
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
        <Link to="/admin" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.9em' }}>
          ← Back to Admin Panel
        </Link>
      </div>

      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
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
          backgroundColor: '#f9fafb'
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
        <div style={{ backgroundColor: '#fafafa', minHeight: '500px' }}>
          {activeTab === 'library' && <MediaLibrary />}
          {activeTab === 'videos' && (
            <div style={{ padding: '20px' }}>
              <VideoUpload onUploadComplete={(video) => {
                console.log('Video uploaded:', video)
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
