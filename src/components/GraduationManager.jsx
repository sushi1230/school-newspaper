import { useState } from 'react'
import { db } from '../api/firebase'
import { collection, getDocs, writeBatch, doc, query, where } from 'firebase/firestore'
import { useArticles } from '../hooks/useArticles'

export default function GraduationManager() {
  const { articles } = useArticles()
  const [transferring, setTransferring] = useState(false)
  const [done, setDone] = useState(false)
  const [stats, setStats] = useState(null)
  const [selectedCycles, setSelectedCycles] = useState([])
  const [confirm, setConfirm] = useState(false)

  // Get unique cycles
  const cycles = [...new Set(articles.map(a => a.cycleNumber || 1))].sort((a, b) => a - b)

  function toggleCycle(c) {
    setSelectedCycles(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])
  }

  async function handleTransfer() {
    if (!db || selectedCycles.length === 0) return
    setTransferring(true)
    try {
      const batch = writeBatch(db)
      let articleCount = 0

      // Archive selected cycle articles
      for (const cycleNum of selectedCycles) {
        const cycleArticles = articles.filter(a => (a.cycleNumber || 1) === cycleNum)
        for (const article of cycleArticles) {
          batch.update(doc(db, 'articles', article.id), {
            archived: true,
            archivedAt: new Date(),
            archiveCycle: cycleNum,
          })
          articleCount++
        }
      }

      await batch.commit()

      // Mark staff with 'graduating' flag as alumni
      const staffSnap = await getDocs(query(collection(db, 'staff'), where('graduating', '==', true)))
      const staffBatch = writeBatch(db)
      staffSnap.docs.forEach(d => {
        staffBatch.update(d.ref, { isAlumni: true, graduating: false, alumniYear: new Date().getFullYear() })
      })
      await staffBatch.commit()

      setStats({ articles: articleCount, alumni: staffSnap.size, cycles: selectedCycles })
      setDone(true)
      setConfirm(false)
    } catch (e) {
      alert('Transfer failed: ' + e.message)
    } finally {
      setTransferring(false)
    }
  }

  if (done) {
    return (
      <div style={{ padding: 32, backgroundColor: '#dcfce7', border: '2px solid #86efac', borderRadius: 12, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
        <h3 style={{ margin: '0 0 8px', color: '#166534' }}>Graduation Transfer Complete!</h3>
        <p style={{ margin: '0 0 4px', color: '#166534', fontSize: 14 }}>
          {stats.articles} articles archived from cycles {stats.cycles.join(', ')}
        </p>
        <p style={{ margin: 0, color: '#166534', fontSize: 14 }}>
          {stats.alumni} staff members moved to alumni status
        </p>
        <button onClick={() => { setDone(false); setSelectedCycles([]); setStats(null) }} className="secondary" style={{ marginTop: 16, fontSize: 13 }}>
          Done
        </button>
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <h2 style={{ margin: 0, marginBottom: 4 }}>🎓 Graduation & Archive Transfer</h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
          Archive old articles and move graduating staff to alumni status.
        </p>
      </div>

      {/* Big Transfer Button Area */}
      <div style={{ padding: 32, border: '2px dashed var(--border-color)', borderRadius: 12, textAlign: 'center', backgroundColor: 'var(--bg-secondary)' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
        <h3 style={{ margin: '0 0 8px' }}>End of Year Transfer</h3>
        <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)', fontSize: 14, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto' }}>
          Select which cycles to archive, then transfer everything at once. Graduating staff (marked in Team tab) will move to alumni.
        </p>

        {/* Cycle picker */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 20 }}>
          {cycles.map(c => (
            <button
              key={c}
              onClick={() => toggleCycle(c)}
              style={{
                padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                border: `2px solid ${selectedCycles.includes(c) ? 'var(--accent-color)' : 'var(--border-color)'}`,
                backgroundColor: selectedCycles.includes(c) ? 'var(--accent-color)' : 'transparent',
                color: selectedCycles.includes(c) ? 'white' : 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              Cycle {c} ({articles.filter(a => (a.cycleNumber || 1) === c).length} articles)
            </button>
          ))}
          {cycles.length === 0 && <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No cycles found</span>}
        </div>

        {!confirm ? (
          <button
            onClick={() => setConfirm(true)}
            disabled={selectedCycles.length === 0}
            style={{
              padding: '14px 36px', fontSize: 16, fontWeight: 700, borderRadius: 8,
              backgroundColor: selectedCycles.length > 0 ? '#7c3aed' : 'var(--border-color)',
              color: 'white', border: 'none', cursor: selectedCycles.length > 0 ? 'pointer' : 'default',
              transition: 'all 0.15s',
            }}
          >
            🎓 Transfer Selected Cycles
          </button>
        ) : (
          <div style={{ display: 'grid', gap: 12, maxWidth: 400, margin: '0 auto' }}>
            <div style={{ padding: 16, backgroundColor: '#fef9c3', border: '1px solid #fde047', borderRadius: 8, fontSize: 14, color: '#854d0e' }}>
              ⚠️ This will archive <strong>{articles.filter(a => selectedCycles.includes(a.cycleNumber || 1)).length} articles</strong> from cycles {selectedCycles.join(', ')} and mark graduating staff as alumni. This cannot be undone easily.
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button onClick={() => setConfirm(false)} className="secondary" style={{ fontSize: 13 }}>Cancel</button>
              <button
                onClick={handleTransfer}
                disabled={transferring}
                style={{ padding: '10px 24px', fontSize: 14, fontWeight: 700, backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}
              >
                {transferring ? 'Transferring...' : '✅ Yes, Transfer Now'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Info about alumni marking */}
      <div style={{ padding: 16, backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
        <strong>How to mark staff as graduating:</strong> Go to the Team tab → edit a staff member → check the "Graduating this year" checkbox. They'll automatically become alumni when you run the transfer.
      </div>
    </div>
  )
}
