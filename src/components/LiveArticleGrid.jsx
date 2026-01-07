import { useArticles } from '../hooks/useArticles'
import ArticleCard from './ArticleCard'

function LiveArticleGrid() {
  const { articles, loading, error } = useArticles()

  if (loading) return <section className="article-grid"><h2 className="section-title">Latest Stories</h2><p>Loading…</p></section>
  if (error) return <section className="article-grid"><h2 className="section-title">Latest Stories</h2><p style={{ color: 'crimson' }}>{error}</p></section>

  return (
    <section className="article-grid">
      <h2 className="section-title">Latest Stories</h2>
      <div className="grid">
        {articles.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  )
}

export default LiveArticleGrid
