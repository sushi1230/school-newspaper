import { useEffect, useState } from 'react'
import { auth, storage, signInWithGoogle, signOutUser } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useArticles } from '../hooks/useArticles'

export default function SubmitContent() {
  const [user, setUser] = useState(null)
  const [file, setFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedUrl, setUploadedUrl] = useState('')
  const [error, setError] = useState('')

  const { createArticle } = useArticles()

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [category, setCategory] = useState('General')
  const [authors, setAuthors] = useState('')
  const [writers, setWriters] = useState('')
  const [editors, setEditors] = useState('')
  const [copyEditors, setCopyEditors] = useState('')
  const [artists, setArtists] = useState('')
  const [driveDocUrl, setDriveDocUrl] = useState('')
  const [useUploadAsImage, setUseUploadAsImage] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u))
    return () => unsub()
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    setError('')
    setUploadedUrl('')
    if (!user) {
      setError('Please sign in first.')
      return
    }
    if (!title.trim()) {
      setError('Please enter a title.')
      return
    }
    try {
      setIsUploading(true)
      let uploaded = ''
      if (file) {
        const path = `submissions/${user.uid}/${Date.now()}_${file.name}`
        const storageRef = ref(storage, path)
        await uploadBytes(storageRef, file)
        uploaded = await getDownloadURL(storageRef)
        setUploadedUrl(uploaded)
      }

      const imageUrl = useUploadAsImage ? uploaded : ''
      const authorList = authors.split(',').map(s => s.trim()).filter(Boolean)
      const writerList = writers.split(',').map(s => s.trim()).filter(Boolean)
      const editorList = editors.split(',').map(s => s.trim()).filter(Boolean)
      const copyEditorList = copyEditors.split(',').map(s => s.trim()).filter(Boolean)
      const artistList = artists.split(',').map(s => s.trim()).filter(Boolean)

      await createArticle({
        title: title.trim(),
        excerpt: excerpt.trim(),
        image: imageUrl,
        category: category.trim() || 'General',
        authors: authorList,
        writers: writerList,
        editors: editorList,
        copyEditors: copyEditorList,
        artists: artistList,
        driveDocUrl: driveDocUrl.trim(),
      })

      // Clear form (keep signed-in state)
      setTitle('')
      setExcerpt('')
      setCategory('General')
      setAuthors('')
      setWriters('')
      setEditors('')
      setCopyEditors('')
      setArtists('')
      setDriveDocUrl('')
      setFile(null)
    } catch (err) {
      setError(err?.message || 'Upload or post failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <section style={{ padding: '1rem', borderTop: '1px solid var(--border-color)' }} role="region" aria-label="Submit content form">
      <h2>Submit Content</h2>
      {!user ? (
        <button onClick={signInWithGoogle} aria-label="Sign in with Google to submit content">Sign in with Google</button>
      ) : (
        <div style={{ marginBottom: '0.75rem' }}>
          <span>Signed in as {user.email}</span>
          <button style={{ marginLeft: '0.75rem' }} onClick={signOutUser} aria-label="Sign out of your account">Sign out</button>
        </div>
      )}

      <form onSubmit={handleUpload} style={{ display: 'grid', gap: 8 }} aria-label="Article submission form">
        <input
          type="text"
          placeholder="Article title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Article title"
          required
        />
        <input
          type="text"
          placeholder="Short excerpt"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          aria-label="Article excerpt"
        />
        <input
          type="text"
          placeholder="Category (e.g., News, Sports)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Article category"
        />
        <input
          type="text"
          placeholder="Authors (comma-separated, legacy)"
          value={authors}
          onChange={(e) => setAuthors(e.target.value)}
          aria-label="Article authors, comma-separated"
        />
        <input
          type="text"
          placeholder="Writers (comma-separated)"
          value={writers}
          onChange={(e) => setWriters(e.target.value)}
          aria-label="Article writers, comma-separated"
        />
        <input
          type="text"
          placeholder="Editors (comma-separated)"
          value={editors}
          onChange={(e) => setEditors(e.target.value)}
          aria-label="Article editors, comma-separated"
        />
        <input
          type="text"
          placeholder="Copy Editors (comma-separated)"
          value={copyEditors}
          onChange={(e) => setCopyEditors(e.target.value)}
          aria-label="Copy editors, comma-separated"
        />
        <input
          type="text"
          placeholder="Artists (comma-separated)"
          value={artists}
          onChange={(e) => setArtists(e.target.value)}
        />
        <input
          type="url"
          placeholder="Google Doc URL (optional)"
          value={driveDocUrl}
          onChange={(e) => setDriveDocUrl(e.target.value)}
        />

        <div style={{ display: 'grid', gap: 8 }}>
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={useUploadAsImage}
              onChange={(e) => setUseUploadAsImage(e.target.checked)}
            />
            Use uploaded file as article image
          </label>
        </div>

        <button type="submit" disabled={isUploading}>Post{isUploading ? '…' : ''}</button>
      </form>

      {error && <p style={{ color: 'var(--error-color)' }}>{error}</p>}
      {uploadedUrl && (
        <p>
          Uploaded file: <a href={uploadedUrl} target="_blank" rel="noreferrer">Open</a>
        </p>
      )}
      <p style={{ marginTop: '0.75rem', fontSize: '0.9rem' }}>
        Note: Configure Firebase Storage and Firestore security rules appropriately.
      </p>
    </section>
  )
}


