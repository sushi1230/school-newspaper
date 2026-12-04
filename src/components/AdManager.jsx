import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp, orderBy, query } from 'firebase/firestore'

const POSITIONS = ['Banner (Top)', 'Sidebar', 'Inline (Mid-Article)', 'Footer Banner']

function AdManager() {
  const [ads, setAds] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', advertiser: '', imageUrl: '', linkUrl: '', position: '', startDate: '', endDate: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => { loadAds() }, [])

  async function loadAds() {
    setLoading(true)
    if (!db) { setAds([]); setLoading(false); return }
    try {
      const snap = await getDocs(query(collection(db, 'ads'), orderBy('createdAt', 'desc')))
      setAds(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch { setAds([]) }
    setLoading(false)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.title.trim()) { setError('Ad title is required.'); return }
    setSaving(true); setError(null)
    try {
      const data = {
        title: form.title.trim(),
        advertiser: form.advertiser.trim(),
        imageUrl: form.imageUrl.trim(),
        linkUrl: form.linkUrl.trim(),
        position: form.position || POSITIONS[0],
        startDate: form.startDate,
        endDate: form.endDate,
        active: true,
        impressions: 0,
        createdAt: serverTimestamp(),
      }
      if (db) {
        const ref = await addDoc(collection(db, 'ads'), data)
        setAds(prev => [{ id: ref.id, ...data, createdAt: new Date().toISOString() }, ...prev])
      }
      setForm({ title: '', advertiser: '', imageUrl: '', linkUrl: '', position: '', startDate: '', endDate: '' })
      setShowForm(false)
    } catch { setError('Failed to create ad.') }
    setSaving(false)
  }

  async function toggleActive(ad) {
    if (!db) return
    try {
      await updateDoc(doc(db, 'ads', ad.id), { active: !ad.active })
      setAds(prev => prev.map(a => a.id === ad.id ? { ...a, active: !a.active } : a))
    } catch { setError('Failed to update.') }
  }

  async function deleteAd(id) {
    if (!db) return
    if (!window.confirm('Delete this ad?')) return
    try {
      await deleteDoc(doc(db, 'ads', id))
      setAds(prev => prev.filter(a => a.id !== id))
    } catch { setError('Failed to delete.') }
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Ad Manager</h3>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
            Manage sponsorships and advertisements across the site.
          </p>
        </div>
        <button className="primary" onClick={() => setShowForm(s => !s)}>
          {showForm ? 'Cancel' : '+ New Ad'}
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-color, #dc2626)', color: 'white', borderRadius: 6, fontSize: 14 }}>
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, backgroundColor: 'var(--bg-secondary)', display: 'grid', gap: 14 }}>
          <h4 style={{ margin: 0 }}>New Advertisement</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Ad Title *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Spring Sale Banner" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Advertiser</label>
              <input value={form.advertiser} onChange={e => setForm(f => ({ ...f, advertiser: e.target.value }))} placeholder="Business or sponsor name" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Image URL</label>
              <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://…" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Click-Through URL</label>
              <input value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))} placeholder="https://…" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Position</label>
              <select value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))} style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Start</label>
                <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>End</label>
                <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving…' : 'Create Ad'}</button>
            <button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 32 }}>Loading…</p>
      ) : ads.length === 0 ? (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
          No ads yet. Create your first one above.
        </div>
      ) : (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden' }}>
          {ads.map((ad, i) => (
            <div key={ad.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
              padding: '14px 20px', flexWrap: 'wrap',
              borderBottom: i < ads.length - 1 ? '1px solid var(--border-color)' : 'none',
              opacity: ad.active ? 1 : 0.5,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {ad.imageUrl && (
                  <img src={ad.imageUrl} alt={ad.title} style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--border-color)' }} onError={e => e.target.style.display = 'none'} />
                )}
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 2 }}>{ad.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {ad.advertiser && <span style={{ marginRight: 10 }}>{ad.advertiser}</span>}
                    <span style={{ marginRight: 10 }}>{ad.position}</span>
                    {ad.endDate && <span>Ends {ad.endDate}</span>}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: ad.active ? 'var(--success-color)' : 'var(--text-secondary)', fontWeight: 600 }}>
                  {ad.active ? 'Active' : 'Paused'}
                </span>
                <button className="secondary" style={{ fontSize: 12, padding: '5px 10px' }} onClick={() => toggleActive(ad)}>
                  {ad.active ? 'Pause' : 'Activate'}
                </button>
                <button style={{ fontSize: 12, padding: '5px 10px', backgroundColor: 'transparent', border: '1px solid var(--error-color, #dc2626)', color: 'var(--error-color, #dc2626)', borderRadius: 4, cursor: 'pointer' }} onClick={() => deleteAd(ad.id)}>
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

export default AdManager
