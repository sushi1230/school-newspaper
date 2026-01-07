/**
 * useArticles Hook - Refactored
 * React hook for article operations using the new service layer
 */

import { useEffect, useState } from 'react'
import {
  createArticle,
  getArticle,
  updateArticle,
  deleteArticle,
  subscribeToArticles,
  incrementArticleViews,
  updateArticleStatus,
  updateArticleWordCount,
  setArticleChecklistEnabled,
  updateArticleChecklist,
  toggleChecklistItem
} from '../lib/services/articleService'

export function useArticles() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)

    const unsubscribe = subscribeToArticles((fetchedArticles) => {
      setArticles(fetchedArticles)
      setLoading(false)
      setError('')
    })

    return () => unsubscribe()
  }, [])

  // Wrap service functions to handle errors
  const handleCreateArticle = async (articleData) => {
    try {
      return await createArticle(articleData)
    } catch (err) {
      setError(err.message || 'Failed to create article')
      throw err
    }
  }

  const handleUpdateArticle = async (id, updates) => {
    try {
      await updateArticle(id, updates)
    } catch (err) {
      setError(err.message || 'Failed to update article')
      throw err
    }
  }

  const handleDeleteArticle = async (id) => {
    try {
      await deleteArticle(id)
    } catch (err) {
      setError(err.message || 'Failed to delete article')
      throw err
    }
  }

  const handleIncrementViews = async (id) => {
    try {
      await incrementArticleViews(id)
    } catch (err) {
      console.error('Failed to increment views:', err)
    }
  }

  const handleSetStatus = async (id, status) => {
    try {
      await updateArticleStatus(id, status)
    } catch (err) {
      setError(err.message || 'Failed to update status')
      throw err
    }
  }

  const handleSetWordCount = async (id, wordCount) => {
    try {
      await updateArticleWordCount(id, wordCount)
    } catch (err) {
      setError(err.message || 'Failed to update word count')
      throw err
    }
  }

  const handleSetChecklistEnabled = async (id, enabled) => {
    try {
      await setArticleChecklistEnabled(id, enabled)
    } catch (err) {
      setError(err.message || 'Failed to toggle checklist')
      throw err
    }
  }

  const handleSetChecklist = async (id, items) => {
    try {
      await updateArticleChecklist(id, items)
    } catch (err) {
      setError(err.message || 'Failed to update checklist')
      throw err
    }
  }

  const handleToggleChecklistItem = async (id, index, done) => {
    try {
      await toggleChecklistItem(id, index, done)
    } catch (err) {
      setError(err.message || 'Failed to toggle checklist item')
      throw err
    }
  }

  return {
    articles,
    loading,
    error,
    createArticle: handleCreateArticle,
    updateArticle: handleUpdateArticle,
    removeArticle: handleDeleteArticle,
    incrementViews: handleIncrementViews,
    getArticle,
    setStatus: handleSetStatus,
    setWordCount: handleSetWordCount,
    setChecklistEnabled: handleSetChecklistEnabled,
    setChecklist: handleSetChecklist,
    toggleChecklistItem: handleToggleChecklistItem,
  }
}
