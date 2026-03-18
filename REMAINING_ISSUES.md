# 🔧 Remaining Issues & Improvements

**Status**: Medium and Low Priority Issues
**Last Updated**: February 10, 2026

---

## Summary

After fixing all 8 critical and high-priority issues, here are the **17 remaining issues** that can be improved, organized by priority and impact.

---

## Medium Priority Issues (7)

### 1. ⚠️ Settings Context Forces autoRotate to True
**File**: `src/context/SettingsContext.jsx:48`
**Impact**: User preferences not respected

**Problem**:
```javascript
merged.featuredArticle.autoRotate = true  // Always forced to true!
```

Users cannot disable auto-rotation even if they try. The setting is hardcoded.

**Fix Needed**:
```javascript
// Remove the forced override, respect saved settings
if (saved.featuredArticle?.autoRotate !== undefined) {
  merged.featuredArticle.autoRotate = saved.featuredArticle.autoRotate
}
```

**Effort**: 5 minutes
**Risk**: Low

---

### 2. ⚠️ Timestamp Handling Inconsistencies
**File**: `src/hooks/useArticles.js:60, 76, 708-709`
**Impact**: Potential runtime errors, data sync issues

**Problem**:
```javascript
// Sometimes Firestore Timestamps have toDate(), sometimes they don't
article.lastModified?.toDate ? article.lastModified.toDate().toISOString() : new Date().toISOString()
```

Inconsistent timestamp handling can cause crashes when syncing to Google Sheets.

**Fix Needed**:
- Create utility function: `formatTimestamp(timestamp)`
- Handle all timestamp conversions consistently
- Add null checks before calling `.toDate()`

**Effort**: 20 minutes
**Risk**: Low

---

### 3. ⚠️ Missing Null Checks in Search Service
**File**: `src/lib/services/searchService.js:39`
**Impact**: Search crashes when Firebase not initialized

**Problem**:
```javascript
const { db } = await import('../../api/firebase')
let q = query(collection(db, 'articles'), ...)  // db could be null!
```

If Firebase fails to initialize, db is null and search crashes.

**Fix Needed**:
```javascript
const { db } = await import('../../api/firebase')
if (!db) {
  console.warn('Firebase not initialized, using mock data')
  return filterArticles(allMockArticles, searchLower, filters)
}
```

**Effort**: 10 minutes
**Risk**: Low

---

### 4. ⚠️ Unhandled Promise in EditorWrite
**File**: `src/pages/EditorWrite.jsx:132`
**Impact**: Sync fails silently for unsaved articles

**Problem**:
```javascript
const handleSyncFromDoc = async () => {
  await googleDocsService.syncDocToArticle(googleDocId, articleId)
  // articleId could be undefined if article not yet created!
}
```

**Fix Needed**:
- Check if `articleId` exists before syncing
- Show error message if trying to sync without saved article
- Disable sync button until article is saved

**Effort**: 15 minutes
**Risk**: Low

---

### 5. ⚠️ Missing ARIA Labels for Accessibility
**Files**: Multiple components
**Impact**: Poor screen reader experience

**Problem**:
- Icon-only buttons without labels
- Interactive elements missing descriptions
- No keyboard navigation hints

**Examples**:
```jsx
<button onClick={handleMenu}>☰</button>  // No aria-label
<div onClick={handleClick}>...</div>     // Should be <button>
```

**Fix Needed**:
- Add `aria-label` to all icon buttons
- Convert clickable divs to semantic buttons
- Add focus indicators for keyboard navigation
- Test with screen reader (VoiceOver on Mac)

**Effort**: 1 hour
**Risk**: Low

---

### 6. ⚠️ Duplicate Firebase Configuration
**Files**: `src/firebase.js:7-14` and `src/api/firebase/config.js:11-18`
**Impact**: Maintenance overhead, potential inconsistency

**Problem**:
Firebase config is duplicated in two files. Updates need to be made twice.

**Fix Needed**:
- Keep config in one place (`src/api/firebase/config.js`)
- Import from there in other files
- Delete duplicate code

**Effort**: 15 minutes
**Risk**: Medium (test thoroughly after)

---

### 7. ⚠️ Race Conditions in Article Creation
**File**: `src/hooks/useArticles.js:37-72`
**Impact**: Inconsistent state between Firestore and Sheets

**Problem**:
```javascript
const ref = await addDoc(collection(db, ARTICLES), articleData)

// This may fail, leaving Firestore and Sheets out of sync
try {
  await googleSheetsService.syncArticleToSheet({ ...articleData, id: ref.id })
} catch (err) {
  console.warn('Failed to sync article to Sheets:', err)
}
```

If Sheets sync fails, data is inconsistent.

**Fix Needed**:
- Use Firebase transactions for atomic operations
- Implement retry logic for Sheets sync
- Add background sync queue for failed syncs
- Show user notification if sync fails

**Effort**: 45 minutes
**Risk**: Medium

---

## Low Priority Issues (10)

### 8. 💡 Console Logging in Production
**Files**: Multiple (50+ instances)
**Impact**: Performance, security (info leakage)

**Problem**:
Many console.log statements throughout the code. Some are wrapped in `NODE_ENV` checks, most are not.

**Fix Needed**:
- Create logger utility that respects environment
- Replace all console.log with logger
- Only log in development mode
- Use proper log levels (debug, info, warn, error)

**Effort**: 1 hour
**Risk**: Low

---

### 9. 💡 Hardcoded Mock Data
**Files**: `src/data/mockArticles.js`, multiple dashboards
**Impact**: Large bundle size, confusion about real vs mock data

**Problem**:
Mock data embedded directly in components and data files.

**Fix Needed**:
- Move all mock data to separate `src/mocks/` folder
- Only import mocks when Firebase unavailable
- Add clear visual indicator when using mock data
- Consider removing mocks entirely for production builds

**Effort**: 30 minutes
**Risk**: Low

---

### 10. 💡 Missing Loading States
**File**: `src/pages/SearchPage.jsx`
**Impact**: Poor UX during slow searches

**Problem**:
No loading indicator shown while search is running.

**Fix Needed**:
```jsx
{isLoading && <LoadingSpinner />}
{!isLoading && results.map(...)}
```

**Effort**: 10 minutes per page
**Risk**: Low

---

### 11. 💡 Mobile Responsiveness Issues
**Files**: Multiple CSS files
**Impact**: Poor experience on small screens

**Problem**:
- Tab navigation may overflow on screens < 320px
- Some modals don't fit on small screens
- Tables in dashboards not responsive

**Fix Needed**:
- Test on device with 320px width
- Add horizontal scroll for tables
- Make tabs scrollable on small screens
- Test all breakpoints (320px, 375px, 768px, 1024px)

**Effort**: 2 hours
**Risk**: Low

---

### 12. 💡 Missing PropTypes Validation
**Files**: All React components
**Impact**: Hard to catch bugs, poor developer experience

**Problem**:
No type checking on component props.

**Fix Needed - Option A (PropTypes)**:
```jsx
import PropTypes from 'prop-types'

ArticleCard.propTypes = {
  article: PropTypes.shape({
    title: PropTypes.string.isRequired,
    excerpt: PropTypes.string,
    imageUrl: PropTypes.string
  }).isRequired
}
```

**Fix Needed - Option B (TypeScript)**:
Convert entire project to TypeScript (larger effort).

**Effort**:
- PropTypes: 2 hours
- TypeScript: 8+ hours

**Risk**: Low (PropTypes), Medium (TypeScript)

---

### 13. 💡 Git Cleanup Needed
**Status**: Deleted files still referenced

**Problem**:
```bash
D src/hooks/useArticles.new.js
D src/hooks/useStaff.new.js
```

These deleted files show in git status.

**Fix Needed**:
```bash
git rm src/hooks/useArticles.new.js
git rm src/hooks/useStaff.new.js
git commit -m "Remove deleted files"
```

**Effort**: 2 minutes
**Risk**: None

---

### 14. 💡 No Error Boundaries
**Files**: Missing throughout app
**Impact**: Entire app crashes on component error

**Problem**:
One error in any component crashes the whole app.

**Fix Needed**:
```jsx
// src/components/ErrorBoundary.jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong. <button onClick={reload}>Reload</button></div>
    }
    return this.props.children
  }
}

// Wrap routes with ErrorBoundary
<ErrorBoundary>
  <Routes>...</Routes>
</ErrorBoundary>
```

**Effort**: 30 minutes
**Risk**: Low

---

### 15. 💡 No Loading Skeleton Screens
**Files**: All data-loading pages
**Impact**: Poor perceived performance

**Problem**:
Blank screen while data loads. Should show skeleton/placeholder content.

**Fix Needed**:
- Create skeleton components for articles, cards, lists
- Show skeletons during initial load
- Improves perceived performance

**Effort**: 1 hour
**Risk**: Low

---

### 16. 💡 No Image Optimization
**Files**: All image uploads
**Impact**: Slow page loads, large bandwidth usage

**Problem**:
Images uploaded at full resolution without compression.

**Fix Needed**:
- Compress images before upload
- Generate thumbnails for cards/previews
- Use lazy loading for images
- Consider using a CDN

**Effort**: 2 hours
**Risk**: Low

---

### 17. 💡 No Rate Limiting
**Files**: All API calls
**Impact**: Vulnerable to abuse, high Firebase costs

**Problem**:
No rate limiting on:
- Article creation
- Search queries
- Authentication attempts
- File uploads

**Fix Needed**:
- Implement rate limiting in Cloud Functions
- Add client-side throttling/debouncing
- Use Firebase App Check for abuse prevention

**Effort**: 2 hours
**Risk**: Medium

---

## Feature Enhancements (Bonus Ideas)

### 18. 📱 PWA Support
Make the app installable as a Progressive Web App:
- Add manifest.json
- Add service worker for offline support
- Enable "Add to Home Screen"

**Effort**: 2 hours

---

### 19. 🔍 Advanced Search
Enhance search functionality:
- Full-text search with Algolia or ElasticSearch
- Search suggestions/autocomplete
- Recent searches
- Search filters (date range, author, category)

**Effort**: 4 hours

---

### 20. 📊 Analytics Dashboard
Add proper analytics:
- Page views per article
- Popular articles
- User engagement metrics
- Traffic sources

**Effort**: 3 hours

---

### 21. 📧 Email Notifications
Notify users when:
- Article assigned to writer
- Article published
- Comments on their articles
- Role changed

**Effort**: 3 hours (requires email service like SendGrid)

---

### 22. 🎨 Theme Customization
Allow admins to customize:
- Brand colors
- Fonts
- Logo
- Layout templates

**Effort**: 2 hours

---

### 23. 💬 Comments System
Add article comments:
- Authenticated users can comment
- Editors can moderate
- Email notifications for replies

**Effort**: 4 hours

---

## Recommended Fix Order

### Quick Wins (< 30 minutes total)
1. Git cleanup (2 min)
2. Fix autoRotate forced setting (5 min)
3. Add null check in search service (10 min)
4. Fix EditorWrite promise handling (15 min)

### High Value (1-2 hours)
5. Add accessibility labels (1 hour)
6. Add console logging utility (1 hour)
7. Add loading skeletons (1 hour)
8. Fix timestamp handling (20 min)

### Nice to Have (2-4 hours)
9. Remove duplicate Firebase config (15 min)
10. Add PropTypes validation (2 hours)
11. Add error boundaries (30 min)
12. Clean up mock data (30 min)
13. Test mobile responsiveness (2 hours)

### Future Improvements (4+ hours)
14. Fix race conditions (45 min)
15. Add rate limiting (2 hours)
16. Image optimization (2 hours)
17. PWA support (2 hours)

---

## Total Remaining Issues

- **Medium Priority**: 7 issues
- **Low Priority**: 10 issues
- **Feature Enhancements**: 6 ideas

**Total**: 23 additional improvements possible

---

## Next Steps

**Choose your focus area:**

1. **Quick Fixes** (30 min) - Knock out 4 easy wins
2. **Accessibility** (1 hour) - Make the site usable for everyone
3. **Code Quality** (3 hours) - PropTypes, error boundaries, logging
4. **Performance** (4 hours) - Loading states, image optimization, rate limiting
5. **Features** (8+ hours) - Comments, analytics, PWA

**What would you like to fix first?**
