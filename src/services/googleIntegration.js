import logger from '../utils/logger'
// Google Drive and Sheets API Integration Service
// This service handles authentication and API calls to Google services

class GoogleIntegrationService {
  constructor() {
    this.isInitialized = false
    this.gapi = null
    this.authInstance = null
    this.driveApi = null
    this.sheetsApi = null
  }

  // Initialize Google APIs
  async initialize() {
    if (this.isInitialized) return

    try {
      // Load Google API client
      await this.loadGapi()
      
      // Initialize the client
      await this.gapi.client.init({
        apiKey: import.meta.env.VITE_GOOGLE_API_KEY,
        clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        discoveryDocs: [
          'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
          'https://sheets.googleapis.com/$discovery/rest?version=v4'
        ],
        scope: [
          'https://www.googleapis.com/auth/drive.readonly',
          'https://www.googleapis.com/auth/spreadsheets.readonly',
          'https://www.googleapis.com/auth/drive.file'
        ].join(' ')
      })

      // Verify APIs are properly initialized
      this.authInstance = this.gapi.auth2.getAuthInstance()
      this.driveApi = this.gapi.client.drive
      this.sheetsApi = this.gapi.client.sheets

      // Validate that all required APIs are available
      if (!this.authInstance) {
        throw new Error('Google Auth API not properly initialized')
      }
      if (!this.driveApi) {
        logger.warn('Google Drive API not available')
      }
      if (!this.sheetsApi) {
        logger.warn('Google Sheets API not available')
      }

      this.isInitialized = true
      logger.info('Google APIs initialized successfully')
    } catch (error) {
      logger.error('Failed to initialize Google APIs:', error)
      throw error
    }
  }

  // Load Google API script
  loadGapi() {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        resolve()
        return
      }

      const script = document.createElement('script')
      script.src = 'https://apis.google.com/js/api.js'
      script.onload = () => {
        window.gapi.load('client:auth2', () => {
          this.gapi = window.gapi
          resolve()
        })
      }
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  // Sign in with Google
  async signIn() {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.authInstance) {
      throw new Error('Google Auth not initialized')
    }

    try {
      const user = await this.authInstance.signIn()
      logger.info('Signed in:', user.getBasicProfile().getName())
      return user
    } catch (error) {
      logger.error('Sign in failed:', error)
      throw error
    }
  }

  // Sign out
  async signOut() {
    if (this.authInstance) {
      await this.authInstance.signOut()
      logger.info('Signed out')
    }
  }

  // Check if user is signed in
  isSignedIn() {
    return this.authInstance && this.authInstance.isSignedIn.get()
  }

  // Get current user
  getCurrentUser() {
    if (this.isSignedIn()) {
      return this.authInstance.currentUser.get()
    }
    return null
  }

  // Google Drive API Methods
  async getDriveFiles(folderId = null, query = '') {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.driveApi) {
      throw new Error('Google Drive API not available')
    }

    try {
      let q = query
      if (folderId) {
        q += ` and '${folderId}' in parents`
      }

      const response = await this.driveApi.files.list({
        q: q || undefined,
        fields: 'files(id,name,mimeType,createdTime,modifiedTime,webViewLink)',
        orderBy: 'modifiedTime desc'
      })

      return response.result.files
    } catch (error) {
      logger.error('Error fetching Drive files:', error)
      throw error
    }
  }

  async getDriveFolderContents(folderId) {
    return this.getDriveFiles(folderId, "mimeType != 'application/vnd.google-apps.folder'")
  }

  async createDriveFile(name, content, mimeType = 'text/plain') {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.driveApi) {
      throw new Error('Google Drive API not available')
    }

    try {
      const file = new Blob([content], { type: mimeType })
      const metadata = {
        name: name,
        mimeType: mimeType
      }

      const form = new FormData()
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
      form.append('file', file)

      const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.authInstance.currentUser.get().getAuthResponse().access_token}`
        },
        body: form
      })

      return response.json()
    } catch (error) {
      logger.error('Error creating Drive file:', error)
      throw error
    }
  }

  // Google Sheets API Methods
  async getSheetData(spreadsheetId, range) {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.sheetsApi) {
      throw new Error('Google Sheets API not available')
    }

    try {
      const response = await this.sheetsApi.spreadsheets.values.get({
        spreadsheetId: spreadsheetId,
        range: range
      })

      return response.result.values
    } catch (error) {
      logger.error('Error fetching sheet data:', error)
      throw error
    }
  }

  async updateSheetData(spreadsheetId, range, values) {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.sheetsApi) {
      throw new Error('Google Sheets API not available')
    }

    try {
      const response = await this.sheetsApi.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        resource: {
          values: values
        }
      })

      return response.result
    } catch (error) {
      logger.error('Error updating sheet data:', error)
      throw error
    }
  }

  async appendSheetData(spreadsheetId, range, values) {
    if (!this.isInitialized) {
      await this.initialize()
    }

    if (!this.sheetsApi) {
      throw new Error('Google Sheets API not available')
    }

    try {
      const response = await this.sheetsApi.spreadsheets.values.append({
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        resource: {
          values: values
        }
      })

      return response.result
    } catch (error) {
      logger.error('Error appending sheet data:', error)
      throw error
    }
  }

  // Writer-specific methods
  async getWriterAssignments(spreadsheetId = 'YOUR_ASSIGNMENTS_SHEET_ID') {
    try {
      const data = await this.getSheetData(spreadsheetId, 'Assignments!A:F')
      const headers = data[0]
      const rows = data.slice(1)

      return rows.map(row => {
        const assignment = {}
        headers.forEach((header, index) => {
          assignment[header.toLowerCase().replace(/\s+/g, '_')] = row[index] || ''
        })
        return assignment
      })
    } catch (error) {
      logger.error('Error fetching writer assignments:', error)
      // Return mock data if API fails
      return [
        {
          title: "School Board Meeting Coverage",
          deadline: "2024-01-15",
          status: "In Progress",
          priority: "High",
          editor: "Sarah Johnson"
        }
      ]
    }
  }

  async updateAssignmentProgress(spreadsheetId, assignmentId, status, wordCount) {
    try {
      // This would update the specific row in the assignments sheet
      const range = `Assignments!E${assignmentId + 1}:F${assignmentId + 1}`
      await this.updateSheetData(spreadsheetId, range, [[status, wordCount]])
    } catch (error) {
      logger.error('Error updating assignment progress:', error)
      throw error
    }
  }

  // Editor-specific methods
  async getEditorialDashboard(spreadsheetId = 'YOUR_EDITORIAL_SHEET_ID') {
    try {
      const submissions = await this.getSheetData(spreadsheetId, 'Submissions!A:H')
      const headers = submissions[0]
      const rows = submissions.slice(1)

      return rows.map(row => {
        const submission = {}
        headers.forEach((header, index) => {
          submission[header.toLowerCase().replace(/\s+/g, '_')] = row[index] || ''
        })
        return submission
      })
    } catch (error) {
      logger.error('Error fetching editorial dashboard:', error)
      // Return mock data if API fails
      return [
        {
          title: "New Student Council Initiatives",
          author: "Emma Rodriguez",
          status: "submitted",
          word_count: 650,
          category: "Student Life"
        }
      ]
    }
  }

  async updateSubmissionStatus(spreadsheetId, submissionId, status) {
    try {
      const range = `Submissions!D${submissionId + 1}`
      await this.updateSheetData(spreadsheetId, range, [[status]])
    } catch (error) {
      logger.error('Error updating submission status:', error)
      throw error
    }
  }
}

// Create singleton instance
const googleIntegration = new GoogleIntegrationService()

export default googleIntegration

// Environment variables needed:
// VITE_GOOGLE_API_KEY=your_api_key
// VITE_GOOGLE_CLIENT_ID=your_client_id
