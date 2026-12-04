import { useState } from 'react'
import { useArticles } from '../hooks/useArticles'
import googleSheetsService from '../services/googleSheetsService'
import logger from '../utils/logger'
import { useToast } from '../context/ToastContext'

function SheetsManager() {
  const { articles, loading: articlesLoading } = useArticles()
  const { addToast } = useToast()
  const [spreadsheetInfo, setSpreadsheetInfo] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [initializing, setInitializing] = useState(false)
  const [lastSync, setLastSync] = useState(null)

  const handleGetInfo = async () => {
    try {
      const info = await googleSheetsService.getSpreadsheetInfo()
      setSpreadsheetInfo(info)
    } catch (error) {
      logger.error('Failed to get spreadsheet info:', error)
      addToast('Failed to get spreadsheet info', 'error')
    }
  }

  const handleBulkSync = async () => {
    if (!articles.length) {
      addToast('No articles to sync', 'error')
      return
    }

    if (!confirm(`Sync ${articles.length} articles to Google Sheets?`)) {
      return
    }

    setSyncing(true)
    try {
      await googleSheetsService.syncAllArticlesToSheet(articles)
      setLastSync(new Date())
      addToast(`Successfully synced ${articles.length} articles!`, 'success')
    } catch (error) {
      logger.error('Failed to bulk sync:', error)
      addToast('Failed to sync articles. Check console for details.', 'error')
    } finally {
      setSyncing(false)
    }
  }

  if (articlesLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: 12 }}>Loading articles...</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h2 style={{ marginBottom: 8 }}>Google Sheets Integration</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Automatically sync articles to a central Google Spreadsheet for tracking and collaboration.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div style={{
          padding: 20,
          border: '2px solid var(--border-color)',
          borderRadius: 8,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: 'var(--accent-color)' }}>
            {articles.length}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>Articles Ready to Sync</div>
        </div>

        <div style={{
          padding: 20,
          border: '2px solid var(--success-color)',
          borderRadius: 8,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2em', fontWeight: 'bold', color: 'var(--success-color)' }}>
            {articles.filter(a => a.googleDocId).length}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>With Google Docs</div>
        </div>

        {lastSync && (
          <div style={{
            padding: 20,
            border: '2px solid var(--border-color)',
            borderRadius: 8,
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: 'var(--text-primary)' }}>
              {lastSync.toLocaleTimeString()}
            </div>
            <div style={{ color: 'var(--text-secondary)' }}>Last Synced</div>
          </div>
        )}
      </div>

      {/* Spreadsheet Info */}
      <div style={{
        padding: 24,
        backgroundColor: 'var(--bg-secondary)',
        border: '2px solid var(--border-color)',
        borderRadius: 8
      }}>
        <h3 style={{ marginBottom: 16 }}>📊 Spreadsheet Connection</h3>

        {spreadsheetInfo ? (
          <div>
            <div style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              marginBottom: 16,
              padding: 12,
              backgroundColor: 'var(--success-color)',
              color: 'white',
              borderRadius: 6
            }}>
              <span style={{ fontSize: 24 }}>✓</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>
                  Connected to Google Sheets
                </div>
                <div style={{ fontSize: 14, opacity: 0.9 }}>
                  Sheet: {spreadsheetInfo.sheetName}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <a
                href={spreadsheetInfo.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="primary"
              >
                📊 Open Spreadsheet
              </a>
              <button
                onClick={handleGetInfo}
                className="secondary"
              >
                🔄 Refresh Info
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ marginBottom: 16, color: 'var(--text-secondary)' }}>
              Click below to check your spreadsheet connection status.
            </p>
            <button
              onClick={handleGetInfo}
              className="primary"
            >
              📊 Check Connection
            </button>
          </div>
        )}
      </div>

      {/* How It Works */}
      <div style={{
        padding: 24,
        backgroundColor: 'var(--bg-secondary)',
        border: '2px solid var(--border-color)',
        borderRadius: 8
      }}>
        <h3 style={{ marginBottom: 16 }}>How It Works</h3>
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 24, minWidth: 30 }}>✍️</span>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Automatic Sync</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Articles automatically sync to Google Sheets when created or updated
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 24, minWidth: 30 }}>📊</span>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Tracked Information</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Title, Writers, Editors, Status, Category, Google Doc links, Last Modified, Views
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 24, minWidth: 30 }}>🔄</span>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Bulk Sync</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Use bulk sync below to refresh all articles at once
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Actions */}
      <div style={{
        padding: 24,
        backgroundColor: 'var(--bg-secondary)',
        border: '2px solid var(--border-color)',
        borderRadius: 8
      }}>
        <h3 style={{ marginBottom: 16 }}>🔄 Sync Actions</h3>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <button
            onClick={handleBulkSync}
            className="primary"
            disabled={syncing || !articles.length}
          >
            {syncing ? 'Syncing...' : `📊 Sync All ${articles.length} Articles`}
          </button>

          <button
            className="secondary"
            disabled={true}
            title="Initialize spreadsheet with headers (requires admin permissions)"
          >
            🔧 Initialize Spreadsheet
          </button>
        </div>

        <div style={{
          padding: 12,
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: 6,
          fontSize: 14
        }}>
          <strong>💡 Tip:</strong> Articles sync automatically on create/update. Use bulk sync only to refresh all data or after initial setup.
        </div>
      </div>

      {/* Setup Instructions */}
      <div style={{
        padding: 24,
        backgroundColor: '#fff9e6',
        border: '2px solid #ffc107',
        borderRadius: 8
      }}>
        <h3 style={{ marginBottom: 16 }}>
          Setup Instructions
        </h3>

        <div style={{ fontSize: 14, color: '#666', marginBottom: 12 }}>
          To enable live Google Sheets sync, add these to your <code>.env</code> file:
        </div>

        <pre style={{
          padding: 16,
          backgroundColor: '#2d2d2d',
          color: '#d4d4d4',
          borderRadius: 6,
          overflow: 'auto',
          fontSize: 13,
          fontFamily: 'monospace'
        }}>
{`VITE_GOOGLE_API_KEY=your_api_key
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=your_spreadsheet_id`}
        </pre>

        <div style={{ fontSize: 14, color: '#666', marginTop: 12 }}>
          Then sign in with Google to grant Sheets access. See <code>.env.example</code> for full setup instructions.
        </div>
      </div>
    </div>
  )
}

export default SheetsManager
