import { useParams, Link } from 'react-router-dom'
import { articles } from '../data/mockArticles'

function slugify(s) {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

function Category() {
  const { slug } = useParams()
  const list = articles.filter(a => slugify(a.category) === slug)
  const title = slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
  return (
    <main className="main-content">
      <h1>{title}</h1>
      {list.length === 0 ? <p>No articles yet.</p> : (
        <ul>
          {list.map(a => (
            <li key={a.id}><Link to={`/article/${a.id}`}>{a.title}</Link></li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default Category


