import { useState, useRef } from 'react'
import { storage } from '../firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useAuth } from '../context/AuthContext'

/**
 * EnhancedRichTextEditor - Professional rich text editor with image upload
 * Supports text formatting, images, links, and embedded media
 */
function EnhancedRichTextEditor({ value = '', onChange, placeholder = 'Enter text...' }) {
  const { user } = useAuth()
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  // Apply formatting commands
  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value)
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML)
    }
  }

  // Insert image from file upload
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    if (!user) {
      alert('Please sign in to upload images')
      return
    }

    if (!storage) {
      alert('Firebase not configured')
      return
    }

    setUploading(true)

    try {
      const timestamp = Date.now()
      const fileName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const storagePath = `public/images/${fileName}`
      const storageRef = ref(storage, storagePath)

      await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(storageRef)

      // Insert image into editor
      const img = document.createElement('img')
      img.src = downloadURL
      img.style.maxWidth = '100%'
      img.style.height = 'auto'
      img.style.margin = '10px 0'
      img.alt = file.name

      if (editorRef.current) {
        editorRef.current.appendChild(img)
        onChange(editorRef.current.innerHTML)
      }
    } catch (err) {
      console.error('Image upload error:', err)
      alert('Failed to upload image: ' + err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Insert link
  const insertLink = () => {
    if (!linkUrl.trim()) {
      alert('Please enter a URL')
      return
    }

    execCommand('createLink', linkUrl)
    setShowLinkDialog(false)
    setLinkUrl('')
  }

  // Insert YouTube embed
  const insertYouTubeEmbed = () => {
    const url = prompt('Enter YouTube URL:')
    if (!url) return

    const videoId = url.match(/(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=)([^#&?]*)/)
    if (!videoId || !videoId[1]) {
      alert('Invalid YouTube URL')
      return
    }

    const iframe = document.createElement('div')
    iframe.innerHTML = `
      <div style="position: relative; padding-bottom: 56.25%; height: 0; margin: 16px 0;">
        <iframe
          style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
          src="https://www.youtube.com/embed/${videoId[1]}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    `

    if (editorRef.current) {
      editorRef.current.appendChild(iframe.firstElementChild)
      onChange(editorRef.current.innerHTML)
    }
  }

  const toolbarButtonStyle = {
    padding: '8px 12px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9em',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  }

  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden' }}>
      {/* Formatting Toolbar */}
      <div style={{
        display: 'flex',
        gap: 8,
        padding: 12,
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: '#f9fafb',
        flexWrap: 'wrap'
      }}>
        {/* Text Formatting */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => execCommand('bold')}
            style={toolbarButtonStyle}
            title="Bold (Ctrl+B)"
          >
            <strong>B</strong>
          </button>
          <button
            onClick={() => execCommand('italic')}
            style={toolbarButtonStyle}
            title="Italic (Ctrl+I)"
          >
            <em>I</em>
          </button>
          <button
            onClick={() => execCommand('underline')}
            style={toolbarButtonStyle}
            title="Underline (Ctrl+U)"
          >
            <u>U</u>
          </button>
        </div>

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }} />

        {/* Headings */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => execCommand('formatBlock', 'h1')}
            style={toolbarButtonStyle}
            title="Heading 1"
          >
            H1
          </button>
          <button
            onClick={() => execCommand('formatBlock', 'h2')}
            style={toolbarButtonStyle}
            title="Heading 2"
          >
            H2
          </button>
          <button
            onClick={() => execCommand('formatBlock', 'h3')}
            style={toolbarButtonStyle}
            title="Heading 3"
          >
            H3
          </button>
          <button
            onClick={() => execCommand('formatBlock', 'p')}
            style={toolbarButtonStyle}
            title="Paragraph"
          >
            P
          </button>
        </div>

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }} />

        {/* Lists */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => execCommand('insertUnorderedList')}
            style={toolbarButtonStyle}
            title="Bullet List"
          >
            • List
          </button>
          <button
            onClick={() => execCommand('insertOrderedList')}
            style={toolbarButtonStyle}
            title="Numbered List"
          >
            1. List
          </button>
        </div>

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }} />

        {/* Alignment */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => execCommand('justifyLeft')}
            style={toolbarButtonStyle}
            title="Align Left"
          >
            ⬅
          </button>
          <button
            onClick={() => execCommand('justifyCenter')}
            style={toolbarButtonStyle}
            title="Align Center"
          >
            ↔
          </button>
          <button
            onClick={() => execCommand('justifyRight')}
            style={toolbarButtonStyle}
            title="Align Right"
          >
            ➡
          </button>
        </div>

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }} />

        {/* Media */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              ...toolbarButtonStyle,
              backgroundColor: uploading ? '#9ca3af' : 'white'
            }}
            disabled={uploading}
            title="Insert Image"
          >
            {uploading ? '⏳' : '🖼️'} Image
          </button>
          <button
            onClick={() => setShowLinkDialog(true)}
            style={toolbarButtonStyle}
            title="Insert Link"
          >
            🔗 Link
          </button>
          <button
            onClick={insertYouTubeEmbed}
            style={toolbarButtonStyle}
            title="Insert YouTube Video"
          >
            ▶️ Video
          </button>
        </div>

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)' }} />

        {/* Clear Formatting */}
        <button
          onClick={() => execCommand('removeFormat')}
          style={toolbarButtonStyle}
          title="Clear Formatting"
        >
          🧹 Clear
        </button>
      </div>

      {/* Link Dialog */}
      {showLinkDialog && (
        <div style={{
          padding: 12,
          backgroundColor: '#f0f9ff',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          gap: 8,
          alignItems: 'center'
        }}>
          <input
            type="url"
            placeholder="Enter URL (https://...)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && insertLink()}
            style={{
              flex: 1,
              padding: '8px',
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              fontSize: '0.9em'
            }}
            autoFocus
          />
          <button
            onClick={insertLink}
            style={{
              ...toolbarButtonStyle,
              backgroundColor: '#2563eb',
              color: 'white',
              border: 'none'
            }}
          >
            Insert
          </button>
          <button
            onClick={() => {
              setShowLinkDialog(false)
              setLinkUrl('')
            }}
            style={toolbarButtonStyle}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: 'none' }}
      />

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={() => onChange(editorRef.current.innerHTML)}
        dangerouslySetInnerHTML={{ __html: value }}
        style={{
          padding: 16,
          minHeight: 300,
          fontSize: '16px',
          lineHeight: '1.6',
          outline: 'none',
          backgroundColor: 'white',
          color: '#1f2937',
          wordBreak: 'break-word',
          overflowY: 'auto',
          maxHeight: '600px'
        }}
        suppressContentEditableWarning
      />

      {/* Character Count */}
      <div style={{
        padding: '8px 12px',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: '#f9fafb',
        fontSize: '0.8em',
        color: 'var(--text-secondary)',
        textAlign: 'right'
      }}>
        {editorRef.current?.textContent?.length || 0} characters
      </div>
    </div>
  )
}

export default EnhancedRichTextEditor
