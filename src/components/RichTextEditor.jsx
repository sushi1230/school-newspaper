import { useState, useRef } from 'react'
import logger from '../utils/logger'

function RichTextEditor({ value = '', onChange, placeholder = 'Enter text...' }) {
  const editorRef = useRef(null)
  const [selectedText, setSelectedText] = useState('')
  const [showToolbar, setShowToolbar] = useState(false)
  const [fontFamily, setFontFamily] = useState('Arial')
  const [fontSize, setFontSize] = useState('16')
  const [textColor, setTextColor] = useState('#000000')

  function handleTextSelection() {
    const selection = window.getSelection()
    if (selection.toString()) {
      setSelectedText(selection.toString())
      setShowToolbar(true)
    } else {
      setShowToolbar(false)
    }
  }

  function applyStyle(property, value) {
    const selection = window.getSelection()
    if (!selection.toString()) return

    const span = document.createElement('span')
    span.style[property] = value

    try {
      const range = selection.getRangeAt(0)
      const contents = range.extractContents()
      span.appendChild(contents)
      range.insertNode(span)

      // Update the onChange callback with the new HTML
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML)
      }
    } catch (err) {
      logger.error('Failed to apply style:', err)
    }
  }

  function applyFont(family) {
    setFontFamily(family)
    applyStyle('fontFamily', family)
  }

  function applyFontSize(size) {
    setFontSize(size)
    applyStyle('fontSize', `${size}px`)
  }

  function applyColor(color) {
    setTextColor(color)
    applyStyle('color', color)
  }

  return (
    <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden' }}>
      {/* Formatting Toolbar */}
      <div style={{
        display: 'flex',
        gap: 12,
        padding: 12,
        borderBottom: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-secondary)',
        flexWrap: 'wrap'
      }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: '0.9em' }}>Font:</label>
          <select
            value={fontFamily}
            onChange={(e) => applyFont(e.target.value)}
            style={{ padding: '6px 8px', borderRadius: 4 }}
          >
            <option>Arial</option>
            <option>Georgia</option>
            <option>Times New Roman</option>
            <option>Courier New</option>
            <option>Verdana</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: '0.9em' }}>Size:</label>
          <select
            value={fontSize}
            onChange={(e) => applyFontSize(e.target.value)}
            style={{ padding: '6px 8px', borderRadius: 4 }}
          >
            <option>12</option>
            <option>14</option>
            <option>16</option>
            <option>18</option>
            <option>20</option>
            <option>24</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: '0.9em' }}>Color:</label>
          <input
            type="color"
            value={textColor}
            onChange={(e) => applyColor(e.target.value)}
            style={{ width: 40, height: 36, cursor: 'pointer', border: '1px solid var(--border-color)', borderRadius: 4 }}
          />
        </div>

        {selectedText && (
          <div style={{ fontSize: '0.85em', color: 'var(--text-secondary)', marginLeft: 'auto', alignSelf: 'center' }}>
            Selected: {selectedText.substring(0, 30)}{selectedText.length > 30 ? '...' : ''}
          </div>
        )}
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={() => onChange(editorRef.current.innerHTML)}
        onMouseUp={handleTextSelection}
        onKeyUp={handleTextSelection}
        onTouchEnd={handleTextSelection}
        style={{
          padding: 16,
          minHeight: 200,
          fontSize: '16px',
          lineHeight: '1.6',
          outline: 'none',
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-color)',
          wordBreak: 'break-word'
        }}
        suppressContentEditableWarning
      >
        {!value && <span style={{ color: 'var(--text-secondary)' }}>{placeholder}</span>}
      </div>

      {/* HTML Output (for debugging) */}
      <div style={{
        padding: 12,
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-secondary)',
        fontSize: '0.8em',
        color: 'var(--text-secondary)',
        maxHeight: 100,
        overflowY: 'auto'
      }}>
        <details>
          <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>HTML Output</summary>
          <pre style={{ margin: '8px 0 0 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {value}
          </pre>
        </details>
      </div>
    </div>
  )
}

export default RichTextEditor
