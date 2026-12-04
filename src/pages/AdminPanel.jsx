import { RequireRole } from '../context/AuthContext'
import SettingsPanel from '../components/SettingsPanel'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import LayoutManager from '../components/LayoutManager'
import ContentManager from '../components/ContentManager'
import StaffManager from '../components/StaffManager'
import SheetsManager from '../components/SheetsManager'
import CycleManager from '../components/CycleManager'
import AdManager from '../components/AdManager'
import GraduationManager from '../components/GraduationManager'
import SiteEditor from '../components/SiteEditor'
import TipsViewer from '../components/TipsViewer'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    document.title = 'Admin Panel — The Headlight'
  }, [])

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
          gap: '4px',
          marginBottom: '32px',
          borderBottom: '2px solid var(--border-color)',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
        }}>
          {[
            { key: 'overview',    label: 'Overview' },
            { key: 'content',     label: 'Content' },
            { key: 'team',        label: 'Team' },
            { key: 'analytics',   label: 'Analytics' },
            { key: 'sheets',      label: 'Google Sheets' },
            { key: 'layout',      label: 'Layout' },
            { key: 'settings',    label: 'Settings' },
            { key: 'tips',        label: 'Tips' },
            { key: 'cycles',      label: 'Pub Cycles' },
            { key: 'ads',         label: 'Ads' },
            { key: 'graduation',  label: 'Graduation' },
            { key: 'siteeditor',  label: 'Site Editor' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '10px 18px',
                whiteSpace: 'nowrap',
                background: 'transparent',
                color: activeTab === tab.key ? 'var(--forest-deep)' : 'var(--charcoal-light)',
                border: 'none',
                borderBottom: activeTab === tab.key ? '3px solid var(--forest-deep)' : '3px solid transparent',
                marginBottom: '-2px',
                cursor: 'pointer',
                fontWeight: activeTab === tab.key ? 700 : 500,
                fontSize: '0.9em',
                fontFamily: 'var(--font-body)',
                letterSpacing: '0.01em',
                transition: 'color 0.15s, border-bottom-color 0.15s',
              }}
            >
              {tab.label}
            </button>
          ))}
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
        {activeTab === 'tips' && <TipsViewer />}
        {activeTab === 'cycles' && <CycleManager />}
        {activeTab === 'ads' && <AdManager />}
        {activeTab === 'graduation' && <GraduationManager />}
        {activeTab === 'siteeditor' && <SiteEditor />}
      </main>
    </RequireRole>
  )
}

export default AdminPanel


