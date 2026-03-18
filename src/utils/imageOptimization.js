/**
 * Image Optimization Utilities
 * Handles image compression, resizing, and format conversion
 */

/**
 * Compress an image file before upload
 * @param {File} file - The image file to compress
 * @param {Object} options - Compression options
 * @returns {Promise<Blob>} - Compressed image blob
 */
export async function compressImage(file, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.85,
    format = 'image/jpeg',
  } = options

  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        // Calculate new dimensions while maintaining aspect ratio
        let { width, height } = img
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        if (height > maxHeight) {
          width = (width * maxHeight) / height
          height = maxHeight
        }

        // Create canvas and draw resized image
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')

        // Use better image smoothing
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'

        ctx.drawImage(img, 0, 0, width, height)

        // Convert canvas to blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('Failed to create blob'))
            }
          },
          format,
          quality
        )
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = e.target.result
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Generate a thumbnail from an image file
 * @param {File} file - The image file
 * @param {number} size - Thumbnail size (width/height in pixels)
 * @returns {Promise<Blob>} - Thumbnail blob
 */
export async function generateThumbnail(file, size = 300) {
  return compressImage(file, {
    maxWidth: size,
    maxHeight: size,
    quality: 0.8,
    format: 'image/jpeg',
  })
}

/**
 * Validate image file before upload
 * @param {File} file - The file to validate
 * @param {Object} options - Validation options
 * @returns {Object} - { valid: boolean, error?: string }
 */
export function validateImage(file, options = {}) {
  const {
    maxSize = 20 * 1024 * 1024, // 20MB default
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  } = options

  if (!file) {
    return { valid: false, error: 'No file provided' }
  }

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
    }
  }

  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1)
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxSizeMB}MB`,
    }
  }

  return { valid: true }
}

/**
 * Get image dimensions from file
 * @param {File} file - The image file
 * @returns {Promise<Object>} - { width, height }
 */
export async function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()

      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
        })
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = e.target.result
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Convert image to WebP format (if supported)
 * @param {File} file - The image file
 * @param {number} quality - WebP quality (0-1)
 * @returns {Promise<Blob>} - WebP blob
 */
export async function convertToWebP(file, quality = 0.85) {
  // Check if browser supports WebP
  const canvas = document.createElement('canvas')
  const supportsWebP = canvas.toDataURL('image/webp').startsWith('data:image/webp')

  if (!supportsWebP) {
    // Fall back to JPEG if WebP not supported
    return compressImage(file, { format: 'image/jpeg', quality })
  }

  return compressImage(file, { format: 'image/webp', quality })
}

/**
 * Create a responsive image srcset string
 * @param {string} baseUrl - Base URL of the image
 * @param {Array<number>} widths - Array of widths to generate
 * @returns {string} - srcset string
 */
export function generateSrcSet(baseUrl, widths = [320, 640, 1024, 1920]) {
  return widths
    .map((width) => `${baseUrl}?w=${width} ${width}w`)
    .join(', ')
}

/**
 * Generate sizes attribute for responsive images
 * @param {Object} breakpoints - Breakpoint configuration
 * @returns {string} - sizes string
 */
export function generateSizes(breakpoints = {}) {
  const defaults = {
    mobile: { max: 640, size: '100vw' },
    tablet: { max: 1024, size: '50vw' },
    desktop: { size: '33vw' },
  }

  const config = { ...defaults, ...breakpoints }

  const sizes = []

  if (config.mobile) {
    sizes.push(`(max-width: ${config.mobile.max}px) ${config.mobile.size}`)
  }

  if (config.tablet) {
    sizes.push(`(max-width: ${config.tablet.max}px) ${config.tablet.size}`)
  }

  sizes.push(config.desktop.size)

  return sizes.join(', ')
}

/**
 * Lazy load images with Intersection Observer
 * @param {HTMLImageElement} img - Image element
 * @param {string} src - Image source URL
 * @param {Object} options - Observer options
 */
export function lazyLoadImage(img, src, options = {}) {
  const {
    rootMargin = '50px',
    threshold = 0.01,
  } = options

  // Check if Intersection Observer is supported
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          img.src = src
          img.classList.remove('lazy')
          img.classList.add('lazy-loaded')
          observer.disconnect()
        }
      })
    }, { rootMargin, threshold })

    observer.observe(img)
  } else {
    // Fallback for browsers without Intersection Observer
    img.src = src
  }
}

/**
 * Preload critical images
 * @param {Array<string>} urls - Array of image URLs to preload
 */
export function preloadImages(urls) {
  urls.forEach((url) => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.href = url
    document.head.appendChild(link)
  })
}

/**
 * Get optimal image format based on browser support
 * @returns {string} - Preferred image format
 */
export function getOptimalImageFormat() {
  // Check for AVIF support
  const avifCanvas = document.createElement('canvas')
  if (avifCanvas.toDataURL('image/avif').startsWith('data:image/avif')) {
    return 'avif'
  }

  // Check for WebP support
  const webpCanvas = document.createElement('canvas')
  if (webpCanvas.toDataURL('image/webp').startsWith('data:image/webp')) {
    return 'webp'
  }

  // Fallback to JPEG
  return 'jpeg'
}

/**
 * Calculate image file size reduction
 * @param {number} originalSize - Original file size in bytes
 * @param {number} compressedSize - Compressed file size in bytes
 * @returns {Object} - { savings: number, percentage: number }
 */
export function calculateSavings(originalSize, compressedSize) {
  const savings = originalSize - compressedSize
  const percentage = ((savings / originalSize) * 100).toFixed(1)

  return {
    savings,
    percentage: parseFloat(percentage),
    originalSizeMB: (originalSize / (1024 * 1024)).toFixed(2),
    compressedSizeMB: (compressedSize / (1024 * 1024)).toFixed(2),
  }
}

export default {
  compressImage,
  generateThumbnail,
  validateImage,
  getImageDimensions,
  convertToWebP,
  generateSrcSet,
  generateSizes,
  lazyLoadImage,
  preloadImages,
  getOptimalImageFormat,
  calculateSavings,
}
