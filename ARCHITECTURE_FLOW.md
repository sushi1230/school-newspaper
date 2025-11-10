# Architecture & Data Flow Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                      SCHOOL NEWSPAPER APP                           │
│                    (React + Vite + Router)                          │
└────────────────────────────┬────────────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
    ┌─────────┐        ┌─────────┐        ┌──────────┐
    │ Firebase│        │ Google  │        │ Google   │
    │ Auth    │        │ Sheets  │        │ Drive    │
    │         │        │         │        │          │
    └─────────┘        └─────────┘        └──────────┘
         │                   │                   │
         │                   │                   │
    ┌────▼──────┬───────────▼──────┬────────────▼──────┐
    │            │                  │                   │
    ▼            ▼                  ▼                   ▼
┌─────────┐  ┌──────────┐     ┌──────────┐      ┌────────────┐
│Firestore│  │ Firebase │     │ Google   │      │ Google     │
│Database │  │ Storage  │     │ Sheets   │      │ Drive      │
│         │  │ (Files)  │     │(Tracking)│      │(Resources) │
└────┬────┘  └──────┬───┘     └────┬─────┘      └─────┬──────┘
     │              │              │                   │
     └──────────────┴──────────────┴───────────────────┘
                    │
         ┌──────────▼──────────┐
         │  React Components   │
         │  (Pages & Hooks)    │
         └─────────┬──────────┘
                   │
         ┌─────────┴────────────┐
         │                      │
         ▼                      ▼
    ┌─────────┐            ┌──────────┐
    │ Public  │            │Dashboard │
    │Read Page│            │ Pages    │
    └─────────┘            └──────────┘
```

---

## Authentication Flow

```
User → Click Sign In
  │
  ▼
┌─────────────────────────┐
│ Firebase Auth Context   │
│ (.signIn())             │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Google Sign-In Popup    │
│ (OAuth 2.0)             │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Firebase Verifies Token │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Create User in Firestore│
│ (users collection)      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│ Set User Role           │
│ (reader/writer/editor)  │
└──────────┬──────────────┘
           │
           ▼
User Logged In ✓
```

---

## Data Storage Locations

### 1. User Authentication
```
Firebase Auth
├── User ID
├── Email
├── Name
├── Profile Photo
└── Last Sign-In
```

### 2. User Data
```
Firestore: /users/{userId}
├── email: "writer@example.com"
├── name: "Jane Writer"
├── role: "writer" | "editor" | "admin"
├── joinedAt: timestamp
└── isActive: true
```

### 3. Articles
```
Firestore: /articles/{articleId}
├── title: "Breaking News"
├── content: "Article text..."
├── author: "Jane Writer"
├── authorId: "user123"
├── category: "News"
├── status: "published" | "draft" | "submitted"
├── imageUrl: "gs://bucket/image.jpg"
├── createdAt: timestamp
├── publishedAt: timestamp
└── tags: ["breaking", "news"]
```

### 4. Draft Submissions
```
Firestore: /submissions/{submissionId}
├── title: "Article Draft"
├── content: "Draft text..."
├── authorId: "user123"
├── authorName: "Jane Writer"
├── status: "draft" | "submitted" | "approved"
├── wordCount: 650
├── feedback: "Good work, minor edits..."
├── assignmentId: "assign123"
└── submittedAt: timestamp
```

### 5. Uploaded Files
```
Firebase Storage:
├── uploads/{userId}/{filename}     ← User's personal files
├── public/{category}/{filename}    ← Published content
├── submissions/{userId}/{filename} ← Draft submissions
└── videos/{filename}               ← Video files
```

### 6. Writer Assignments
```
Google Sheet (shared with writers)
┌────────┬──────────┬────────┬──────────┬────────────┬──────┐
│ Title  │ Deadline │ Status │ Priority │ Assigned   │Notes │
├────────┼──────────┼────────┼──────────┼────────────┼──────┤
│ School │ 1/15/25  │ Draft  │ High     │ Jane       │ ...  │
│ Board  │          │        │          │            │      │
└────────┴──────────┴────────┴──────────┴────────────┴──────┘
```

### 7. Submission Tracking
```
Google Sheet (shared with editors)
┌────────┬────────┬────────┬────────┬─────┬──────────┬──────┬────────┐
│ Title  │ Author │ Date   │ Status │ WC  │ Category │Notes │ Editor │
├────────┼────────┼────────┼────────┼─────┼──────────┼──────┼────────┤
│ School │ Jane   │ 1/14/  │Submit. │ 650 │ News     │ ...  │ Sarah  │
│ Board  │        │ 25     │        │     │          │      │        │
└────────┴────────┴────────┴────────┴─────┴──────────┴──────┴────────┘
```

---

## User Workflow - Writer

```
Writer Journey:
┌─────────────────┐
│ 1. Sign In      │ → Google Account
└────────┬────────┘
         │
┌────────▼────────────────────────┐
│ 2. Go to /writer (Writer Dash)   │
└────────┬────────────────────────┘
         │
    ┌────┴────┐
    │          │
    ▼          ▼
┌────────┐  ┌──────────────────────┐
│See      │  │ Access Google Drive  │
│Assigned │  │ - Resources          │
│Articles │  │ - Templates          │
│from     │  │ - Photos             │
│Sheets   │  │ - Previous articles  │
└────┬───┘  └────────┬─────────────┘
     │              │
     │              ▼
     │         ┌──────────────┐
     │         │Create article│
     │         │or download   │
     │         │templates     │
     │         └──────┬───────┘
     │                │
     └────────┬───────┘
              │
              ▼
      ┌────────────────────┐
      │ Write Article      │
      │ In Google Docs or  │
      │ Upload Draft File  │
      └─────────┬──────────┘
                │
      ┌─────────▼──────────┐
      │ Submit Article     │
      │ - Upload file      │
      │ - Or paste content │
      └─────────┬──────────┘
                │
      ┌─────────▼──────────────┐
      │ Article in Firestore:  │
      │ /submissions/{id}      │
      │ Status: "submitted"    │
      └─────────┬──────────────┘
                │
      ┌─────────▼──────────────┐
      │ Also added to          │
      │ Google Sheets for      │
      │ editor tracking        │
      └────────────────────────┘
```

---

## User Workflow - Editor

```
Editor Journey:
┌──────────────────┐
│ 1. Sign In       │ → Google Account
└────────┬─────────┘
         │
┌────────▼────────────────────────┐
│ 2. Go to /editor (Editor Dash)   │
└────────┬────────────────────────┘
         │
         ▼
┌────────────────────────────────┐
│ See Submissions in Table        │
│ (From Google Sheets or          │
│  Firestore/submissions)         │
└────────┬───────────────────────┘
         │
    ┌────┴──────────┬──────────────┐
    │               │              │
    ▼               ▼              ▼
┌────────┐  ┌─────────┐    ┌────────────┐
│Review  │  │Edit     │    │View        │
│Article │  │Content  │    │Attached    │
│        │  │         │    │Files       │
└───┬────┘  └────┬────┘    └──┬─────────┘
    │            │            │
    └────────────┼────────────┘
                 │
        ┌────────▼────────┐
        │ Approve/         │
        │ Publish/         │
        │ Request Changes  │
        └────────┬────────┘
                 │
     ┌───────────┼───────────┐
     │           │           │
     ▼           ▼           ▼
┌─────────┐ ┌──────────┐ ┌──────────┐
│Publish  │ │Request   │ │Archive   │
│in       │ │Changes   │ │for Later │
│/articles│ │(feedback)│ │Review    │
└────┬────┘ └─────┬────┘ └──────────┘
     │            │
     ▼            ▼
Article appears on    Writer gets
public read page      notification
```

---

## Component & Service Relationships

```
Pages (Public)
├── HomePage        → uses ArticleGrid → fetches from /articles
├── ArticlePage     → fetches single article
├── SearchPage      → queries /articles
└── Category        → filters /articles by category

Pages (Protected by Role)
├── WritersDashboard    → uses:
│   ├── GoogleIntegration (get assignments)
│   ├── SubmitContent (upload to Firestore)
│   └── WriterTools (word count, status)
│
├── EditorialDashboard  → uses:
│   ├── ArticleAdmin (manage submissions)
│   ├── GoogleIntegration (track in sheets)
│   └── Layout customizer
│
└── AdminPanel          → uses:
    └── SettingsPanel (site configuration)

Services
├── firebase.js
│   ├── signInWithGoogle()
│   ├── auth, db, storage (instances)
│   └── onAuthStateChanged()
│
├── googleIntegration.js
│   ├── getWriterAssignments(sheetId)
│   ├── getSheetData(sheetId, range)
│   ├── updateSheetData(sheetId, range, values)
│   └── appendSheetData(sheetId, range, values)
│
└── googleDriveService.js
    ├── getFolderContents()
    ├── searchFiles(query)
    ├── uploadFile(file, folderId)
    └── createDocument(name, folderId)

Context
└── AuthContext
    ├── useAuth() hook
    ├── RequireRole component
    └── User state management
```

---

## Environment Variables Flow

```
.env File (local, never committed)
├── VITE_FIREBASE_* (6 values)
├── VITE_GOOGLE_API_KEY
├── VITE_GOOGLE_CLIENT_ID
├── VITE_GOOGLE_ASSIGNMENTS_SHEET_ID
├── VITE_GOOGLE_SUBMISSIONS_SHEET_ID
└── VITE_GOOGLE_DRIVE_FOLDER_ID
    │
    ├─→ import.meta.env (Vite)
    │   └─→ firebase.js (initialize)
    │   └─→ googleIntegration.js (initialize)
    │   └─→ Components (use keys)
    │
    └─→ Firebase Console
        └─→ Stores secrets
```

---

## Security & Permissions

```
Role Hierarchy:
reader (0) < writer (1) < editor (2) < admin (3)

Page Access:
/                    ✓ Everyone
/article/:id         ✓ Everyone
/search              ✓ Everyone

/login               ✓ Everyone
/writer              → Requires writer+
/editor              → Requires editor
/editor/write        → Requires editor
/editor/productivity → Requires editor
/admin               → Requires admin

Firestore Rules:
articles/          ✓ read: all, write: editor+
submissions/       ✓ read: author or editor+, write: author
users/             ✓ read: self or admin, write: self
settings/          ✓ read: all, write: admin
analytics/         ✓ read: editor+, write: admin

Storage Rules:
uploads/{user}/    → read/write: that user only
public/            ✓ read: all, write: editor+
submissions/{user}/→ read/write: author or editor+
videos/            ✓ read: all, write: editor+
```

---

## Deployment Architecture

```
                    ┌──────────────────┐
                    │  GitHub Pages    │
                    │  (gh-pages)      │
                    └─────────┬────────┘
                              │
                    ┌─────────▼────────┐
                    │ Vite Build       │
                    │ (npm run build)  │
                    └─────────┬────────┘
                              │
                    ┌─────────▼────────────────┐
                    │ React App (dist/)        │
                    │ - Static JS bundles      │
                    │ - CSS files              │
                    │ - HTML index.html        │
                    └─────────┬────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
         ▼                    ▼                    ▼
    ┌──────────┐        ┌─────────┐         ┌─────────┐
    │ Firebase │        │ Google  │         │ Google  │
    │ Backend  │        │ Sheets  │         │ Drive   │
    │ APIs     │        │ APIs    │         │ APIs    │
    └──────────┘        └─────────┘         └─────────┘
```

---

## Example: Submitting an Article

```
User Action → System Response → Data Storage

1. Writer fills form
   └─→ Title, Content, Category, Image
       │
       ▼
2. Click "Submit"
   └─→ Component calls uploadImage()
       │
       ├─→ Firebase Storage
       │   └─→ Creates: uploads/{userId}/image.jpg
       │       ▼
       │   Get download URL
       │
       └─→ Add to Firestore
           └─→ Creates: submissions/{newId}
               ├─ authorId: user123
               ├─ title: "Article Title"
               ├─ content: "Text..."
               ├─ status: "submitted"
               ├─ imageUrl: "gs://..."
               └─ submittedAt: now
               │
               ├─→ Update Google Sheets
               │   └─→ Add row to "Submissions" sheet
               │
               └─→ Show success message

3. Editor sees notification
   └─→ Checks EditorialDashboard
       ├─→ Fetches from Firestore: /submissions
       └─→ Also reads Google Sheets for metadata
           │
           ▼
4. Editor approves
   └─→ updateDoc(submissions/{id}, {status: "approved"})
       │
       └─→ Create article from submission
           └─→ addDoc(articles/, {...})
               │
               └─→ Article appears on public page ✓
```

---

## Cost Considerations

```
Firebase Free Tier (generous!)
├── Auth              : Unlimited signins
├── Firestore         : 1GB storage + 50K reads/day
├── Storage           : 5GB files + 1GB downloads/day
└── Cloud Functions   : 2M invocations/month

Google Cloud Free Tier
├── Google Sheets API : 60 requests/minute
├── Google Drive API  : 1M requests/day
└── Credentials       : Always free

Costs increase when:
- Firestore: > 50K reads/day or > 1GB storage
- Storage: > 5GB or > 1GB downloads/day
- Functions: > 2M invocations or CPU usage
```

---

This architecture supports:
✅ Real-time collaboration
✅ Role-based access
✅ Scalable storage
✅ Google integrations
✅ Secure authentication
✅ Offline-capable components

**Ready to deploy!** 🚀
