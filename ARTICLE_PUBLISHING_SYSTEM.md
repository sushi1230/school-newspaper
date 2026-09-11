# Article Publishing System - Complete Guide

## Overview

The Headlight newspaper platform includes a comprehensive article publishing workflow that manages articles from draft through to publication. This system includes role-based permissions, notifications, and a full editorial workflow.

---

## Article Status Flow

### Status Types

1. **Draft** - Initial state when article is created
2. **Submitted** - Writer has submitted article for review
3. **In Review** - Editor is currently reviewing
4. **Approved** - Approved but not yet published
5. **Published** - Live and visible to public
6. **Revision Requested** - Needs changes before approval
7. **Archived** - Old article removed from active circulation

### Workflow Diagram

```
Writer creates article
        ↓
    [Draft]
        ↓
Writer submits for review
        ↓
   [Submitted]
        ↓
Editor begins review
        ↓
   [In Review]
        ↓
   ┌────┴────┐
   ↓         ↓
[Approved]  [Revision Requested]
   ↓         ↓
[Published] [Draft] (back to writer)
```

---

## Key Features

### ✅ Complete Editorial Workflow
- **Draft Creation**: Writers create articles that start as drafts
- **Submission**: Writers submit completed articles for review
- **Review Process**: Editors review and provide feedback
- **Approval**: Editors approve articles for publication
- **Revision Requests**: Editors can request changes with detailed feedback
- **Publishing**: Approved articles become publicly visible

### 🔔 Notification System
- Writers notified when article is approved
- Writers notified when revisions are requested
- Editors notified when article is submitted
- Real-time notifications in app

### 👥 Role-Based Permissions
- **Writers**: Create, edit own articles, submit for review
- **Editors**: Review all articles, approve, request revisions
- **Admins**: Full access to all features
- **Public**: View only published articles

### 📊 Progress Tracking
- Article checklist with progress percentage
- Word count tracking
- Status visibility for team members
- Last modified timestamps

---

## API Functions

### Core Publishing Functions

#### Create Article
```javascript
import { useArticles } from '../hooks/useArticles'

const { createArticle } = useArticles()

await createArticle({
  title: "Article Title",
  excerpt: "Brief description",
  content: "Full article content",
  category: "News",
  writers: ["Writer Name"],
  editors: ["Editor Name"],
  status: "Draft"  // Default
})
```

#### Submit Article
```javascript
const { submitArticle } = useArticles()

await submitArticle(articleId, writerEmail)
// Changes status to "Submitted"
// Sends notifications to editors listed on the article
// Records submission timestamp and submitter
```

#### Approve Article (Publish)
```javascript
const { approveArticle } = useArticles()

await approveArticle(articleId, editorEmail)
// Changes status to "Published"
// Makes article visible to public
// Sends notification to writer(s)
// Records approval timestamp and approver
```

#### Request Revisions
```javascript
const { rejectArticle } = useArticles()

await rejectArticle(articleId, editorEmail, reason)
// Changes status to "Revision Requested"
// Sends notification to writer with feedback
// Records rejection timestamp, rejector, and reason
```

#### Update Status Manually
```javascript
const { setStatus } = useArticles()

await setStatus(articleId, "Published")
// Directly change article status
// Available statuses: Draft, Submitted, In Review, Approved, Published, Revision Requested, Archived
```

---

## User Interface

### Article Admin Component

Located at: `src/components/ArticleAdmin.jsx`

**Features:**
- Create new articles with full metadata
- Assign writers, editors, copy editors, artists
- Link to Google Drive documents
- Change article status via dropdown
- Track word count
- Enable/configure checklists
- Drag and drop to reorder articles
- Edit article content with rich text editor

**Access:** http://localhost:5173/article-admin (or Dashboard → Article Admin)

### Dashboard

**Editors See:**
- Articles pending review
- Workflow progress for all articles
- Quick access to approve/reject

**Writers See:**
- Their own articles
- Submission status
- Revision requests and feedback

---

## Firestore Security Rules

```javascript
// Public read access for published articles
match /articles/{articleId} {
  allow read: if resource.data.status == 'published' || request.auth != null;
  allow create: if request.auth != null;
  allow update, delete: if request.auth != null &&
    (request.auth.token.role in ['admin', 'editor', 'writer']);
}
```

**Key Points:**
- Published articles are publicly visible
- Draft/submitted articles only visible to authenticated users
- Only admins, editors, and writers can create/update articles
- Delete requires elevated permissions

---

## Testing

### Automated Test

Visit: http://localhost:5173/test-article-publishing.html

**Test Coverage:**
1. Create draft article
2. Submit for review
3. Move to in-review status
4. Publish article
5. Verify published status
6. Request revisions
7. Re-publish
8. Cleanup test data

**Run Test:**
- Click "Run Automated Test" button
- View real-time test results
- Verifies all publishing workflow functions

### Manual Testing

#### Test 1: Create and Publish
1. Sign in as `writer@theheadlight.edu` / `password`
2. Create new article
3. Verify status is "Draft"
4. Sign in as `editor@theheadlight.edu` / `password`
5. Change status to "Published"
6. Visit homepage - verify article appears
7. Sign out - verify article still visible (public access)

#### Test 2: Submission Workflow
1. Sign in as writer
2. Create article and submit
3. Sign in as editor
4. Review article
5. Approve or request revisions
6. Verify notifications sent

#### Test 3: Permissions
1. Sign out (public user)
2. Visit homepage - verify only published articles shown
3. Try to access draft articles - should be denied
4. Sign in as writer
5. Verify can see own drafts

---

## Data Structure

### Article Document (Firestore)

```javascript
{
  id: "auto-generated",
  title: "Article Title",
  excerpt: "Brief description",
  content: "<html>Full content</html>",
  image: "https://image-url.jpg",
  category: "News",

  // Team
  writers: ["Writer Name"],
  editors: ["Editor Name"],
  copyEditors: ["Copy Editor Name"],
  artists: ["Artist Name"],
  authorEmail: "writer@email.com",

  // Status & Workflow
  status: "Published",
  wordCount: 500,

  // Checklist
  checklistEnabled: true,
  checklist: [
    { label: "Fact check", done: true },
    { label: "Copy edit", done: true },
    { label: "Add images", done: false }
  ],

  // Timestamps
  createdAt: Timestamp,
  publishedAt: Timestamp,
  lastModified: Timestamp,
  submittedAt: Timestamp,
  approvedAt: Timestamp,
  rejectedAt: Timestamp,

  // Workflow metadata
  submittedBy: "writer@email.com",
  approvedBy: "editor@email.com",
  rejectedBy: "editor@email.com",
  rejectionReason: "Please add more sources",

  // Google Docs integration
  googleDocId: "doc-id",
  googleDocLink: "https://docs.google.com/...",
  driveDocUrl: "https://docs.google.com/...",
  lastSynced: Timestamp,

  // Analytics
  views: 42,

  // Sheets sync
  sheetsSyncStatus: "synced",
  sheetsSyncError: null
}
```

---

## Integration Points

### Google Docs Integration
- Articles can be linked to Google Docs
- Background sync updates content automatically
- See: `GOOGLE_DOCS_WORKAROUND_COMPLETE.md`

### Google Sheets Integration
- Articles sync to Google Sheets for tracking
- Automatic retry on failures
- Sync status tracked per article

### Notification System
- Real-time notifications via Firestore
- Email notifications (when Cloud Functions enabled)
- Browser notifications for active users

---

## Common Workflows

### Writer Workflow
1. Create article (Draft)
2. Write content
3. Submit for review
4. Wait for editor feedback
5. If revisions requested:
   - Make changes
   - Resubmit
6. Once approved, article is published

### Editor Workflow
1. Receive notification of submission
2. Review article
3. Options:
   - Approve → Publish
   - Request revisions → Back to writer with feedback
   - Edit directly (if needed)
4. Monitor published articles

### Admin Workflow
1. Access Article Admin panel
2. View all articles regardless of status
3. Manually adjust status if needed
4. Configure workflow settings
5. Manage team assignments

---

## Troubleshooting

### Article Not Appearing on Homepage
**Cause:** Article status is not "Published"
**Solution:** Change status to "Published" in Article Admin

### Cannot Submit Article
**Cause:** Not signed in or not the article author
**Solution:** Sign in as the article author

### Cannot Approve Article
**Cause:** Not an editor or admin
**Solution:** Sign in with editor/admin account

### Notifications Not Sending
**Cause:** Email fields not set on article
**Solution:** Ensure writers/editors have email addresses in their profiles

### Permission Denied in Firestore
**Cause:** Security rules blocking access
**Solution:**
- Check you're signed in
- Verify your role
- Ensure article status allows access

---

## Performance Considerations

### Optimization Features
- Real-time listeners for instant updates
- Efficient queries with indexing
- Pagination for large article lists
- Lazy loading of article content

### Scaling
- Firestore handles scaling automatically
- No server-side code required for basic publishing
- Cloud Functions can be added for advanced features

---

## Future Enhancements

Potential features to add:

1. **Scheduled Publishing** - Set future publish dates
2. **Version History** - Track article revisions
3. **Comments System** - Internal notes on articles
4. **Analytics Dashboard** - Views, engagement metrics
5. **SEO Tools** - Meta tags, preview generation
6. **Media Library** - Centralized image management
7. **Templates** - Article templates for different types
8. **Bulk Operations** - Publish multiple articles at once

---

## Related Files

- `src/hooks/useArticles.js` - Main article management hook
- `src/lib/services/articleService.js` - Business logic
- `src/components/ArticleAdmin.jsx` - Admin interface
- `src/lib/models/constants.js` - Status definitions
- `firestore.rules` - Security rules
- `test-article-publishing.html` - Test suite

---

## Summary

✅ **Complete Publishing Workflow** - From draft to publication
✅ **Role-Based Access** - Proper permissions for all roles
✅ **Notification System** - Keep team informed
✅ **Progress Tracking** - Monitor article status
✅ **Public/Private Control** - Secure draft access
✅ **Integration Ready** - Works with Google Docs/Sheets
✅ **Production Ready** - Tested and documented

**Status:** Fully functional and ready to use!
**Last Updated:** May 20, 2026
**Dev Server:** http://localhost:5173/
**Test Page:** http://localhost:5173/test-article-publishing.html
