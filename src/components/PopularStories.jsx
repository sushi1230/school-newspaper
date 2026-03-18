import { Link } from 'react-router-dom'
import { articles } from '../mocks'

function PopularStories() {
  const list = [...articles].slice(0, 5)
  return (
    <aside className="popular-stories">
      <h3>Popular Stories</h3>
      <ol style={{ paddingLeft: 18, margin: 0 }}>
        {list.map((a, i) => (
          <li key={a.id} style={{ marginBottom: 8 }}>
            <span style={{ fontWeight: 700, color: 'var(--forest-deep)', marginRight: 8 }}>{i + 1}.</span>
            <Link to={`/article/${a.id}`}>{a.title}</Link>
          </li>
        ))}
      </ol>
    </aside>
  )
}

export default PopularStories
