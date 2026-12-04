import { useState } from 'react'
import PropTypes from 'prop-types'
import { compressImage, validateImage, generateThumbnail, calculateSavings } from '../utils/imageOptimization'
import logger from '../utils/logger'
import { useToast } from '../context/ToastContext'

/**
 * ImageUploader - Component for uploading and compressing images
 * Features: validation, compression, thumbnail generation, preview
 */
function ImageUploader({
  onUpload,
  onError,
  maxSize = 20 * 1024 * 1024, // 20MB
  allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  compressOptions = {},
  showPreview = true,
  generateThumb = true,
}) {
  const { addToast } = useToast()
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState({ stage: '', percent: 0 })
  const [stats, setStats] = useState(null)

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate
    const validation = validateImage(file, { maxSize, allowedTypes })
    if (!validation.valid) {
      if (onError) onError(new Error(validation.error))
      addToast(validation.error, 'error')
      return
    }

    setUploading(true)
    setProgress({ stage: 'Validating...', percent: 10 })

    try {
      // Show preview
      if (showPreview) {
        const reader = new FileReader()
        reader.onload = (e) => setPreview(e.target.result)
        reader.readAsDataURL(file)
      }

      setProgress({ stage: 'Compressing image...', percent: 30 })

      // Compress image
      const compressedBlob = await compressImage(file, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.85,
        ...compressOptions,
      })

      // Calculate savings
      const savings = calculateSavings(file.size, compressedBlob.size)
      setStats(savings)

      setProgress({ stage: 'Creating thumbnail...', percent: 60 })

      // Generate thumbnail if requested
      let thumbnailBlob = null
      if (generateThumb) {
        thumbnailBlob = await generateThumbnail(file, 300)
      }

      setProgress({ stage: 'Finishing up...', percent: 90 })

      // Create File objects
      const compressedFile = new File([compressedBlob], file.name, {
        type: compressedBlob.type,
      })

      const thumbnailFile = thumbnailBlob
        ? new File([thumbnailBlob], `thumb_${file.name}`, {
            type: thumbnailBlob.type,
          })
        : null

      setProgress({ stage: 'Complete!', percent: 100 })

      // Call upload callback
      if (onUpload) {
        await onUpload({
          original: file,
          compressed: compressedFile,
          thumbnail: thumbnailFile,
          savings,
        })
      }
    } catch (error) {
      logger.error('Image upload error:', error)
      if (onError) onError(error)
      addToast('Failed to process image. Please try again.', 'error')
    } finally {
      setUploading(false)
      setTimeout(() => {
        setProgress({ stage: '', percent: 0 })
      }, 1000)
    }
  }

  return (
    <div className="image-uploader" style={{ width: '100%' }}>
      {/* Upload button */}
      <div style={{ marginBottom: '16px' }}>
        <label
          htmlFor="image-upload"
          style={{
            display: 'inline-block',
            padding: '12px 24px',
            backgroundColor: 'var(--accent-color, #6fba3c)',
            color: 'white',
            borderRadius: '6px',
            cursor: uploading ? 'not-allowed' : 'pointer',
            fontWeight: '600',
            transition: 'opacity 0.2s',
            opacity: uploading ? 0.6 : 1,
          }}
        >
          {uploading ? 'Processing...' : 'Choose Image'}
        </label>
        <input
          id="image-upload"
          type="file"
          accept={allowedTypes.join(',')}
          onChange={handleFileSelect}
          disabled={uploading}
          style={{ display: 'none' }}
          aria-label="Upload image file"
        />
      </div>

      {/* Progress bar */}
      {uploading && (
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              fontSize: '14px',
              color: 'var(--text-secondary, #666)',
              marginBottom: '8px',
            }}
          >
            {progress.stage}
          </div>
          <div
            style={{
              width: '100%',
              height: '8px',
              backgroundColor: 'var(--bg-secondary, #e0e0e0)',
              borderRadius: '4px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progress.percent}%`,
                height: '100%',
                backgroundColor: 'var(--accent-color, #6fba3c)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div
          style={{
            padding: '12px',
            backgroundColor: 'var(--bg-secondary, #f5f5f5)',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '14px',
          }}
        >
          <div style={{ marginBottom: '4px' }}>
            <strong>Original:</strong> {stats.originalSizeMB} MB
          </div>
          <div style={{ marginBottom: '4px' }}>
            <strong>Compressed:</strong> {stats.compressedSizeMB} MB
          </div>
          <div style={{ color: 'var(--success-color, #4caf50)' }}>
            <strong>Saved:</strong> {stats.percentage}% ({(stats.savings / (1024 * 1024)).toFixed(2)} MB)
          </div>
        </div>
      )}

      {/* Preview */}
      {showPreview && preview && (
        <div style={{ marginTop: '16px' }}>
          <div
            style={{
              fontSize: '14px',
              fontWeight: '600',
              marginBottom: '8px',
              color: 'var(--text-primary, #333)',
            }}
          >
            Preview:
          </div>
          <img
            src={preview}
            alt="Upload preview"
            style={{
              width: '100%',
              maxHeight: '400px',
              objectFit: 'contain',
              borderRadius: '8px',
              border: '1px solid var(--border-color, #e0e0e0)',
            }}
          />
        </div>
      )}
    </div>
  )
}

ImageUploader.propTypes = {
  onUpload: PropTypes.func.isRequired,
  onError: PropTypes.func,
  maxSize: PropTypes.number,
  allowedTypes: PropTypes.arrayOf(PropTypes.string),
  compressOptions: PropTypes.object,
  showPreview: PropTypes.bool,
  generateThumb: PropTypes.bool,
}

export default ImageUploader
