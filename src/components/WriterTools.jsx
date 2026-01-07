import { useEffect, useState } from 'react'
import { useArticles } from '../hooks/useArticles'

function WriterTools({ articleId }) {
  const { getArticle, setStatus, setWordCount, setChecklistEnabled, setChecklist } = useArticles()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const a = await getArticle(articleId)
      if (mounted) {
        setArticle(a)
        setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [articleId, getArticle])

  if (loading) return <div>Loading…</div>
  if (!article) return <div>Not found.</div>

  const items = Array.isArray(article.checklist) ? article.checklist : []

  return (
    <section style={{ border: '1px solid var(--border-color)', padding: 12, borderRadius: 6 }}>
      <h3>Writer Tools</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>Status</label>
          <select value={article.status || 'Draft'} onChange={async (e) => {
            await setStatus(articleId, e.target.value)
            setArticle({ ...article, status: e.target.value })
          }}>
            <option>Draft</option>
            <option>In Progress</option>
            <option>Editing</option>
            <option>Ready to Publish</option>
            <option>Published</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>Word Count</label>
          <input
            type="number"
            value={article.wordCount || 0}
            onChange={async (e) => {
              await setWordCount(articleId, e.target.value)
              setArticle({ ...article, wordCount: Number(e.target.value) || 0 })
            }}
            style={{ width: 140 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label>
            <input
              type="checkbox"
              checked={!!article.checklistEnabled}
              onChange={async (e) => {
                await setChecklistEnabled(articleId, e.target.checked)
                setArticle({ ...article, checklistEnabled: e.target.checked })
              }}
            /> Use Checklist
          </label>
        </div>

        {article.checklistEnabled && (
          <div style={{ border: '1px solid var(--border-color)', padding: 8, borderRadius: 6 }}>
            <div style={{ display: 'grid', gap: 6 }}>
              {items.map((it, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    value={it.label}
                    onChange={async (e) => {
                      const next = items.map((x, idx) => idx === i ? { ...x, label: e.target.value } : x)
                      await setChecklist(articleId, next)
                      setArticle({ ...article, checklist: next })
                    }}
                    placeholder={`Task ${i + 1}`}
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input
                      type="checkbox"
                      checked={!!it.done}
                      onChange={async () => {
                        const next = items.map((x, idx) => idx === i ? { ...x, done: !x.done } : x)
                        await setChecklist(articleId, next)
                        setArticle({ ...article, checklist: next })
                      }}
                    /> Done
                  </label>
                  <button className="danger" onClick={async () => {
                    const next = items.filter((_, idx) => idx !== i)
                    await setChecklist(articleId, next)
                    setArticle({ ...article, checklist: next })
                  }}>Remove</button>
                </div>
              ))}
              <button onClick={async () => {
                const next = [...items, { label: '', done: false }]
                await setChecklist(articleId, next)
                setArticle({ ...article, checklist: next })
              }}>Add Checklist Item</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default WriterTools
