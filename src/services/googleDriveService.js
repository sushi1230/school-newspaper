import logger from '../utils/logger'
// Google Drive Integration Service
// Client-side OAuth 2.0 integration (works on Firebase free tier!)

// Google API configuration
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const DISCOVERY_DOCS = [
  'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest',
  'https://docs.googleapis.com/$discovery/rest?version=v1'
];
const SCOPES = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/documents';

class GoogleDriveService {
  constructor() {
    this.folderName = "The Headlight Articles"
    this.folderId = null
    this.isInitialized = false
    this.isSignedIn = false
    this.gapiLoaded = false
  }

  // Load Google API client library
  async loadGapi() {
    if (this.gapiLoaded) return;

    return new Promise((resolve, reject) => {
      // Check if gapi is already loaded
      if (window.gapi) {
        this.gapiLoaded = true;
        resolve();
        return;
      }

      // Load gapi script
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => {
        window.gapi.load('client:auth2', () => {
          this.gapiLoaded = true;
          resolve();
        });
      };
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }

  // Initialize the service
  async initialize() {
    if (this.isInitialized) return;

    try {
      // Load Google API
      await this.loadGapi();

      // Check if CLIENT_ID is configured
      if (!CLIENT_ID) {
        logger.warn('Google Client ID not configured. Using mock mode.');
        logger.warn('Add VITE_GOOGLE_CLIENT_ID to your .env file');
        this.useMockMode();
        return;
      }

      // Initialize Google API client
      await window.gapi.client.init({
        apiKey: API_KEY || '',
        clientId: CLIENT_ID,
        discoveryDocs: DISCOVERY_DOCS,
        scope: SCOPES
      });

      // Listen for sign-in state changes
      window.gapi.auth2.getAuthInstance().isSignedIn.listen((isSignedIn) => {
        this.isSignedIn = isSignedIn;
      });

      // Set initial sign-in state
      this.isSignedIn = window.gapi.auth2.getAuthInstance().isSignedIn.get();
      this.isInitialized = true;

      logger.info('Google Drive integration initialized (OAuth 2.0)');
      logger.info('Signed in:', this.isSignedIn);
    } catch (error) {
      logger.error('Failed to initialize Google Drive service:', error);
      logger.warn('Falling back to mock mode');
      this.useMockMode();
    }
  }

  // Fallback to mock mode if OAuth not configured
  useMockMode() {
    this.folderId = "1ABC123DEF456GHI789"; // Mock folder ID
    this.isInitialized = true;
    this.mockMode = true;
    logger.info('Google Drive running in MOCK mode');
  }

  // Sign in to Google
  async signIn() {
    if (this.mockMode) {
      logger.warn('Sign in not available in mock mode');
      return false;
    }

    await this.initialize();

    try {
      await window.gapi.auth2.getAuthInstance().signIn();
      this.isSignedIn = true;
      return true;
    } catch (error) {
      logger.error('Sign in failed:', error);
      return false;
    }
  }

  // Sign out
  async signOut() {
    if (this.mockMode) return;

    await this.initialize();
    await window.gapi.auth2.getAuthInstance().signOut();
    this.isSignedIn = false;
  }

  // Check if user is signed in
  async checkSignIn() {
    await this.initialize();
    return this.isSignedIn;
  }

  // Get folder contents (simulated)
  async getFolderContents() {
    await this.initialize()
    
    // Mock folder structure for "The Headlight Website 25-26"
    return {
      folders: [
        {
          id: "writers-resources",
          name: "Writer Resources",
          description: "Style guides, templates, and reference materials",
          files: [
            { name: "Style Guide 2024-25.pdf", type: "pdf", size: "2.1 MB" },
            { name: "Article Template.docx", type: "docx", size: "45 KB" },
            { name: "Photo Guidelines.pdf", type: "pdf", size: "1.8 MB" },
            { name: "Interview Questions Template.docx", type: "docx", size: "32 KB" }
          ]
        },
        {
          id: "current-assignments",
          name: "Current Assignments",
          description: "Active writing assignments and deadlines",
          files: [
            { name: "January 2025 Assignments.xlsx", type: "xlsx", size: "156 KB" },
            { name: "Assignment Tracking Sheet.xlsx", type: "xlsx", size: "89 KB" },
            { name: "Deadline Calendar.pdf", type: "pdf", size: "234 KB" }
          ]
        },
        {
          id: "submissions",
          name: "Article Submissions",
          description: "Draft articles and submitted content",
          files: [
            { name: "School Board Meeting - Draft.docx", type: "docx", size: "67 KB", status: "In Review" },
            { name: "Sports Preview - Final.docx", type: "docx", size: "89 KB", status: "Approved" },
            { name: "Student Council Elections.docx", type: "docx", size: "78 KB", status: "Draft" }
          ]
        },
        {
          id: "photos-media",
          name: "Photos & Media",
          description: "Images, videos, and multimedia content",
          files: [
            { name: "School Board Meeting Photos", type: "folder", size: "45 MB" },
            { name: "Sports Team Headshots", type: "folder", size: "23 MB" },
            { name: "Event Videos", type: "folder", size: "156 MB" }
          ]
        },
        {
          id: "gnn-content",
          name: "GNN Video Content",
          description: "Video production materials and scripts",
          files: [
            { name: "Election Coverage Script.docx", type: "docx", size: "34 KB" },
            { name: "Video Production Schedule.xlsx", type: "xlsx", size: "67 KB" },
            { name: "Behind the Scenes Photos", type: "folder", size: "89 MB" }
          ]
        }
      ],
      recentFiles: [
        { name: "January Editorial Calendar.xlsx", modified: "2 hours ago", type: "xlsx" },
        { name: "Student Spotlight Interview.docx", modified: "1 day ago", type: "docx" },
        { name: "Sports Team Photos", modified: "2 days ago", type: "folder" },
        { name: "Podcast Episode 3 Script.docx", modified: "3 days ago", type: "docx" }
      ]
    }
  }

  // Get specific folder contents
  async getFolderById(folderId) {
    await this.initialize()
    
    const contents = await this.getFolderContents()
    return contents.folders.find(folder => folder.id === folderId)
  }

  // Upload file to specific folder
  async uploadFile(file, folderId) {
    await this.initialize()
    
    // In real implementation, this would upload to Google Drive
    logger.info(`Uploading ${file.name} to folder ${folderId}`)
    
    return {
      id: `file_${Date.now()}`,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      url: `https://drive.google.com/file/d/file_${Date.now()}/view`
    }
  }

  // Create new Google Doc
  async createDocument(name, folderId = null) {
    await this.initialize();

    // Mock mode fallback
    if (this.mockMode) {
      logger.info(`[MOCK] Creating document "${name}"`);
      return {
        id: `doc_${Date.now()}`,
        name: name,
        url: `https://docs.google.com/document/d/doc_${Date.now()}/edit`,
        createdAt: new Date().toISOString()
      };
    }

    // Check if signed in
    if (!this.isSignedIn) {
      const signedIn = await this.signIn();
      if (!signedIn) {
        throw new Error('User must sign in to create documents');
      }
    }

    try {
      // Create metadata
      const metadata = {
        name: name || 'Untitled Article',
        mimeType: 'application/vnd.google-apps.document',
        parents: folderId ? [folderId] : []
      };

      // Create document
      const response = await window.gapi.client.drive.files.create({
        resource: metadata,
        fields: 'id,name,webViewLink,createdTime'
      });

      const doc = response.result;

      logger.info(`Created Google Doc: ${doc.name} (${doc.id})`);

      return {
        id: doc.id,
        name: doc.name,
        url: doc.webViewLink,
        createdAt: doc.createdTime
      };
    } catch (error) {
      logger.error('Error creating document:', error);
      throw new Error(`Failed to create document: ${error.message}`);
    }
  }

  // Get document content
  async getDocumentContent(docId) {
    await this.initialize();

    if (this.mockMode) {
      return {
        title: 'Mock Document',
        content: 'This is mock content',
        html: '<p>This is mock content</p>'
      };
    }

    if (!this.isSignedIn) {
      throw new Error('User must sign in to access documents');
    }

    try {
      const response = await window.gapi.client.docs.documents.get({
        documentId: docId
      });

      const doc = response.result;

      // Extract text content
      let textContent = '';
      let htmlContent = '';

      if (doc.body && doc.body.content) {
        for (const element of doc.body.content) {
          if (element.paragraph) {
            for (const textElement of element.paragraph.elements || []) {
              if (textElement.textRun) {
                const text = textElement.textRun.content || '';
                textContent += text;

                // Apply basic formatting
                let styledText = text;
                const style = textElement.textRun.textStyle || {};

                if (style.bold) styledText = `<strong>${styledText}</strong>`;
                if (style.italic) styledText = `<em>${styledText}</em>`;
                if (style.link) styledText = `<a href="${style.link.url}">${styledText}</a>`;

                htmlContent += styledText;
              }
            }
            htmlContent += '<br>';
          }
        }
      }

      return {
        title: doc.title,
        content: textContent,
        html: htmlContent
      };
    } catch (error) {
      logger.error('Error getting document:', error);
      throw new Error(`Failed to get document: ${error.message}`);
    }
  }

  // Get sharing permissions
  async getSharingInfo(fileId) {
    await this.initialize()
    
    return {
      isShared: true,
      permissions: [
        { email: "writers@theheadlight.edu", role: "writer" },
        { email: "editors@theheadlight.edu", role: "editor" },
        { email: "admin@theheadlight.edu", role: "owner" }
      ],
      shareUrl: `https://drive.google.com/file/d/${fileId}/view`
    }
  }

  // Search files
  async searchFiles(query) {
    await this.initialize()
    
    const contents = await this.getFolderContents()
    const allFiles = []
    
    contents.folders.forEach(folder => {
      folder.files.forEach(file => {
        allFiles.push({
          ...file,
          folderName: folder.name,
          folderId: folder.id
        })
      })
    })
    
    return allFiles.filter(file => 
      file.name.toLowerCase().includes(query.toLowerCase())
    )
  }
}

// Create singleton instance
const googleDriveService = new GoogleDriveService()

export default googleDriveService
