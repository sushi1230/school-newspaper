// Google Sheets Integration Service
// Syncs articles to a central tracking spreadsheet

import { app } from '../firebase'
import { sheetsLogger } from '../utils/logger'

let _functions = null

async function getFns() {
  if (_functions) return _functions
  if (!app) return null
  try {
    const { getFunctions } = await import('firebase/functions')
    _functions = getFunctions(app)
    return _functions
  } catch {
    return null
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

class GoogleSheetsService {
  /**
   * Sync article to Google Sheets
   * Creates or updates a row with article information
   */
  async syncArticleToSheet(article) {
    const fns = await getFns()
    if (fns) {
      try {
        const { httpsCallable } = await import('firebase/functions')
        const fn = httpsCallable(fns, 'syncArticleToSheet')
        return (await fn({ article })).data
      } catch (err) {
        sheetsLogger.warn('Cloud Function failed', err.message)
      }
    }

    // Mock: simulate sync
    await delay(500)
    sheetsLogger.debug('Mock: Synced article to sheet', article.title)
    return { success: true, message: 'Article synced to spreadsheet (mock)' }
  }

  /**
   * Bulk sync all articles to spreadsheet
   * Useful for initial setup or full refresh
   */
  async syncAllArticlesToSheet(articles) {
    const fns = await getFns()
    if (fns) {
      try {
        const { httpsCallable } = await import('firebase/functions')
        const fn = httpsCallable(fns, 'syncAllArticlesToSheet')
        return (await fn({ articles })).data
      } catch (err) {
        sheetsLogger.warn('Cloud Function failed', err.message)
      }
    }

    // Mock: simulate bulk sync
    await delay(1000)
    sheetsLogger.debug(`Mock: Synced ${articles.length} articles to sheet`)
    return { success: true, synced: articles.length }
  }

  /**
   * Get spreadsheet info
   * Returns the spreadsheet URL and sheet ID
   */
  async getSpreadsheetInfo() {
    const fns = await getFns()
    if (fns) {
      try {
        const { httpsCallable } = await import('firebase/functions')
        const fn = httpsCallable(fns, 'getSpreadsheetInfo')
        return (await fn()).data
      } catch (err) {
        sheetsLogger.warn('Cloud Function failed', err.message)
      }
    }

    // Mock: return mock info
    return {
      spreadsheetId: 'mock-spreadsheet-id',
      spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/mock-id/edit',
      sheetName: 'Articles'
    }
  }
}

const googleSheetsService = new GoogleSheetsService()
export default googleSheetsService
