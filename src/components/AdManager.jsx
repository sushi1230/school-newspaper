import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore'

export const AD_PLACEMENTS = ['homepage-top', 'homepage-sidebar', 'article-bottom', 'article-sidebar']

export default function AdManager() {
  const [ads, setAds] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ title: '', imageUrl: '', linkUrl: '', placement: 'homepage-top', active: true })
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (!db) { setLoading(false); return }
    const unsub = onSnapshot(collection(db, 'ads'), snap => {
      setAds(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return () => unsub()
  }, [])

  async function handleSave(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      await addDoc(collection(db, 'ads'), { ...form, createdAt: serverTimestamp() })
      setForm({ title: '', imageUrl: '', linkUrl: '', placement: 'homepage-top', active: true })
      setShowForm(false)
    } catch (e) {
      alert('Failed to save ad')
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(ad) {
    await updateDoc(doc(db, 'ads', ad.id), { active: !ad.active })
  }

  async function removeAd(id) {
    if (!confirm('Delete this ad?')) return
    await deleteDoc(doc(db, 'ads', id))
  }

  if (loading) return <div style={{ textAlign: 'center', padding: 40 }}><div className="loading" style={{ margin: '0 auto' }} /></div>

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, marginBottom: 4 }}>📢 Advertising</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>{ads.filter(a => a.active).length} active ads</p>
        </div>
        <button onClick={() => setShowForm(s => !s)} className="primary" style={{ fontSize: 13, padding: '8px 16px' }}>
          {showForm ? 'Cancel' : '+ New Ad'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} style={{ padding: 20, border: '1px solid var(--border-color)', borderRadius: 8, backgroundColor: 'var(--bg-secondary)', display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0 }}>New Advertisement</h3>
          <input required placeholder="Advertiser / Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14 }} />
          <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
            style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14 }} />
          <input placeholder="Link URL (optional)" value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))}
            style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14 }} />
          <select value={form.placement} onChange={e => setForm(f => ({ ...f, placement: e.target.value }))}
            style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 14 }}>
            {AD_PLACEMENTS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button type="submit" disabled={saving} className="primary" style={{ fontSize: 13 }}>
            {saving ? 'Saving...' : 'Save Ad'}
          </button>
        </form>
      )}

      {ads.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', border: '2px dashed var(--border-color)', borderRadius: 8, color: 'var(--text-secondary)' }}>
          No ads yet. Create one above.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {ads.map(ad => (
            <div key={ad.id} style={{ padding: '14px 16px', border: '1px solid var(--border-color)', borderRadius: 8, backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{ad.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Placement: <strong>{ad.placement}</strong>
                  {ad.linkUrl && <> · <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-color)' }}>Link</a></>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 999, backgroundColor: ad.active ? '#dcfce7' : '#f3f4f6', color: ad.active ? '#166534' : '#6b7280', fontWeight: 600 }}>
                  {ad.active ? 'Active' : 'Paused'}
                </span>
                <button onClick={() => toggleActive(ad)} className="secondary" style={{ fontSize: 12, padding: '4px 10px' }}>
                  {ad.active ? 'Pause' : 'Activate'}
                </button>
                <button onClick={() => removeAd(ad.id)} className="secondary" style={{ fontSize: 12, padding: '4px 10px', color: '#ef4444', borderColor: '#ef4444' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
