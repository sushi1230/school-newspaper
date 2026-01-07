/**
 * usePageTracking Hook
 * Automatically tracks page views when component mounts
 */

import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { trackPageView } from '../lib/services/analyticsService'

export function usePageTracking(pageTitle, metadata = {}) {
  const location = useLocation()

  useEffect(() => {
    // Track page view
    trackPageView({
      path: location.pathname,
      title: pageTitle || document.title,
      ...metadata
    })
  }, [location.pathname, pageTitle, metadata])
}

/**
 * Track article view
 */
export function useArticleTracking(articleId, articleTitle) {
  const location = useLocation()

  useEffect(() => {
    if (articleId) {
      trackPageView({
        path: location.pathname,
        title: articleTitle,
        articleId,
        category: 'article'
      })
    }
  }, [location.pathname, articleId, articleTitle])
}
