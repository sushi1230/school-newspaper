import { useState, useEffect } from 'react'
import googleDriveService from '../services/googleDriveService'

function GoogleDriveIntegration() {
  const [folderContents, setFolderContents] = useState(null)
  const [activeFolder, setActiveFolder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])

  useEffect(() => {
    loadFolderContents()
  }, [])

  const loadFolderContents = async () => {
    try {
      setLoading(true)
      const contents = await googleDriveService.getFolderContents()
      setFolderContents(contents)
    } catch (error) {
      console.error('Failed to load folder contents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (query) => {
    setSearchQuery(query)
    if (query.trim()) {
      try {
        const results = await googleDriveService.searchFiles(query)
        setSearchResults(results)
      } catch (error) {
        console.error('Search failed:', error)
      }
    } else {
      setSearchResults([])
    }
  }

  const handleCreateDocument = async (folderId) => {
    const name = prompt('Enter document name:')
    if (name) {
      try {
        const doc = await googleDriveService.createDocument(name, folderId)
        alert(`Document "${name}" created successfully!`)
        loadFolderContents() // Refresh the list
      } catch (error) {
        console.error('Failed to create document:', error)
        alert('Failed to create document')
      }
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div>Loading Google Drive contents...</div>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Header */}
      <div style={{ 
        padding: 20, 
        backgroundColor: 'var(--bg-secondary)', 
        borderRadius: 8,
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 24 }}>📁</div>
          <div>
            <h3 style={{ margin: 0, marginBottom: 4 }}>The Headlight Website 25-26</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
              Shared Google Drive folder for collaboration and resource management
            </p>
          </div>
        </div>
        
        {/* Search */}
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            placeholder="Search files and folders..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ 
              flex: 1, 
              padding: '8px 12px', 
              borderRadius: 4, 
              border: '1px solid var(--border-color)',
              fontSize: 14
            }}
          />
          <button 
            onClick={() => handleSearch('')}
            className="secondary"
            style={{ padding: '8px 12px', fontSize: 14 }}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div style={{ 
          padding: 16, 
          backgroundColor: 'var(--bg-secondary)', 
          borderRadius: 8,
          border: '1px solid var(--border-color)'
        }}>
          <h4 style={{ margin: 0, marginBottom: 12 }}>Search Results</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            {searchResults.map((file, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: 8,
                backgroundColor: 'var(--bg-primary)',
                borderRadius: 4
              }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: 14 }}>{file.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {file.folderName} • {file.size}
                  </div>
                </div>
                <button className="secondary" style={{ fontSize: 12, padding: '4px 8px' }}>
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Folder Grid */}
      {!searchQuery && folderContents && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {folderContents.folders.map(folder => (
            <div key={folder.id} style={{ 
              padding: 16, 
              backgroundColor: 'var(--bg-secondary)', 
              borderRadius: 8,
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <h4 style={{ margin: 0, marginBottom: 4 }}>{folder.name}</h4>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                    {folder.description}
                  </p>
                </div>
                <button 
                  onClick={() => handleCreateDocument(folder.id)}
                  className="primary"
                  style={{ fontSize: 12, padding: '4px 8px' }}
                >
                  + New
                </button>
              </div>
              
              <div style={{ display: 'grid', gap: 6 }}>
                {folder.files.slice(0, 3).map((file, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: 6,
                    backgroundColor: 'var(--bg-primary)',
                    borderRadius: 4,
                    fontSize: 12
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{file.type === 'folder' ? '📁' : '📄'}</span>
                      <span>{file.name}</span>
                      {file.status && (
                        <span style={{ 
                          fontSize: 10, 
                          padding: '2px 4px', 
                          backgroundColor: file.status === 'Approved' ? 'var(--success-color)' : 
                                           file.status === 'In Review' ? 'var(--warning-color)' : 'var(--border-color)',
                          color: 'white',
                          borderRadius: 2
                        }}>
                          {file.status}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                      {file.size}
                    </div>
                  </div>
                ))}
                {folder.files.length > 3 && (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', padding: 4 }}>
                    +{folder.files.length - 3} more files
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Files */}
      {!searchQuery && folderContents && (
        <div style={{ 
          padding: 16, 
          backgroundColor: 'var(--bg-secondary)', 
          borderRadius: 8,
          border: '1px solid var(--border-color)'
        }}>
          <h4 style={{ margin: 0, marginBottom: 12 }}>Recent Files</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            {folderContents.recentFiles.map((file, index) => (
              <div key={index} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                padding: 8,
                backgroundColor: 'var(--bg-primary)',
                borderRadius: 4
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{file.type === 'folder' ? '📁' : '📄'}</span>
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: 14 }}>{file.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Modified {file.modified}
                    </div>
                  </div>
                </div>
                <button className="secondary" style={{ fontSize: 12, padding: '4px 8px' }}>
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ 
        padding: 16, 
        backgroundColor: 'var(--bg-secondary)', 
        borderRadius: 8,
        border: '1px solid var(--border-color)'
      }}>
        <h4 style={{ margin: 0, marginBottom: 12 }}>Quick Actions</h4>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
            📄 New Article
          </button>
          <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
            📊 Assignment Tracker
          </button>
          <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
            📷 Upload Photos
          </button>
          <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }}>
            🎥 GNN Script
          </button>
        </div>
      </div>
    </div>
  )
}

export default GoogleDriveIntegration
