import { useState } from 'react'
import { storage, db } from '../firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { collection, addDoc } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import logger from '../utils/logger'

/**
 * VideoUpload - Upload videos to Firebase Storage
 * Supports MP4, WebM, and other video formats
 */
export default function VideoUpload({ onUploadComplete }) {
  const { user } = useAuth()
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [error, setError] = useState('')
  const [videoTitle, setVideoTitle] = useState('')
  const [videoDescription, setVideoDescription] = useState('')

  const MAX_VIDEO_SIZE = 100 * 1024 * 1024 // 100MB

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file')
      return
    }

    // Validate file size
    if (file.size > MAX_VIDEO_SIZE) {
      setError(`File size must be less than ${MAX_VIDEO_SIZE / (1024 * 1024)}MB`)
      return
    }

    setSelectedFile(file)
    setError('')
  }

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!selectedFile) {
      setError('Please select a video file')
      return
    }

    if (!videoTitle.trim()) {
      setError('Please enter a video title')
      return
    }

    if (!user) {
      setError('Please sign in to upload videos')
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
      const timestamp = Date.now()
      const fileName = `${timestamp}_${selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const storagePath = `videos/${fileName}`
      const storageRef = ref(storage, storagePath)

      // Upload video
      await uploadBytes(storageRef, selectedFile)
      const downloadURL = await getDownloadURL(storageRef)

      // Save metadata to Firestore
      const videoData = {
        title: videoTitle.trim(),
        description: videoDescription.trim(),
        url: downloadURL,
        storagePath: storagePath,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
        size: selectedFile.size,
        uploadedBy: user.uid,
        uploadedByEmail: user.email,
        uploadedAt: new Date(),
        views: 0
      }

      const docRef = await addDoc(collection(db, 'videos'), videoData)

      setUploadProgress(100)

      // Reset form
      setSelectedFile(null)
      setVideoTitle('')
      setVideoDescription('')

      // Callback with video data
      if (onUploadComplete) {
        onUploadComplete({ id: docRef.id, ...videoData })
      }

      setTimeout(() => setUploadProgress(0), 2000)
    } catch (err) {
      setError(err?.message || 'Failed to upload video')
      logger.error('Video upload error:', err)
    } finally {
      setUploading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div style={{
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '20px',
      backgroundColor: 'white'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Upload Video</h3>

      <form onSubmit={handleUpload} style={{ display: 'grid', gap: '16px' }}>
        {/* Video Title */}
        <div>
          <label style={{
            display: 'block',
            marginBottom: '6px',
            fontSize: '0.9em',
            fontWeight: '500',
            color: 'var(--text-primary)'
          }}>
            Video Title *
          </label>
          <input
            type="text"
            value={videoTitle}
            onChange={(e) => setVideoTitle(e.target.value)}
            placeholder="Enter video title"
            disabled={uploading}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '0.95em'
            }}
          />
        </div>

        {/* Video Description */}
        <div>
          <label style={{
            display: 'block',
            marginBottom: '6px',
            fontSize: '0.9em',
            fontWeight: '500',
            color: 'var(--text-primary)'
          }}>
            Description (optional)
          </label>
          <textarea
            value={videoDescription}
            onChange={(e) => setVideoDescription(e.target.value)}
            placeholder="Enter video description"
            disabled={uploading}
            rows={3}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '0.95em',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
        </div>

        {/* File Input */}
        <div>
          <label style={{
            display: 'block',
            marginBottom: '6px',
            fontSize: '0.9em',
            fontWeight: '500',
            color: 'var(--text-primary)'
          }}>
            Video File *
          </label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileSelect}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              fontSize: '0.9em'
            }}
          />
          {selectedFile && (
            <div style={{
              marginTop: '8px',
              fontSize: '0.85em',
              color: 'var(--text-secondary)'
            }}>
              Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
            </div>
          )}
          <div style={{
            marginTop: '6px',
            fontSize: '0.8em',
            color: 'var(--text-secondary)'
          }}>
            Maximum file size: {MAX_VIDEO_SIZE / (1024 * 1024)}MB. Supported formats: MP4, WebM, MOV
          </div>
        </div>

        {/* Upload Progress */}
        {uploadProgress > 0 && (
          <div>
            <div style={{
              height: '6px',
              backgroundColor: '#e5e7eb',
              borderRadius: '3px',
              overflow: 'hidden'
            }}>
              <div style={{
                height: '100%',
                width: `${uploadProgress}%`,
                backgroundColor: '#10b981',
                transition: 'width 0.3s ease'
              }} />
            </div>
            <div style={{
              marginTop: '6px',
              fontSize: '0.85em',
              color: 'var(--text-secondary)',
              textAlign: 'center'
            }}>
              {uploadProgress === 100 ? 'Upload complete!' : `Uploading... ${uploadProgress}%`}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '12px',
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '6px',
            color: '#991b1b',
            fontSize: '0.9em'
          }}>
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={uploading || !selectedFile || !videoTitle.trim()}
          style={{
            padding: '12px 24px',
            backgroundColor: uploading || !selectedFile || !videoTitle.trim() ? '#9ca3af' : '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: uploading || !selectedFile || !videoTitle.trim() ? 'not-allowed' : 'pointer',
            fontSize: '0.95em',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
        >
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>
      </form>
    </div>
  )
}
