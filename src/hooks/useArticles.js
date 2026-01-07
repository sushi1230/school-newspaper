import { useEffect, useMemo, useState } from 'react'
import { db } from '../firebase'
import { addDoc, collection, deleteDoc, doc, getDoc, increment, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore'

const ARTICLES = 'articles'

export function useArticles() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db) {
      // No Firebase in dev; keep hooks functional with empty data.
      setArticles([])
      setLoading(false)
      setError('')
      return () => {}
    }
    const q = query(collection(db, ARTICLES), orderBy('publishedAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      const rows = []
      snap.forEach((d) => {
        rows.push({ id: d.id, ...d.data() })
      })
      setArticles(rows)
      setLoading(false)
      setError('')
    }, (err) => {
      setError(err?.message || 'Failed to load articles')
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function createArticle({ title, excerpt, image, category, authors = [], writers = [], editors = [], copyEditors = [], artists = [], driveDocUrl = '' }) {
    if (!db) return null
    const finalWriters = writers.length ? writers : authors
    const ref = await addDoc(collection(db, ARTICLES), {
      title,
      excerpt,
      image: image || '',
      category: category || 'General',
      writers: finalWriters,
      editors,
      copyEditors,
      artists,
      driveDocUrl,
      views: 0,
      status: 'Draft',
      wordCount: 0,
      checklistEnabled: false,
      checklist: [], // items: { label, done }
      createdAt: serverTimestamp(),
      publishedAt: serverTimestamp(),
    })
    return ref.id
  }

  async function updateArticle(id, updates) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { ...updates })
  }

  async function removeArticle(id) {
    if (!db) return
    await deleteDoc(doc(db, ARTICLES, id))
  }

  async function incrementViews(id) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { views: increment(1) })
  }

  async function getArticle(id) {
    if (!db) return null
    const d = await getDoc(doc(db, ARTICLES, id))
    return d.exists() ? { id: d.id, ...d.data() } : null
  }

  // Progress helpers
  async function setStatus(id, status) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { status })
  }

  async function setWordCount(id, wordCount) {
    if (!db) return
    const parsed = Number(wordCount) || 0
    await updateDoc(doc(db, ARTICLES, id), { wordCount: parsed })
  }

  async function setChecklistEnabled(id, enabled) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { checklistEnabled: !!enabled })
  }

  async function setChecklist(id, items) {
    if (!db) return
    await updateDoc(doc(db, ARTICLES, id), { checklist: items })
  }

  async function toggleChecklistItem(id, index, done) {
    if (!db) return
    const current = await getArticle(id)
    const items = Array.isArray(current?.checklist) ? [...current.checklist] : []
    if (items[index]) items[index] = { ...items[index], done }
    await setChecklist(id, items)
  }

  return {
    articles,
    loading,
    error,
    createArticle,
    updateArticle,
    removeArticle,
    incrementViews,
    getArticle,
    setStatus,
    setWordCount,
    setChecklistEnabled,
    setChecklist,
    toggleChecklistItem,
  }
}
