import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, addDoc, getDocs, updateDoc, doc, serverTimestamp, orderBy, query } from 'firebase/firestore'

function CycleManager() {
  const [cycles, setCycles] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '', theme: '' })
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => { loadCycles() }, [])

  async function loadCycles() {
    setLoading(true)
    if (!db) { setCycles([]); setLoading(false); return }
    try {
      const snap = await getDocs(query(collection(db, 'cycles'), orderBy('createdAt', 'desc')))
      setCycles(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch { setCycles([]) }
    setLoading(false)
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!form.name.trim()) { setError('Issue name is required.'); return }
    setSaving(true); setError(null)
    try {
      const data = {
        name: form.name.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        theme: form.theme.trim(),
        status: 'planning',
        createdAt: serverTimestamp(),
      }
      if (db) {
        const ref = await addDoc(collection(db, 'cycles'), data)
        setCycles(prev => [{ id: ref.id, ...data, createdAt: new Date().toISOString() }, ...prev])
      } else {
        setCycles(prev => [{ id: 'local-' + Date.now(), ...data }, ...prev])
      }
      setForm({ name: '', startDate: '', endDate: '', theme: '' })
      setShowForm(false)
    } catch { setError('Failed to create issue.') }
    setSaving(false)
  }

  async function setActive(cycle) {
    if (!db) return
    try {
      // Mark all as inactive, then set this one active
      await Promise.all(cycles.map(c =>
        updateDoc(doc(db, 'cycles', c.id), { status: c.id === cycle.id ? 'active' : (c.status === 'active' ? 'planning' : c.status) })
      ))
      setCycles(prev => prev.map(c => ({ ...c, status: c.id === cycle.id ? 'active' : (c.status === 'active' ? 'planning' : c.status) })))
    } catch { setError('Failed to update status.') }
  }

  async function archive(cycle) {
    if (!db) return
    try {
      await updateDoc(doc(db, 'cycles', cycle.id), { status: 'archived' })
      setCycles(prev => prev.map(c => c.id === cycle.id ? { ...c, status: 'archived' } : c))
    } catch { setError('Failed to archive.') }
  }

  const statusColor = { active: 'var(--success-color)', planning: 'var(--warning-color)', archived: 'var(--text-secondary)' }
  const statusLabel = { active: 'Active', planning: 'Planning', archived: 'Archived' }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0 }}>Publication Cycles</h3>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
            Manage newspaper issues and editions.
          </p>
        </div>
        <button className="primary" onClick={() => setShowForm(s => !s)}>
          {showForm ? 'Cancel' : '+ New Issue'}
        </button>
      </div>

      {error && (
        <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-color, #dc2626)', color: 'white', borderRadius: 6, fontSize: 14 }}>
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, backgroundColor: 'var(--bg-secondary)', display: 'grid', gap: 14 }}>
          <h4 style={{ margin: 0 }}>New Issue</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Issue Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Volume 12, Issue 3" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Theme</label>
              <input value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))} placeholder="e.g. Spring Sports Special" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="primary" disabled={saving}>{saving ? 'Creating…' : 'Create Issue'}</button>
            <button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 32 }}>Loading…</p>
      ) : cycles.length === 0 ? (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
          No issues yet. Create your first one above.
        </div>
      ) : (
        <div style={{ border: '1px solid var(--border-color)', borderRadius: 8, overflow: 'hidden' }}>
          {cycles.map((cycle, i) => (
            <div key={cycle.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
              padding: '14px 20px', flexWrap: 'wrap',
              borderBottom: i < cycles.length - 1 ? '1px solid var(--border-color)' : 'none',
              backgroundColor: cycle.status === 'active' ? 'rgba(34,197,94,0.05)' : 'transparent',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <strong>{cycle.name}</strong>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 12, backgroundColor: statusColor[cycle.status] || 'var(--text-secondary)', color: 'white', fontWeight: 700 }}>
                    {statusLabel[cycle.status] || cycle.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {cycle.theme && <span style={{ marginRight: 12 }}>{cycle.theme}</span>}
                  {cycle.startDate && cycle.endDate && <span>{cycle.startDate} → {cycle.endDate}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {cycle.status !== 'active' && cycle.status !== 'archived' && (
                  <button className="primary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => setActive(cycle)}>
                    Set Active
                  </button>
                )}
                {cycle.status !== 'archived' && (
                  <button className="secondary" style={{ fontSize: 12, padding: '6px 12px' }} onClick={() => archive(cycle)}>
                    Archive
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CycleManager
