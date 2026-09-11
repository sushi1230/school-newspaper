import { useState } from 'react'
import { storage } from '../firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useAuth } from '../context/AuthContext'
import logger from '../utils/logger'

/**
 * DocumentAttachment - Upload and display PDF and document attachments
 * Supports PDF, DOC, DOCX, TXT, and other document formats
 */
export default function DocumentAttachment({ onUploadComplete, existingAttachments = [] }) {
  const { user } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase()
    switch(ext) {
      case 'pdf': return '📄'
      case 'doc':
      case 'docx': return '📝'
      case 'xls':
      case 'xlsx': return '📊'
      case 'ppt':
      case 'pptx': return '📽️'
      case 'txt': return '📃'
      case 'zip':
      case 'rar': return '🗜️'
      default: return '📁'
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      setError(`File size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB`)
      return
    }

    if (!user) {
      setError('Please sign in to upload documents')
      return
    }

    if (!storage) {
      setError('Firebase not configured')
      return
    }

    setUploading(true)
    setError('')

    try {
      const timestamp = Date.now()
      const fileName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const storagePath = `public/documents/${fileName}`
      const storageRef = ref(storage, storagePath)

      await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(storageRef)

      const attachmentData = {
        name: file.name,
        fileName: fileName,
        url: downloadURL,
        storagePath: storagePath,
        size: file.size,
        mimeType: file.type,
        uploadedAt: new Date()
      }

      if (onUploadComplete) {
        onUploadComplete(attachmentData)
      }

      e.target.value = '' // Reset input
    } catch (err) {
      setError(err?.message || 'Failed to upload document')
      logger.error('Document upload error:', err)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '16px',
      backgroundColor: 'white'
    }}>
      <h4 style={{ marginTop: 0, marginBottom: '12px' }}>Document Attachments</h4>

      {/* Upload Button */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'inline-block',
          padding: '10px 20px',
          backgroundColor: uploading ? '#9ca3af' : '#2563eb',
          color: 'white',
          borderRadius: '6px',
          cursor: uploading ? 'not-allowed' : 'pointer',
          fontSize: '0.9em',
          fontWeight: '500'
        }}>
          {uploading ? '⏳ Uploading...' : '📎 Attach Document'}
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.zip,.rar"
            onChange={handleFileUpload}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </label>
        <div style={{
          marginTop: '6px',
          fontSize: '0.8em',
          color: 'var(--text-secondary)'
        }}>
          Supported: PDF, Word, Excel, PowerPoint, Text, Zip (Max {MAX_FILE_SIZE / (1024 * 1024)}MB)
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          padding: '10px',
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '6px',
          color: '#991b1b',
          fontSize: '0.9em',
          marginBottom: '12px'
        }}>
          {error}
        </div>
      )}

      {/* Existing Attachments */}
      {existingAttachments.length > 0 && (
        <div>
          <div style={{
            fontSize: '0.9em',
            fontWeight: '500',
            marginBottom: '8px',
            color: 'var(--text-primary)'
          }}>
            Attached Files ({existingAttachments.length})
          </div>
          <div style={{ display: 'grid', gap: '8px' }}>
            {existingAttachments.map((attachment, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  backgroundColor: '#f9fafb',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px'
                }}
              >
                <div style={{ fontSize: '24px' }}>
                  {getFileIcon(attachment.name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.9em', fontWeight: '500' }}>
                    {attachment.name}
                  </div>
                  <div style={{ fontSize: '0.75em', color: 'var(--text-secondary)' }}>
                    {attachment.size ? formatFileSize(attachment.size) : 'Unknown size'}
                  </div>
                </div>
                <a
                  href={attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#2563eb',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '0.85em',
                    fontWeight: '500'
                  }}
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * DocumentViewer - Display document attachment in article
 */
export function DocumentViewer({ attachment }) {
  if (!attachment) return null

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase()
    switch(ext) {
      case 'pdf': return '📄'
      case 'doc':
      case 'docx': return '📝'
      case 'xls':
      case 'xlsx': return '📊'
      case 'ppt':
      case 'pptx': return '📽️'
      case 'txt': return '📃'
      case 'zip':
      case 'rar': return '🗜️'
      default: return '📁'
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div style={{
      margin: '20px 0',
      padding: '16px',
      backgroundColor: '#f9fafb',
      border: '2px dashed var(--border-color)',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    }}>
      <div style={{ fontSize: '48px' }}>
        {getFileIcon(attachment.name)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '1.1em',
          fontWeight: '600',
          marginBottom: '4px',
          color: 'var(--text-primary)'
        }}>
          {attachment.name}
        </div>
        <div style={{
          fontSize: '0.9em',
          color: 'var(--text-secondary)'
        }}>
          {formatFileSize(attachment.size)}
        </div>
      </div>
      <a
        href={attachment.url}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          padding: '12px 24px',
          backgroundColor: '#2563eb',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '6px',
          fontSize: '0.95em',
          fontWeight: '500',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        📥 Download
      </a>
    </div>
  )
}
