// Google Sheets Integration Service
// Uses the Sheets REST API directly with the user's Google access token.
// Falls back to mock mode if no spreadsheet ID is configured or user isn't signed in with Google.

import { getGoogleAccessToken } from '../api/firebase/auth'
import { sheetsLogger } from '../utils/logger'

const SPREADSHEET_ID = import.meta.env.VITE_GOOGLE_ASSIGNMENTS_SHEET_ID || ''
const SHEET_NAME = 'Articles'

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function sheetsFetch(path, options = {}) {
  const token = getGoogleAccessToken()
  if (!token) throw new Error('No Google access token.')
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets${path}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  if (res.status === 401) {
    localStorage.removeItem('google_access_token')
    throw new Error('Google session expired. Please sign in with Google again.')
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Sheets API error ${res.status}`)
  }
  return res.json()
}

class GoogleSheetsService {
  _articleToRow(article) {
    const writers = (article.writers || article.authors || []).join(', ')
    const editors = (article.editors || []).join(', ')
    const published = article.publishedAt
      ? new Date(article.publishedAt).toLocaleDateString()
      : ''
    return [
      article.title || '',
      writers,
      editors,
      article.status || '',
      article.category || '',
      article.googleDocLink || article.driveDocUrl || '',
      published,
      String(article.views || 0),
    ]
  }

  async syncArticleToSheet(article) {
    if (!SPREADSHEET_ID || !getGoogleAccessToken()) {
      await delay(300)
      sheetsLogger.debug('Mock: synced article to sheet', article.title)
      return { success: true, message: 'Synced (mock — configure VITE_GOOGLE_ASSIGNMENTS_SHEET_ID to sync for real)' }
    }
    try {
      const row = this._articleToRow(article)
      await sheetsFetch(
        `/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}!A1:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
        { method: 'POST', body: JSON.stringify({ values: [row] }) }
      )
      return { success: true }
    } catch (err) {
      sheetsLogger.warn('syncArticleToSheet failed:', err.message)
      return { success: false, error: err.message }
    }
  }

  async syncAllArticlesToSheet(articles) {
    if (!SPREADSHEET_ID || !getGoogleAccessToken()) {
      await delay(900)
      sheetsLogger.debug(`Mock: bulk synced ${articles.length} articles`)
      return { success: true, synced: articles.length }
    }
    try {
      const header = ['Title', 'Writers', 'Editors', 'Status', 'Category', 'Google Doc', 'Published', 'Views']
      const rows = articles.map(a => this._articleToRow(a))
      // Clear sheet then write header + all rows
      await sheetsFetch(
        `/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}!A1:Z:clear`,
        { method: 'POST' }
      ).catch(() => {})
      await sheetsFetch(
        `/${SPREADSHEET_ID}/values/${encodeURIComponent(SHEET_NAME)}!A1:append?valueInputOption=USER_ENTERED`,
        { method: 'POST', body: JSON.stringify({ values: [header, ...rows] }) }
      )
      return { success: true, synced: articles.length }
    } catch (err) {
      sheetsLogger.warn('syncAllArticlesToSheet failed:', err.message)
      throw err
    }
  }

  async getSpreadsheetInfo() {
    if (!SPREADSHEET_ID) {
      return { spreadsheetId: null, spreadsheetUrl: null, sheetName: SHEET_NAME, configured: false }
    }
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`
    const token = getGoogleAccessToken()
    if (!token) {
      return { spreadsheetId: SPREADSHEET_ID, spreadsheetUrl: url, sheetName: SHEET_NAME, configured: true }
    }
    try {
      const info = await sheetsFetch(
        `/${SPREADSHEET_ID}?fields=spreadsheetId,spreadsheetUrl,sheets.properties.title`
      )
      return {
        spreadsheetId: info.spreadsheetId,
        spreadsheetUrl: info.spreadsheetUrl || url,
        sheetName: info.sheets?.[0]?.properties?.title || SHEET_NAME,
        configured: true,
      }
    } catch (err) {
      sheetsLogger.warn('getSpreadsheetInfo failed:', err.message)
      return { spreadsheetId: SPREADSHEET_ID, spreadsheetUrl: url, sheetName: SHEET_NAME, configured: true }
    }
  }
}

const googleSheetsService = new GoogleSheetsService()
export default googleSheetsService
