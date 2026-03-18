/**
 * Mock Data Index
 * Central export point for all mock data
 */

export { featuredArticle, articles } from './articles'
export { mockAssignments } from './assignments'
export * as mockAuth from './auth'

// Helper to check if app is using mock data
export const isUsingMockData = !import.meta.env.VITE_FIREBASE_API_KEY || import.meta.env.VITE_USE_MOCK_DATA === 'true'
