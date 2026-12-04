import { useState, useCallback } from 'react'

const KEY = 'headlight-bookmarks'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] }
  catch { return [] }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(load)

  const save = (next) => {
    setBookmarks(next)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  const isBookmarked = useCallback((id) =>
    bookmarks.some(b => String(b.id) === String(id)),
  [bookmarks])

  const toggleBookmark = useCallback((article) => {
    setBookmarks(prev => {
      const exists = prev.some(b => String(b.id) === String(article.id))
      const next = exists
        ? prev.filter(b => String(b.id) !== String(article.id))
        : [...prev, {
            id: article.id,
            title: article.title,
            excerpt: article.excerpt,
            image: article.image,
            category: article.category,
            date: article.date,
            publishedAt: article.publishedAt,
            authors: article.authors || article.writers || [],
          }]
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const removeBookmark = useCallback((id) => {
    setBookmarks(prev => {
      const next = prev.filter(b => String(b.id) !== String(id))
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  return { bookmarks, isBookmarked, toggleBookmark, removeBookmark }
}
