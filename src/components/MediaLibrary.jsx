import { useState, useEffect } from 'react'
import { storage, db } from '../firebase'
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage'
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import logger from '../utils/logger'

const MEDIA_COLLECTION = 'media'

/**
 * MediaLibrary - Professional media management component
 * Supports images, videos, PDFs, and documents with Firebase Storage
 */
export default function MediaLibrary({ onSelectMedia, selectionMode = false }) {
  const { user } = useAuth()
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [filterType, setFilterType] = useState('all') // all, image, video, document
  const [searchQuery, setSearchQuery] = useState('')

  // Load media from Firestore
  useEffect(() => {
    if (!db) {
      setLoading(false)
      return () => {}
    }

    const q = query(collection(db, MEDIA_COLLECTION), orderBy('uploadedAt', 'desc'))
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mediaList = []
      snapshot.forEach((doc) => {
        mediaList.push({ id: doc.id, ...doc.data() })
      })
      setMedia(mediaList)
      setLoading(false)
    }, (err) => {
      setError(err?.message || 'Failed to load media')
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image'
    if (mimeType.startsWith('video/')) return 'video'
    if (mimeType === 'application/pdf') return 'pdf'
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document'
    return 'other'
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!selectedFile) {
      setError('Please select a file')
      return
    }
    if (!user) {
      setError('Please sign in to upload media')
      return
    }
    if (!storage || !db) {
      setError('Firebase not configured')
      return
    }

    setUploading(true)
    setError('')
    setUploadProgress(0)

    try {
      const fileType = getFileType(selectedFile.type)
      const timestamp = Date.now()
      const fileName = `${timestamp}_${selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

      // Store in appropriate folder based on file type
      let storagePath
      if (fileType === 'image') storagePath = `public/images/${fileName}`
      else if (fileType === 'video') storagePath = `videos/${fileName}`
      else storagePath = `public/documents/${fileName}`

      const storageRef = ref(storage, storagePath)

      // Upload file
      await uploadBytes(storageRef, selectedFile)
      const downloadURL = await getDownloadURL(storageRef)

      // Save metadata to Firestore
      await addDoc(collection(db, MEDIA_COLLECTION), {
        name: selectedFile.name,
        fileName: fileName,
        url: downloadURL,
        storagePath: storagePath,
        type: fileType,
        mimeType: selectedFile.type,
        size: selectedFile.size,
        uploadedBy: user.uid,
        uploadedByEmail: user.email,
        uploadedAt: new Date(),
      })

      setSelectedFile(null)
      setUploadProgress(100)
      setTimeout(() => setUploadProgress(0), 2000)
    } catch (err) {
      setError(err?.message || 'Failed to upload file')
      logger.error('Upload error:', err)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (mediaItem) => {
    if (!window.confirm(`Delete "${mediaItem.name}"?`)) return
    if (!storage || !db) return

    try {
      // Delete from Storage
      const storageRef = ref(storage, mediaItem.storagePath)
      await deleteObject(storageRef)

      // Delete from Firestore
      await deleteDoc(doc(db, MEDIA_COLLECTION, mediaItem.id))
    } catch (err) {
      setError(err?.message || 'Failed to delete file')
      logger.error('Delete error:', err)
    }
  }

  const handleSelect = (mediaItem) => {
    if (onSelectMedia) {
      onSelectMedia(mediaItem)
    }
  }

  // Filter and search media
  const filteredMedia = media.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesSearch
  })

  const getMediaIcon = (type) => {
    switch(type) {
      case 'image': return '🖼️'
      case 'video': return '🎬'
      case 'pdf': return '📄'
      case 'document': return '📝'
      default: return '📁'
    }
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ marginBottom: '8px' }}>Media Library</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>
          Manage images, videos, and documents for your articles
        </p>
      </div>

      {/* Upload Form */}
      <div style={{
        border: '1px solid var(--border-color)',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '24px',
        backgroundColor: 'var(--bg-secondary, #f9fafb)'
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Upload New Media</h3>
        <form onSubmit={handleUpload} style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="file"
              accept="image/*,video/*,.pdf,.doc,.docx"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              style={{ flex: 1 }}
              disabled={uploading}
            />
            {selectedFile && (
              <span style={{ fontSize: '0.9em', color: 'var(--text-secondary)' }}>
                {getMediaIcon(getFileType(selectedFile.type))} {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </span>
            )}
          </div>

          {uploadProgress > 0 && (
            <div style={{
              height: '4px',
              backgroundColor: '#e5e7eb',
              borderRadius: '2px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${uploadProgress}%`,
                backgroundColor: '#10b981',
                transition: 'width 0.3s ease'
              }} />
            </div>
          )}

          {error && <div style={{ color: '#ef4444', fontSize: '0.9em' }}>{error}</div>}

          <button
            type="submit"
            disabled={uploading || !selectedFile}
            style={{
              padding: '10px 20px',
              backgroundColor: uploading ? '#9ca3af' : '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: uploading ? 'not-allowed' : 'pointer',
              fontSize: '0.95em',
              fontWeight: '500'
            }}
          >
            {uploading ? 'Uploading...' : 'Upload Media'}
          </button>
        </form>
      </div>

      {/* Filter and Search */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <input
            type="text"
            placeholder="Search media..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '0.9em'
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'image', 'video', 'pdf', 'document'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: '8px 16px',
                backgroundColor: filterType === type ? '#2563eb' : 'white',
                color: filterType === type ? 'white' : '#374151',
                border: '1px solid var(--border-color)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85em',
                textTransform: 'capitalize'
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      <div style={{
        border: '1px solid var(--border-color)',
        padding: '20px',
        borderRadius: '8px',
        backgroundColor: 'white'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <h3 style={{ margin: 0 }}>
            {filterType === 'all' ? 'All Media' : `${filterType.charAt(0).toUpperCase() + filterType.slice(1)}s`}
            <span style={{ color: 'var(--text-secondary)', fontWeight: 'normal', marginLeft: '8px' }}>
              ({filteredMedia.length})
            </span>
          </h3>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Loading media...
          </div>
        ) : filteredMedia.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            {searchQuery || filterType !== 'all'
              ? 'No media found matching your filters'
              : 'No media uploaded yet. Upload your first file above!'}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {filteredMedia.map((item) => (
              <div
                key={item.id}
                onClick={() => selectionMode && handleSelect(item)}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  cursor: selectionMode ? 'pointer' : 'default',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  backgroundColor: 'white'
                }}
                onMouseEnter={(e) => {
                  if (selectionMode) {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectionMode) {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }
                }}
              >
                {/* Preview */}
                <div style={{
                  height: '150px',
                  backgroundColor: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <div style={{ fontSize: '48px' }}>
                      {getMediaIcon(item.type)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: '12px' }}>
                  <div style={{
                    fontSize: '0.9em',
                    fontWeight: '500',
                    marginBottom: '4px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {item.name}
                  </div>
                  <div style={{
                    fontSize: '0.75em',
                    color: 'var(--text-secondary)',
                    marginBottom: '8px'
                  }}>
                    {formatFileSize(item.size)} • {item.type}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        flex: 1,
                        padding: '6px',
                        textAlign: 'center',
                        backgroundColor: '#f3f4f6',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '0.8em',
                        cursor: 'pointer',
                        textDecoration: 'none',
                        color: '#374151'
                      }}
                    >
                      View
                    </a>
                    {!selectionMode && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(item)
                        }}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '0.8em',
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
