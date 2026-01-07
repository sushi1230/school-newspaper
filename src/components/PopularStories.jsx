import { articles } from '../data/mockArticles'

function PopularStories() {
  const list = [...articles].slice(0, 5)
  return (
    <aside className="popular-stories" style={{ margin: '20px 0', padding: 16, border: '1px solid var(--border-color)', borderRadius: 8, background: 'var(--light-gray)' }}>
      <h3 style={{ marginBottom: 10 }}>Popular Stories</h3>
      <ol style={{ paddingLeft: 18, margin: 0 }}>
        {list.map((a) => (
          <li key={a.id} style={{ marginBottom: 8 }}>
            <a href={`/article/${a.id}`}>{a.title}</a>
          </li>
        ))}
      </ol>
    </aside>
  )
}

export default PopularStories


