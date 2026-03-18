import { RequireRole } from '../context/AuthContext'
import SettingsPanel from '../components/SettingsPanel'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import LayoutManager from '../components/LayoutManager'
import ContentManager from '../components/ContentManager'
import StaffManager from '../components/StaffManager'
import SheetsManager from '../components/SheetsManager'
import { Link } from 'react-router-dom'
import { useState } from 'react'

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview')

  const quickLinks = [
    { title: 'Content Management', path: '#content', icon: '📝', description: 'Publish and manage articles' },
    { title: 'Team Management', path: '#team', icon: '👥', description: 'Manage staff members and roles' },
    { title: 'Media Manager', path: '/admin/media', icon: '🖼️', description: 'Upload and manage images, videos, and documents' },
    { title: 'Article Admin', path: '/editor', icon: '📰', description: 'Create and edit articles' },
    { title: 'Settings', path: '#settings', icon: '⚙️', description: 'Configure site theme and modules' }
  ]

  return (
    <RequireRole minRole="admin">
      <main className="main-content" style={{ position: 'relative', maxWidth: '1400px', margin: '0 auto', padding: '32px 20px' }}>
        <h1 style={{ marginBottom: '8px', fontSize: '2.5em' }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '1.1em' }}>
          Manage your newspaper's content, media, and settings
        </p>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '32px',
          borderBottom: '2px solid var(--border-color)',
          paddingBottom: '0'
        }}>
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'overview' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'overview' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'overview' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('content')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'content' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'content' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'content' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            📝 Content Management
          </button>
          <button
            onClick={() => setActiveTab('team')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'team' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'team' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'team' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            👥 Team Management
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'analytics' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'analytics' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'analytics' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            📈 Analytics
          </button>
          <button
            onClick={() => setActiveTab('layout')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'layout' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'layout' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'layout' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            🎨 Layout Manager
          </button>
          <button
            onClick={() => setActiveTab('sheets')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'sheets' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'sheets' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'sheets' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            📊 Google Sheets
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'settings' ? 'var(--accent-color)' : 'transparent',
              color: activeTab === 'settings' ? 'white' : 'var(--primary-color)',
              border: 'none',
              borderBottom: activeTab === 'settings' ? '3px solid var(--accent-color)' : 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            ⚙️ Settings
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div>
            {/* Quick Links Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '40px'
            }}>
              {quickLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    textDecoration: 'none',
                    padding: '24px',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '2px solid var(--border-color)',
                    borderRadius: '8px',
                    transition: 'all 0.2s',
                    display: 'block'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'
                    e.currentTarget.style.borderColor = 'var(--accent-color)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                  }}
                >
                  <div style={{ fontSize: '40px', marginBottom: '16px' }}>{link.icon}</div>
                  <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-primary)', fontSize: '1.3em' }}>{link.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.95em', color: 'var(--text-secondary)' }}>
                    {link.description}
                  </p>
                </Link>
              ))}
            </div>

            <section style={{ marginTop: 40, marginBottom: 40 }}>
              <h2>Quick Stats</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                Switch to the Analytics tab for detailed insights.
              </p>
            </section>
          </div>
        )}

        {activeTab === 'content' && <ContentManager />}
        {activeTab === 'team' && <StaffManager />}
        {activeTab === 'analytics' && <AnalyticsDashboard />}
        {activeTab === 'sheets' && <SheetsManager />}
        {activeTab === 'layout' && <LayoutManager />}
        {activeTab === 'settings' && <SettingsPanel />}
      </main>
    </RequireRole>
  )
}

export default AdminPanel


