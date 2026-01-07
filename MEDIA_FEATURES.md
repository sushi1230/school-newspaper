# Media Features Documentation

## Overview
Your school newspaper website now has professional media management capabilities similar to major news outlets like the Cleveland Clarion. This document describes all the new features that have been added.

## 🎯 New Features

### 1. **Media Library** (`/admin/media`)
A comprehensive media management system for all your content needs.

**Features:**
- Upload and manage images, videos, PDFs, and documents
- Filter media by type (all, image, video, pdf, document)
- Search functionality to find media quickly
- Preview thumbnails for images
- File metadata (size, type, upload date)
- Download and delete capabilities
- Organized storage in Firebase Storage

**Location:** Access via Admin Panel → Media Manager → Media Library tab

**Usage:**
```javascript
import MediaLibrary from '../components/MediaLibrary'

// Basic usage
<MediaLibrary />

// With selection mode (for embedding in editors)
<MediaLibrary
  selectionMode={true}
  onSelectMedia={(media) => console.log(media)}
/>
```

---

### 2. **Video Upload & Embed**
Professional video support with multiple sources.

**Components:**
- `VideoUpload` - Upload videos to Firebase Storage (up to 100MB)
- `VideoEmbed` - Embed videos from YouTube, Vimeo, or Firebase Storage

**Supported Sources:**
- ✅ YouTube (automatic embed detection)
- ✅ Vimeo (automatic embed detection)
- ✅ Direct video files (MP4, WebM, OGG)
- ✅ Firebase Storage videos

**Usage:**
```javascript
import VideoEmbed from '../components/VideoEmbed'
import VideoUpload from '../components/VideoUpload'

// Embed a YouTube video
<VideoEmbed
  url="https://www.youtube.com/watch?v=VIDEO_ID"
  title="My Video"
/>

// Upload a video
<VideoUpload
  onUploadComplete={(video) => {
    console.log('Video uploaded:', video)
  }}
/>
```

**Location:** Access via Admin Panel → Media Manager → Videos tab

---

### 3. **Enhanced Rich Text Editor**
Professional article editor with media embedding capabilities.

**Features:**
- Text formatting (bold, italic, underline)
- Headings (H1, H2, H3)
- Lists (bullet and numbered)
- Text alignment (left, center, right)
- **Image upload** - Direct image upload from toolbar
- **Link insertion** - Add hyperlinks
- **YouTube embed** - Embed videos directly
- Clear formatting tool
- Character counter
- Auto-save HTML output

**Usage:**
```javascript
import EnhancedRichTextEditor from '../components/EnhancedRichTextEditor'

<EnhancedRichTextEditor
  value={content}
  onChange={setContent}
  placeholder="Write your article..."
/>
```

**Location:** Can be integrated into any article creation/editing page

---

### 4. **Document Attachments**
Attach PDFs, Word docs, spreadsheets, and more to articles.

**Supported Formats:**
- PDF (.pdf)
- Word (.doc, .docx)
- Excel (.xls, .xlsx)
- PowerPoint (.ppt, .pptx)
- Text files (.txt)
- Archives (.zip, .rar)

**Components:**
- `DocumentAttachment` - Upload interface with drag-and-drop
- `DocumentViewer` - Display attached documents in articles

**Usage:**
```javascript
import DocumentAttachment, { DocumentViewer } from '../components/DocumentAttachment'

// Upload interface
<DocumentAttachment
  onUploadComplete={(doc) => {
    setAttachments([...attachments, doc])
  }}
  existingAttachments={attachments}
/>

// Display in article
<DocumentViewer attachment={documentData} />
```

**File Size Limits:**
- Images: Unlimited (reasonable)
- Videos: 100MB
- Documents: 20MB

---

### 5. **Article Content Renderer**
Professional article display with embedded media.

**Features:**
- Rich HTML content rendering
- Embedded video sections
- Document attachment display
- Article metadata (author, date, category)
- Featured image with caption and credit
- Professional typography

**Components:**
- `ArticleContent` - Main content renderer
- `ArticleMetadata` - Author/date/category display
- `ArticleImage` - Featured image with caption

**Usage:**
```javascript
import ArticleContent, { ArticleMetadata, ArticleImage } from '../components/ArticleContent'

// In article page
<ArticleImage
  src={article.image}
  alt={article.title}
  caption="Students gather at assembly"
  credit="John Smith"
/>

<ArticleMetadata article={article} />

<ArticleContent
  content={article.content}
  videos={article.videos}
  attachments={article.attachments}
/>
```

---

### 6. **Improved Sticker Manager**
Enhanced to use Firebase Storage instead of base64.

**Improvements:**
- ✅ Much better performance (no database bloat)
- ✅ Faster loading times
- ✅ Scalable storage
- ✅ Direct URLs for easy sharing
- ✅ Proper file management

**Migration:** Old base64 stickers will still work, but new uploads use Firebase Storage.

---

### 7. **Professional Styling**
Cleveland Clarion-inspired design improvements.

**Features:**
- Professional typography (optimized line heights, letter spacing)
- Smooth transitions and hover effects
- Professional card components
- Enhanced forms with focus states
- Loading indicators
- Print-friendly styles
- Responsive design improvements

**News Ticker:**
- Breaking news ticker (already in Header)
- Auto-scrolling headlines
- Customizable timing

---

## 🔧 Firebase Storage Structure

Your media is organized in Firebase Storage as follows:

```
storage/
├── public/
│   ├── images/          # Public article images
│   ├── documents/       # Public PDFs and docs
│   └── stickers/        # Sticker images
├── videos/              # Video files
├── submissions/         # User submission uploads
│   └── {userId}/
└── uploads/             # User personal uploads
    └── {userId}/
```

---

## 🔐 Security Rules

All storage follows the security rules defined in `storage.rules`:

- **Public folder**: Everyone can read, only editors can write
- **Videos folder**: Everyone can read, only editors can write
- **Submissions**: Users can read/write their own, editors can read all
- **Uploads**: Users can read/write their own, editors can view
- **File size limits**: Enforced in rules (20MB-100MB depending on type)

---

## 📊 Firestore Collections

New collections created:

```
firestore/
├── media/              # Media library metadata
├── videos/             # Video metadata
└── stickers/           # Sticker metadata
```

---

## 🚀 Quick Start Guide

### For Editors/Writers:

1. **Upload Media:**
   - Go to Admin Panel → Media Manager
   - Choose Media Library, Videos, or Stickers tab
   - Click upload and select your file
   - Wait for upload to complete

2. **Create Article with Media:**
   - Use the Enhanced Rich Text Editor
   - Click the 🖼️ Image button to upload inline images
   - Click the ▶️ Video button to embed YouTube videos
   - Use Document Attachment component for PDFs

3. **Manage Existing Media:**
   - Browse the Media Library
   - Search or filter by type
   - Click "View" to open files
   - Click "Delete" to remove (admin only)

### For Developers:

1. **Ensure Firebase is configured:**
   - Set environment variables in `.env`
   - Deploy `storage.rules` and `firestore.rules`

2. **Import components as needed:**
   ```javascript
   import MediaLibrary from './components/MediaLibrary'
   import VideoEmbed from './components/VideoEmbed'
   import EnhancedRichTextEditor from './components/EnhancedRichTextEditor'
   ```

3. **Add routes if needed:**
   - Media Manager already added at `/admin/media`
   - Customize as needed

---

## 🎨 Professional Features Inspired by Cleveland Clarion

✅ **Implemented:**
- Clean, professional design
- Multiple media types (images, videos, podcasts/files)
- Categorized navigation
- Search functionality
- Story metadata and bylines
- News ticker
- Responsive design
- Professional typography

📋 **Still Available to Add:**
- Photo galleries page
- Podcast player integration
- Staff profiles with photos
- Social media integration widgets
- RSS feed
- Comment system
- Breaking news alerts

---

## 🐛 Troubleshooting

**Problem:** "Firebase not configured" error
- **Solution:** Ensure `.env` file has all required Firebase variables

**Problem:** File upload fails
- **Solution:** Check file size limits and Firebase Storage rules

**Problem:** Images not displaying
- **Solution:** Verify Firebase Storage CORS settings

**Problem:** Videos not embedding
- **Solution:** Check YouTube/Vimeo URL format, ensure proper sharing URL

---

## 📝 Next Steps

Consider adding:
1. **Image editing** - Crop, resize, filters before upload
2. **Bulk upload** - Upload multiple files at once
3. **Media folders** - Organize media by category/date
4. **Usage tracking** - See where media is used across articles
5. **Photo galleries** - Dedicated gallery pages with lightbox
6. **Audio player** - For podcasts and audio files
7. **CDN integration** - For faster media delivery

---

## 🙏 Credits

Built with:
- React 18
- Firebase (Storage, Firestore, Auth)
- Vite
- React Router

Inspired by professional news websites like the Cleveland Clarion.

---

**Documentation generated:** December 2025
**Version:** 1.0
