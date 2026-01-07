/**
 * Article Service
 * Business logic for article operations
 */

import {
  addDocument,
  getDocument,
  updateDocument,
  deleteDocument,
  subscribeToCollection,
  incrementField
} from '../../api/firebase/firestore'
import { COLLECTIONS, ARTICLE_STATUS } from '../models/constants'

/**
 * Create a new article
 */
export const createArticle = async (articleData) => {
  const {
    title,
    excerpt = '',
    content = '',
    image = '',
    category = 'General',
    authors = [],
    writers = [],
    editors = [],
    copyEditors = [],
    artists = [],
    driveDocUrl = ''
  } = articleData

  const finalWriters = writers.length ? writers : authors

  const article = {
    title,
    excerpt,
    content,
    image,
    category,
    writers: finalWriters,
    editors,
    copyEditors,
    artists,
    driveDocUrl,
    views: 0,
    status: ARTICLE_STATUS.DRAFT,
    wordCount: 0,
    checklistEnabled: false,
    checklist: [],
    publishedAt: new Date()
  }

  return await addDocument(COLLECTIONS.ARTICLES, article)
}

/**
 * Get an article by ID
 */
export const getArticle = async (id) => {
  return await getDocument(COLLECTIONS.ARTICLES, id)
}

/**
 * Update an article
 */
export const updateArticle = async (id, updates) => {
  return await updateDocument(COLLECTIONS.ARTICLES, id, updates)
}

/**
 * Delete an article
 */
export const deleteArticle = async (id) => {
  return await deleteDocument(COLLECTIONS.ARTICLES, id)
}

/**
 * Subscribe to all articles
 */
export const subscribeToArticles = (callback) => {
  return subscribeToCollection(
    COLLECTIONS.ARTICLES,
    callback,
    { orderByField: 'publishedAt', orderDirection: 'desc' }
  )
}

/**
 * Increment article views
 */
export const incrementArticleViews = async (id) => {
  return await incrementField(COLLECTIONS.ARTICLES, id, 'views', 1)
}

/**
 * Update article status
 */
export const updateArticleStatus = async (id, status) => {
  return await updateDocument(COLLECTIONS.ARTICLES, id, { status })
}

/**
 * Update article word count
 */
export const updateArticleWordCount = async (id, wordCount) => {
  const parsed = Number(wordCount) || 0
  return await updateDocument(COLLECTIONS.ARTICLES, id, { wordCount: parsed })
}

/**
 * Enable/disable article checklist
 */
export const setArticleChecklistEnabled = async (id, enabled) => {
  return await updateDocument(COLLECTIONS.ARTICLES, id, { checklistEnabled: !!enabled })
}

/**
 * Update article checklist
 */
export const updateArticleChecklist = async (id, checklist) => {
  return await updateDocument(COLLECTIONS.ARTICLES, id, { checklist })
}

/**
 * Toggle a checklist item
 */
export const toggleChecklistItem = async (id, index, done) => {
  const article = await getArticle(id)
  if (!article) return

  const items = Array.isArray(article.checklist) ? [...article.checklist] : []
  if (items[index]) {
    items[index] = { ...items[index], done }
    await updateArticleChecklist(id, items)
  }
}

/**
 * Get articles by category
 */
export const getArticlesByCategory = (category, callback) => {
  return subscribeToCollection(
    COLLECTIONS.ARTICLES,
    callback,
    {
      orderByField: 'publishedAt',
      orderDirection: 'desc',
      whereConditions: [['category', '==', category]]
    }
  )
}

/**
 * Get articles by status
 */
export const getArticlesByStatus = (status, callback) => {
  return subscribeToCollection(
    COLLECTIONS.ARTICLES,
    callback,
    {
      orderByField: 'publishedAt',
      orderDirection: 'desc',
      whereConditions: [['status', '==', status]]
    }
  )
}

/**
 * Calculate article progress
 */
export const calculateArticleProgress = (article) => {
  if (!article.checklistEnabled || !article.checklist || article.checklist.length === 0) {
    return 0
  }

  const completedItems = article.checklist.filter(item => item.done).length
  return Math.round((completedItems / article.checklist.length) * 100)
}
