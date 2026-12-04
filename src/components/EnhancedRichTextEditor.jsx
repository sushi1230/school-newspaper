import { useState, useRef } from 'react'
import { storage } from '../firebase'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useAuth } from '../context/AuthContext'
import googleDocsService from '../services/googleDocsService'
import logger from '../utils/logger'
import { useToast } from '../context/ToastContext'

/**
 * EnhancedRichTextEditor - Professional rich text editor with image upload
 * Supports text formatting, images, links, and embedded media
 */
function EnhancedRichTextEditor({ value = '', onChange, placeholder = 'Enter text...' }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const editorRef = useRef(null)
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [showGoogleDocsDialog, setShowGoogleDocsDialog] = useState(false)
  const [googleDocsUrl, setGoogleDocsUrl] = useState('')
  const [creatingGoogleDoc, setCreatingGoogleDoc] = useState(false)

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
      addToast('Please select an image file', 'error')
      return
    }

    if (!user) {
      addToast('Please sign in to upload images', 'error')
      return
    }

    if (!storage) {
      addToast('Firebase not configured', 'error')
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
      logger.error('Image upload error:', err)
      addToast('Failed to upload image: ' + err.message, 'error')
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
      addToast('Please enter a URL', 'error')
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
      addToast('Invalid YouTube URL', 'error')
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

  // Create new Google Doc
  const createGoogleDoc = async () => {
    const title = prompt('Enter document title:')
    if (!title) return

    if (!user) {
      addToast('Please sign in to create Google Docs', 'error')
      return
    }

    setCreatingGoogleDoc(true)

    try {
      const { docId, link } = await googleDocsService.createArticleDoc(title)

      // Insert link to the Google Doc in the editor
      const linkElement = document.createElement('a')
      linkElement.href = link
      linkElement.textContent = `📄 ${title} (Google Doc)`
      linkElement.target = '_blank'
      linkElement.style.color = '#2563eb'
      linkElement.style.textDecoration = 'underline'
      linkElement.style.margin = '10px 0'
      linkElement.style.display = 'inline-block'

      if (editorRef.current) {
        editorRef.current.appendChild(document.createElement('br'))
        editorRef.current.appendChild(linkElement)
        editorRef.current.appendChild(document.createElement('br'))
        onChange(editorRef.current.innerHTML)
      }

      addToast(`Google Doc "${title}" created successfully!`, 'success')
      window.open(link, '_blank')
    } catch (err) {
      logger.error('Google Docs creation error:', err)
      addToast('Failed to create Google Doc: ' + err.message, 'error')
    } finally {
      setCreatingGoogleDoc(false)
    }
  }

  // Link existing Google Doc
  const linkGoogleDoc = () => {
    if (!googleDocsUrl.trim()) {
      addToast('Please enter a Google Docs URL', 'error')
      return
    }

    // Extract doc ID from URL
    const docIdMatch = googleDocsUrl.match(/\/document\/d\/([a-zA-Z0-9-_]+)/)
    if (!docIdMatch) {
      addToast('Invalid Google Docs URL', 'error')
      return
    }

    const docId = docIdMatch[1]
    const docLink = `https://docs.google.com/document/d/${docId}/edit`

    // Insert link to the Google Doc in the editor
    const linkElement = document.createElement('a')
    linkElement.href = docLink
    linkElement.textContent = '📄 Linked Google Doc'
    linkElement.target = '_blank'
    linkElement.style.color = '#2563eb'
    linkElement.style.textDecoration = 'underline'
    linkElement.style.margin = '10px 0'
    linkElement.style.display = 'inline-block'

    if (editorRef.current) {
      editorRef.current.appendChild(document.createElement('br'))
      editorRef.current.appendChild(linkElement)
      editorRef.current.appendChild(document.createElement('br'))
      onChange(editorRef.current.innerHTML)
    }

    setShowGoogleDocsDialog(false)
    setGoogleDocsUrl('')
  }

  const toolbarButtonStyle = {
    padding: '8px 12px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'white',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9em',
    fontWeight: '500',
    transition: 'background-color 0.2s',
    whiteSpace: 'nowrap'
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
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        {/* Text Formatting */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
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

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)', alignSelf: 'stretch' }} />

        {/* Headings */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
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

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)', alignSelf: 'stretch' }} />

        {/* Lists */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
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

        <div style={{ width: '1px', backgroundColor: 'var(--border-color)', alignSelf: 'stretch' }} />

        {/* Alignment */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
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
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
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
          <button
            onClick={() => setShowGoogleDocsDialog(true)}
            style={{
              ...toolbarButtonStyle,
              backgroundColor: '#4285f4',
              color: 'white',
              border: 'none'
            }}
            title="Link Google Docs"
          >
            📄 Google Docs
          </button>
          <button
            onClick={createGoogleDoc}
            style={{
              ...toolbarButtonStyle,
              backgroundColor: creatingGoogleDoc ? '#9ca3af' : '#34a853',
              color: 'white',
              border: 'none'
            }}
            disabled={creatingGoogleDoc}
            title="Create New Google Doc"
          >
            {creatingGoogleDoc ? '⏳' : '➕'} New Doc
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
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <input
            type="url"
            placeholder="Enter URL (https://...)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && insertLink()}
            style={{
              flex: '1 1 200px',
              minWidth: '200px',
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

      {/* Google Docs Dialog */}
      {showGoogleDocsDialog && (
        <div style={{
          padding: 12,
          backgroundColor: '#e8f0fe',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          <input
            type="url"
            placeholder="Paste Google Docs URL here..."
            value={googleDocsUrl}
            onChange={(e) => setGoogleDocsUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && linkGoogleDoc()}
            style={{
              flex: '1 1 200px',
              minWidth: '200px',
              padding: '8px',
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              fontSize: '0.9em'
            }}
            autoFocus
          />
          <button
            onClick={linkGoogleDoc}
            style={{
              ...toolbarButtonStyle,
              backgroundColor: '#4285f4',
              color: 'white',
              border: 'none'
            }}
          >
            Link Doc
          </button>
          <button
            onClick={() => {
              setShowGoogleDocsDialog(false)
              setGoogleDocsUrl('')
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
