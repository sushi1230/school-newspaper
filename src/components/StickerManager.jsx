import { useState, useEffect } from 'react'
import { db, storage } from '../firebase'
import { collection, addDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

const STICKERS_COLLECTION = 'stickers'

function StickerManager() {
  const [stickers, setStickers] = useState([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [stickerName, setStickerName] = useState('')
  const [loading, setLoading] = useState(true)

  // Load stickers from Firestore
  useEffect(() => {
    if (!db) {
      setLoading(false)
      return () => {}
    }

    const unsubscribe = onSnapshot(collection(db, STICKERS_COLLECTION), (snapshot) => {
      const stickerList = []
      snapshot.forEach((doc) => {
        stickerList.push({ id: doc.id, ...doc.data() })
      })
      setStickers(stickerList)
      setLoading(false)
    }, (err) => {
      setError(err?.message || 'Failed to load stickers')
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  async function handleUpload(e) {
    e.preventDefault()
    if (!selectedFile || !stickerName.trim()) {
      setError('Please select a file and enter a name')
      return
    }

    if (!storage || !db) {
      setError('Firebase not configured')
      return
    }

    setUploading(true)
    setError('')

    try {
      // Upload to Firebase Storage instead of base64
      const timestamp = Date.now()
      const fileName = `${timestamp}_${selectedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
      const storagePath = `public/stickers/${fileName}`
      const storageRef = ref(storage, storagePath)

      await uploadBytes(storageRef, selectedFile)
      const downloadURL = await getDownloadURL(storageRef)

      await addDoc(collection(db, STICKERS_COLLECTION), {
        name: stickerName,
        url: downloadURL,
        storagePath: storagePath,
        mimeType: selectedFile.type,
        size: selectedFile.size,
        uploadedAt: new Date(),
      })

      setStickerName('')
      setSelectedFile(null)
      setUploading(false)
    } catch (err) {
      setError(err?.message || 'Failed to upload sticker')
      setUploading(false)
    }
  }

  async function handleDelete(stickerId) {
    if (!db || !storage) return
    try {
      const sticker = stickers.find(s => s.id === stickerId)
      if (sticker && sticker.storagePath) {
        // Delete from Storage first
        const storageRef = ref(storage, sticker.storagePath)
        await deleteObject(storageRef)
      }
      // Then delete from Firestore
      await deleteDoc(doc(db, STICKERS_COLLECTION, stickerId))
    } catch (err) {
      setError(err?.message || 'Failed to delete sticker')
    }
  }

  return (
    <div style={{ marginTop: 20 }}>
      <h3>Sticker Manager</h3>

      {/* Upload Form */}
      <div style={{ border: '1px solid var(--border-color)', padding: 16, borderRadius: 8, marginBottom: 20 }}>
        <h4>Upload New Sticker</h4>
        <form onSubmit={handleUpload} style={{ display: 'grid', gap: 12 }}>
          <input
            type="text"
            placeholder="Sticker name (e.g., 'Holiday Snowflake')"
            value={stickerName}
            onChange={(e) => setStickerName(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              style={{ flex: 1 }}
            />
            {selectedFile && <span style={{ fontSize: '0.9em' }}>Selected: {selectedFile.name}</span>}
          </div>
          {error && <div style={{ color: '#ef4444', fontSize: '0.9em' }}>{error}</div>}
          <button type="submit" disabled={uploading} className="primary">
            {uploading ? 'Uploading...' : 'Upload Sticker'}
          </button>
        </form>
      </div>

      {/* Stickers Gallery */}
      <div style={{ border: '1px solid var(--border-color)', padding: 16, borderRadius: 8 }}>
        <h4>Available Stickers ({stickers.length})</h4>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-secondary)' }}>
            Loading stickers...
          </div>
        ) : stickers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-secondary)' }}>
            No stickers uploaded yet. Add one above!
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: 12
          }}>
            {stickers.map((sticker) => (
              <div
                key={sticker.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: 12,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  alignItems: 'center'
                }}
              >
                {(sticker.url || sticker.data) && (
                  <img
                    src={sticker.url || sticker.data}
                    alt={sticker.name}
                    style={{
                      maxWidth: '80px',
                      maxHeight: '80px',
                      objectFit: 'contain'
                    }}
                  />
                )}
                <div style={{ fontSize: '0.85em', fontWeight: 'bold', wordBreak: 'break-word' }}>
                  {sticker.name}
                </div>
                <button
                  onClick={() => handleDelete(sticker.id)}
                  className="danger"
                  style={{ fontSize: '0.8em', padding: '4px 8px' }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default StickerManager
