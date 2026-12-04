import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, getDoc, setDoc, serverTimestamp, orderBy, query } from 'firebase/firestore'

function GraduationManager() {
  const [seniors, setSeniors] = useState([])
  const [gradDate, setGradDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', quote: '', plans: '', activities: '', photo: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [countdown, setCountdown] = useState(null)

  useEffect(() => { loadData() }, [])

  useEffect(() => {
    if (!gradDate) return
    const target = new Date(gradDate)
    const now = new Date()
    const diff = target - now
    if (diff > 0) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      setCountdown(days)
    }
  }, [gradDate])

  async function loadData() {
    setLoading(true)
    if (!db) { setSeniors([]); setLoading(false); return }
    try {
      const snap = await getDocs(query(collection(db, 'seniors'), orderBy('name')))
      setSeniors(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      // Load grad settings
      const settingsSnap = await getDoc(doc(db, 'settings', 'graduation'))
      if (settingsSnap.exists()) setGradDate(settingsSnap.data().gradDate || '')
    } catch { setSeniors([]) }
    setLoading(false)
  }

  async function saveGradDate() {
    if (!db) return
    await setDoc(doc(db, 'settings', 'graduation'), { gradDate }, { merge: true })
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Name is required.'); return }
    setSaving(true); setError(null)
    try {
      const data = {
        name: form.name.trim(),
        quote: form.quote.trim(),
        plans: form.plans.trim(),
        activities: form.activities.trim(),
        photo: form.photo.trim(),
        createdAt: serverTimestamp(),
      }
      if (db) {
        const ref = await addDoc(collection(db, 'seniors'), data)
        setSeniors(prev => [...prev, { id: ref.id, ...data }].sort((a, b) => a.name.localeCompare(b.name)))
      }
      setForm({ name: '', quote: '', plans: '', activities: '', photo: '' })
      setShowForm(false)
    } catch { setError('Failed to save.') }
    setSaving(false)
  }

  async function deleteSenior(id) {
    if (!db || !window.confirm('Remove this senior spotlight?')) return
    try {
      await deleteDoc(doc(db, 'seniors', id))
      setSeniors(prev => prev.filter(s => s.id !== id))
    } catch { setError('Failed to delete.') }
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h3 style={{ margin: '0 0 4px' }}>Graduation Manager</h3>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
          Manage senior spotlights and graduation coverage.
        </p>
      </div>

      {/* Countdown */}
      <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, backgroundColor: 'var(--bg-secondary)' }}>
        <h4 style={{ margin: '0 0 12px' }}>Graduation Countdown</h4>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Graduation Date</label>
            <input
              type="date"
              value={gradDate}
              onChange={e => setGradDate(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <button className="primary" style={{ fontSize: 13 }} onClick={saveGradDate}>Save Date</button>
          {countdown !== null && (
            <div style={{ textAlign: 'center', padding: '8px 20px', backgroundColor: 'var(--accent-color)', color: 'white', borderRadius: 8 }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{countdown}</div>
              <div style={{ fontSize: 12 }}>days to graduation</div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-color, #dc2626)', color: 'white', borderRadius: 6, fontSize: 14 }}>
          {error}
        </div>
      )}

      {/* Senior Spotlights */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <h4 style={{ margin: 0 }}>Senior Spotlights ({seniors.length})</h4>
        <button className="primary" onClick={() => setShowForm(s => !s)}>
          {showForm ? 'Cancel' : '+ Add Senior'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, backgroundColor: 'var(--bg-secondary)', display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full name" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Photo URL</label>
              <input value={form.photo} onChange={e => setForm(f => ({ ...f, photo: e.target.value }))} placeholder="https://…" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Senior Quote</label>
              <input value={form.quote} onChange={e => setForm(f => ({ ...f, quote: e.target.value }))} placeholder="A memorable quote" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Plans After Graduation</label>
              <input value={form.plans} onChange={e => setForm(f => ({ ...f, plans: e.target.value }))} placeholder="e.g. Attending OSU" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Activities & Clubs</label>
              <input value={form.activities} onChange={e => setForm(f => ({ ...f, activities: e.target.value }))} placeholder="e.g. Soccer, Drama Club" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving…' : 'Add Senior'}</button>
            <button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 20 }}>Loading…</p>
      ) : seniors.length === 0 ? (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
          No senior spotlights yet. Add one above.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {seniors.map(senior => (
            <div key={senior.id} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16, backgroundColor: 'var(--bg-secondary)' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
                {senior.photo ? (
                  <img src={senior.photo} alt={senior.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} onError={e => e.target.style.display = 'none'} />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'var(--accent-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 18, flexShrink: 0 }}>
                    {senior.name.charAt(0)}
                  </div>
                )}
                <div>
                  <strong>{senior.name}</strong>
                  {senior.plans && <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{senior.plans}</div>}
                </div>
              </div>
              {senior.quote && <p style={{ margin: '0 0 8px', fontStyle: 'italic', fontSize: 13, color: 'var(--text-secondary)' }}>"{senior.quote}"</p>}
              {senior.activities && <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)' }}>{senior.activities}</p>}
              <button style={{ fontSize: 12, padding: '4px 10px', backgroundColor: 'transparent', border: '1px solid var(--error-color, #dc2626)', color: 'var(--error-color, #dc2626)', borderRadius: 4, cursor: 'pointer' }} onClick={() => deleteSenior(senior.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default GraduationManager
