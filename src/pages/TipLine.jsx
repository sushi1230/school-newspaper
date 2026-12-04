import { useState, useEffect } from 'react'
import { db } from '../api/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

const CATEGORIES = ['News', 'Sports', 'Features', 'Arts & Entertainment', 'Opinion', 'Student Life', 'Other']

function TipLine() {
  const [form, setForm] = useState({ name: '', contact: '', category: '', description: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    document.title = 'Submit a Tip — The Headlight'
  }, [])

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.description.trim()) { setError('Please describe your tip.'); return }
    setSubmitting(true)
    setError(null)
    try {
      if (db) {
        await addDoc(collection(db, 'tips'), {
          name: form.name.trim() || 'Anonymous',
          contact: form.contact.trim(),
          category: form.category || 'Other',
          message: form.description.trim(),
          status: 'new',
          submitted_at: serverTimestamp(),
        })
      }
      setSubmitted(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <main className="main-content">
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✓</div>
          <h1 style={{ marginBottom: 8 }}>Tip Received</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 24 }}>
            Thank you for reaching out. Our editors will review your tip and follow up if needed.
          </p>
          <button className="secondary" onClick={() => { setForm({ name: '', contact: '', category: '', description: '' }); setSubmitted(false) }}>
            Submit Another Tip
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="main-content">
      <div style={{ maxWidth: 640, margin: '0 auto', padding: 'var(--space-xl) var(--container-padding)' }}>
        <h1 style={{ marginBottom: 8 }}>Submit a Tip</h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)', lineHeight: 1.6 }}>
          Have a story idea or know something our reporters should investigate? We want to hear from you.
          Tips can be submitted anonymously — your identity is never required.
        </p>

        <div style={{
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 8,
          padding: 'var(--space-lg)',
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 20 }}>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 14 }}>
                  Your Name <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>(optional)</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Anonymous"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 14 }}>
                  Contact <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>(optional)</span>
                </label>
                <input
                  type="text"
                  value={form.contact}
                  onChange={e => set('contact', e.target.value)}
                  placeholder="Email or phone"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 14 }}>
                Category
              </label>
              <select
                value={form.category}
                onChange={e => set('category', e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14, backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              >
                <option value="">Select a category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 14 }}>
                Describe Your Tip <span style={{ color: 'var(--accent-color)' }}>*</span>
              </label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Tell us what you know, who's involved, and any relevant details…"
                rows={6}
                style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border-color)', fontSize: 14, fontFamily: 'inherit', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              />
            </div>

            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: 'var(--error-color, #dc2626)', color: 'white', borderRadius: 6, fontSize: 14 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="submit" className="primary" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Tip'}
              </button>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Your tip is confidential and handled by editors only.
              </span>
            </div>
          </form>
        </div>

        <div style={{ marginTop: 24, padding: '16px 20px', backgroundColor: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text-primary)' }}>Prefer to reach us directly?</strong><br />
          Email: <strong>theheadlight@ibw.pps.net</strong><br />
          You can also speak with any staff member listed on our <a href="/staff" style={{ color: 'var(--accent-color)' }}>Staff page</a>.
        </div>
      </div>
    </main>
  )
}

export default TipLine
