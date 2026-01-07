import { useState, useEffect } from 'react'
import { useArticles } from '../hooks/useArticles'
import { useWorkflow } from '../hooks/useWorkflow'
import { useStaff } from '../hooks/useStaff'
import RichTextEditor from './RichTextEditor'

function ArticleAdmin() {
  const { articles, createArticle, updateArticle, removeArticle, setStatus, setWordCount, setChecklistEnabled, setChecklist } = useArticles()
  const { steps: workflowSteps, loading: workflowLoading } = useWorkflow()
  const { staff } = useStaff()
  const [draft, setDraft] = useState({ title: '', excerpt: '', image: '', category: 'General', writers: [], editors: [], copyEditors: [], artists: [], driveDocUrl: '' })
  const [saving, setSaving] = useState(false)
  const [draggedArticle, setDraggedArticle] = useState(null)
  const [sortedArticles, setSortedArticles] = useState(articles)
  const [sortOrder, setSortOrder] = useState('date') // 'date' or 'custom'
  const [editingArticleId, setEditingArticleId] = useState(null)
  const [editingContent, setEditingContent] = useState('')

  // Sync sorted articles with actual articles when they change
  useEffect(() => {
    setSortedArticles(articles)
  }, [articles])

  function openContentEditor(article) {
    setEditingArticleId(article.id)
    setEditingContent(article.excerpt || '')
  }

  async function saveContent() {
    if (editingArticleId) {
      await updateArticle(editingArticleId, { excerpt: editingContent })
      setEditingArticleId(null)
      setEditingContent('')
    }
  }

  function handleDragStart(article) {
    setDraggedArticle(article)
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  async function handleDrop(targetArticle) {
    if (!draggedArticle || draggedArticle.id === targetArticle.id) {
      setDraggedArticle(null)
      return
    }

    // Update the order in the sorted list
    const dragIndex = sortedArticles.findIndex(a => a.id === draggedArticle.id)
    const targetIndex = sortedArticles.findIndex(a => a.id === targetArticle.id)

    const newSorted = [...sortedArticles]
    newSorted.splice(dragIndex, 1)
    newSorted.splice(targetIndex, 0, draggedArticle)
    setSortedArticles(newSorted)
    setSortOrder('custom')
    setDraggedArticle(null)
  }

  async function handleCreate(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await createArticle({
        title: draft.title,
        excerpt: draft.excerpt,
        image: draft.image,
        category: draft.category,
        writers: draft.writers || [],
        editors: draft.editors || [],
        copyEditors: draft.copyEditors || [],
        artists: draft.artists || [],
        driveDocUrl: draft.driveDocUrl,
      })
      setDraft({ title: '', excerpt: '', image: '', category: 'General', writers: [], editors: [], copyEditors: [], artists: [], driveDocUrl: '' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section style={{ margin: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="section-title">Article Admin</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setSortOrder('date')}
            className={sortOrder === 'date' ? 'primary' : 'secondary'}
            style={{ fontSize: '0.9em' }}
          >
            Sort by Date
          </button>
          <button
            onClick={() => setSortOrder('custom')}
            className={sortOrder === 'custom' ? 'primary' : 'secondary'}
            style={{ fontSize: '0.9em' }}
          >
            Custom Order
          </button>
        </div>
      </div>
      <form onSubmit={handleCreate} style={{ display: 'grid', gap: 12, marginBottom: 16, border: '1px solid var(--border-color)', padding: 16, borderRadius: 8 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Article Title</label>
          <input placeholder="Title" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Excerpt (plain text)</label>
          <input placeholder="Brief description" value={draft.excerpt} onChange={e => setDraft({ ...draft, excerpt: e.target.value })} style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Image URL</label>
          <input placeholder="https://..." value={draft.image} onChange={e => setDraft({ ...draft, image: e.target.value })} style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Category</label>
            <input placeholder="Category" value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontWeight: 'bold' }}>Google Drive Doc URL</label>
            <input placeholder="Docs URL" value={draft.driveDocUrl} onChange={e => setDraft({ ...draft, driveDocUrl: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <label style={{ fontWeight: 'bold' }}>Article Team</label>

          {/* Writers */}
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: '0.9em', fontWeight: '600' }}>Writers</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 6 }}>
              {staff.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>No staff members yet</span>
              ) : (
                staff.map((person) => (
                  <label key={person.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={draft.writers && draft.writers.includes(person.name)}
                      onChange={(e) => {
                        const current = draft.writers || []
                        if (e.target.checked) {
                          setDraft({ ...draft, writers: [...current, person.name] })
                        } else {
                          setDraft({ ...draft, writers: current.filter(n => n !== person.name) })
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.9em' }}>{person.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Editors */}
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: '0.9em', fontWeight: '600' }}>Editors</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 6 }}>
              {staff.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>No staff members yet</span>
              ) : (
                staff.map((person) => (
                  <label key={person.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={draft.editors && draft.editors.includes(person.name)}
                      onChange={(e) => {
                        const current = draft.editors || []
                        if (e.target.checked) {
                          setDraft({ ...draft, editors: [...current, person.name] })
                        } else {
                          setDraft({ ...draft, editors: current.filter(n => n !== person.name) })
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.9em' }}>{person.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Copy Editors */}
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: '0.9em', fontWeight: '600' }}>Copy Editors</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 6 }}>
              {staff.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>No staff members yet</span>
              ) : (
                staff.map((person) => (
                  <label key={person.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={draft.copyEditors && draft.copyEditors.includes(person.name)}
                      onChange={(e) => {
                        const current = draft.copyEditors || []
                        if (e.target.checked) {
                          setDraft({ ...draft, copyEditors: [...current, person.name] })
                        } else {
                          setDraft({ ...draft, copyEditors: current.filter(n => n !== person.name) })
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.9em' }}>{person.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Artists */}
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: '0.9em', fontWeight: '600' }}>Artists</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 6 }}>
              {staff.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>No staff members yet</span>
              ) : (
                staff.map((person) => (
                  <label key={person.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={draft.artists && draft.artists.includes(person.name)}
                      onChange={(e) => {
                        const current = draft.artists || []
                        if (e.target.checked) {
                          setDraft({ ...draft, artists: [...current, person.name] })
                        } else {
                          setDraft({ ...draft, artists: current.filter(n => n !== person.name) })
                        }
                      }}
                    />
                    <span style={{ fontSize: '0.9em' }}>{person.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        </div>
        <button type="submit" disabled={saving} className="primary">{saving ? 'Saving…' : 'Create Article'}</button>
      </form>

      <div style={{ display: 'grid', gap: 12 }}>
        {(sortOrder === 'custom' ? sortedArticles : articles).map(a => (
          <div
            key={a.id}
            draggable
            onDragStart={() => handleDragStart(a)}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(a)}
            style={{
              border: '1px solid var(--border-color)',
              padding: 12,
              borderRadius: 6,
              cursor: 'grab',
              opacity: draggedArticle?.id === a.id ? 0.5 : 1,
              backgroundColor: draggedArticle?.id === a.id ? 'var(--bg-secondary)' : 'transparent',
              transition: 'all 0.2s ease'
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                <span style={{ cursor: 'grab', fontSize: '1.2em', color: 'var(--secondary-color)' }}>⋮⋮</span>
                <strong>{a.title}</strong>
              </div>
              <span>Views: {a.views || 0}</span>
            </div>
            <div style={{ fontSize: '0.9em', color: 'var(--secondary-color)' }}>
              {a.category} —
              {' '}Writers: {(a.writers || a.authors || []).join(', ')}
              {' | '}Editors: {(a.editors || []).join(', ')}
              {' | '}Copy: {(a.copyEditors || []).join(', ')}
              {' | '}Artists: {(a.artists || []).join(', ')}
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <a href={a.driveDocUrl} target="_blank" rel="noreferrer">Open Doc</a>
              <button onClick={() => openContentEditor(a)}>Edit Content</button>
              <button onClick={() => updateArticle(a.id, { title: a.title + ' (Edited)' })}>Quick Edit Title</button>
              <button onClick={() => removeArticle(a.id)} className="danger">Delete</button>
            </div>

            <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label>Status</label>
                <select
                  value={a.status || workflowSteps[0]}
                  onChange={(e) => setStatus(a.id, e.target.value)}
                  disabled={workflowLoading}
                >
                  {workflowSteps.map((step) => (
                    <option key={step} value={step}>
                      {step}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label>Word Count</label>
                <input type="number" value={a.wordCount || 0} onChange={(e) => setWordCount(a.id, e.target.value)} style={{ width: 120 }} />
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <label>
                  <input type="checkbox" checked={!!a.checklistEnabled} onChange={(e) => setChecklistEnabled(a.id, e.target.checked)} /> Use Checklist
                </label>
              </div>
              {a.checklistEnabled && (
                <ChecklistEditor article={a} onChange={(items) => setChecklist(a.id, items)} />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Content Editor Modal */}
      {editingArticleId && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 16
        }}>
          <div style={{
            backgroundColor: 'var(--bg-primary)',
            borderRadius: 8,
            padding: 24,
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}>
            <h2>Edit Article Content</h2>
            <RichTextEditor
              value={editingContent}
              onChange={setEditingContent}
              placeholder="Edit article excerpt with formatting..."
            />
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button
                onClick={() => setEditingArticleId(null)}
                className="secondary"
              >
                Cancel
              </button>
              <button
                onClick={saveContent}
                className="primary"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function ChecklistEditor({ article, onChange }) {
  const items = Array.isArray(article.checklist) ? article.checklist : []

  function updateLabel(i, label) {
    const next = items.map((it, idx) => idx === i ? { ...it, label } : it)
    onChange(next)
  }
  function toggle(i) {
    const next = items.map((it, idx) => idx === i ? { ...it, done: !it.done } : it)
    onChange(next)
  }
  function addItem() {
    onChange([...(items || []), { label: '', done: false }])
  }
  function removeItem(i) {
    onChange(items.filter((_, idx) => idx !== i))
  }

  return (
    <div style={{ border: '1px solid var(--border-color)', padding: 8, borderRadius: 6 }}>
      <div style={{ display: 'grid', gap: 6 }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input value={it.label} onChange={(e) => updateLabel(i, e.target.value)} placeholder={`Task ${i + 1}`} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={!!it.done} onChange={toggle.bind(null, i)} /> Done
            </label>
            <button className="danger" onClick={() => removeItem(i)}>Remove</button>
          </div>
        ))}
        <button onClick={addItem}>Add Checklist Item</button>
      </div>
    </div>
  )
}

export default ArticleAdmin
