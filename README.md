# 📰 School Newspaper - Professional Architecture Implementation

A comprehensive school newspaper website with **Writer**, **Editor**, and **Admin** dashboards, featuring Google Drive/Sheets integration and a complete content management workflow.

## 🏗️ Architecture Overview

### 1. **Public "Read Page" (Main Website)**
- **URL**: `/` (Homepage)
- **Purpose**: Clean, professional design for visitors to read published articles
- **Features**:
  - Dynamic articles from database/CMS
  - Video embeds (YouTube/Vimeo)
  - Responsive design (desktop/tablet/mobile)
  - Search functionality
  - Category filtering

### 2. **Writers' Dashboard** 
- **URL**: `/writer`
- **Purpose**: For writers to manage assignments and submit work
- **Features**:
  - **Google Drive Integration**: Access shared resources, drafts, research
  - **Google Sheets Integration**: Assignment tracking, progress updates, deadlines
  - **Submit Content**: Upload final drafts or post to database
  - **Writer Tools**: Status tracking, word count, checklists
  - **Roles & Responsibilities**: Clear guidelines section

### 3. **Editors' Dashboard**
- **URL**: `/editor`
- **Purpose**: Control center for editors to review, publish, and organize content
- **Features**:
  - **Article Management Table**: Review submissions, approve/publish
  - **Video Management**: Upload/link videos, push to site sections
  - **Layout Customizer**: Rearrange homepage sections
  - **Writer Tracker**: Sync with Google Sheets for productivity metrics

### 4. **Admin Panel**
- **URL**: `/admin`
- **Purpose**: Site-wide management and settings
- **Features**:
  - User role management
  - Site analytics
  - Theme and layout settings
  - System configuration

## 🔄 Complete Workflow

1. **Writer** logs in → sees Writer Dashboard (Drive + Sheets + Submit)
2. **Writer** submits article → article status = "Submitted"
3. **Editor** logs in → sees Editor Dashboard → reviews submission → edits/publishes
4. **Editor** "Pushes" article/video → appears on public Read Page
5. **Editor** can adjust site layout anytime → new layout reflects immediately

## 🛠️ Tech Stack

- **Frontend**: React + Vite + React Router
- **Styling**: CSS Custom Properties (CSS Variables)
- **Backend**: Firebase (Auth + Database + Storage)
- **Integrations**: Google Drive API + Google Sheets API
- **Deployment**: GitHub Pages

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Firebase project
- Google Cloud Console project (for Drive/Sheets APIs)

### Installation

```bash
# Clone and install dependencies
git clone <your-repo>
cd school-newspaper
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Firebase and Google API credentials

# Start development server
npm run dev
```

### Environment Variables

Create a `.env` file with:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Google APIs Configuration
VITE_GOOGLE_API_KEY=your_google_api_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## 🔧 Setup Instructions

### 1. Firebase Setup

1. Create Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Add Web app and copy config values to `.env`
3. Enable Authentication → Google sign-in
4. Add `localhost` and your domain to Authorized domains
5. Set up Firestore Database
6. Configure Storage with rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /submissions/{userId}/{allPaths=**} {
      allow read: if false; // hide raw uploads from public
      allow write: if request.auth != null && request.auth.uid == userId && request.resource.size < 20 * 1024 * 1024; // <20MB
    }
  }
}
```

### 2. Google APIs Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Enable APIs:
   - Google Drive API
   - Google Sheets API
4. Create credentials (API Key + OAuth 2.0 Client ID)
5. Add credentials to `.env` file

### 3. Google Drive/Sheets Integration

1. Create shared Google Drive folder for newspaper resources
2. Create Google Sheets for:
   - Writer assignments tracking
   - Editorial submissions management
   - Writer productivity metrics
3. Share folders/sheets with appropriate team members
4. Update sheet IDs in `src/services/googleIntegration.js`

## 📱 Usage Guide

### For Writers
1. Navigate to `/writer` (requires editor+ role)
2. View assignments from Google Sheets
3. Access shared resources in Google Drive
4. Submit content via upload or form
5. Track progress and word count

### For Editors
1. Navigate to `/editor` (requires editor+ role)
2. Review submitted articles
3. Approve/reject/publish content
4. Manage video content
5. Customize site layout
6. Monitor writer productivity

### For Admins
1. Navigate to `/admin` (requires admin role)
2. Manage user roles
3. Configure site settings
4. View analytics
5. System administration

## 🎨 Customization

### Themes
- Dark/Light mode toggle
- Custom color schemes via CSS variables
- Responsive design for all screen sizes

### Layout
- Drag-and-drop homepage section reordering
- Show/hide modules (polls, donations, etc.)
- Custom branding (logo, tagline)

### Content
- Article categories and tags
- Featured article system
- Video embedding
- Search functionality

## 🔒 Security & Permissions

### Role Hierarchy
- **Reader**: View published content only
- **Editor**: Manage content, publish articles, access writer tools
- **Admin**: Full system access, user management

### Data Protection
- Firebase Security Rules for database access
- Google API scopes limited to necessary permissions
- File upload size limits
- Authentication required for all admin functions

## 📊 Features Implemented

### ✅ Completed
- [x] Role-based authentication system
- [x] Public read page with article display
- [x] Writers Dashboard with assignment tracking
- [x] Editorial Dashboard with content management
- [x] Admin Panel with settings management
- [x] Google Drive/Sheets API integration service
- [x] Article submission system
- [x] Layout customization
- [x] Responsive design
- [x] Search functionality

### 🔄 In Progress
- [ ] Real-time Google Sheets sync
- [ ] Video management system
- [ ] Advanced analytics
- [ ] Email notifications
- [ ] Mobile app (optional)

## 🚀 Deployment

### GitHub Pages
```bash
npm run deploy
```

### Other Platforms
- **Vercel**: Connect GitHub repo, auto-deploy
- **Netlify**: Connect GitHub repo, auto-deploy
- **Firebase Hosting**: `firebase deploy`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation in `/docs`
- Review the code comments for implementation details

---

**Built with ❤️ for student journalism**
2. In GitHub → Settings → Pages, set source to `gh-pages`.

## Cloud Functions (Google Docs / Drive)

This repo includes a minimal `functions/` folder with an HTTPS callable function `createArticleDoc` that creates a Google Doc inside a Drive folder.

Setup steps:
1. Install Firebase CLI: `npm i -g firebase-tools`
2. Login: `firebase login`
3. Initialize (if not already): `firebase init` (hosting not required; choose functions, use Node 18, JavaScript)
4. Enable Drive API in your Google Cloud project associated with your service account.
5. Create a service account with access to Drive (or domain-wide delegation in Workspace). Share the target Drive folder with that service account email.
6. Set environment variables for functions:

```
cd functions
export GOOGLE_CLIENT_EMAIL="...@...gserviceaccount.com"
export GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
export DRIVE_FOLDER_ID="<your-folder-id>"
```

Or use your hosting provider’s secrets manager. For Firebase, prefer `firebase functions:secrets:set` for each value.

Deploy:

```
firebase deploy --only functions
```

Client usage (example):

```
import { getFunctions, httpsCallable } from 'firebase/functions'
import { app } from './firebase'

const fn = httpsCallable(getFunctions(app), 'createArticleDoc')
const res = await fn({ title: 'My Article' })
```
