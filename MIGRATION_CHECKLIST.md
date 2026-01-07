# Backend Migration Checklist

## Phase 1: Preparation ✅ COMPLETE

- [x] Create new directory structure
- [x] Create API layer (firebase config, auth, firestore, storage)
- [x] Create service layer (articleService, staffService)
- [x] Create models/constants
- [x] Create new hook examples
- [x] Document architecture

## Phase 2: Gradual Migration

### Step 1: Update Firebase Imports

Replace old Firebase imports throughout the codebase:

#### Files to Update:
- [ ] `src/context/AuthContext.jsx`
- [ ] `src/pages/Login.jsx`
- [ ] Any component using `auth`, `db`, or `storage`

**Find and Replace**:
```javascript
// OLD
import { auth, db, storage } from '../firebase'
import { signInWithGoogle, signOutUser } from '../firebase'

// NEW
import { auth, db, storage } from '../api/firebase'
import { signInWithGoogle, signOutUser } from '../api/firebase'
```

### Step 2: Migrate Hooks (One at a time)

#### useArticles.js
- [ ] Backup current file: `cp useArticles.js useArticles.old.js`
- [ ] Replace with: `cp useArticles.new.js useArticles.js`
- [ ] Test article creation
- [ ] Test article updates
- [ ] Test article deletion
- [ ] Test article listing

#### useStaff.js
- [ ] Backup current file: `cp useStaff.js useStaff.old.js`
- [ ] Replace with: `cp useStaff.new.js useStaff.js`
- [ ] Test staff creation
- [ ] Test staff updates
- [ ] Test role management

#### useWorkflow.js
- [ ] Create new service: `workflowService.js`
- [ ] Update hook to use service
- [ ] Test workflow operations

### Step 3: Update Context Providers

#### AuthContext.jsx
- [ ] Update to use `src/api/firebase/auth.js`
- [ ] Test login flow
- [ ] Test logout flow
- [ ] Test auth state persistence

#### SettingsContext.jsx
- [ ] Update Firestore imports if using Firebase
- [ ] Test settings save/load

### Step 4: Update Pages and Components

Look for direct Firebase usage in:
- [ ] `src/pages/ArticlePage.jsx`
- [ ] `src/pages/EditorialDashboard.jsx`
- [ ] `src/pages/EditorWrite.jsx`
- [ ] `src/pages/AdminPanel.jsx`
- [ ] `src/pages/WritersDashboard.jsx`
- [ ] `src/components/ArticleAdmin.jsx`
- [ ] `src/components/StaffManager.jsx`
- [ ] Any other components with Firebase imports

### Step 5: Clean Up Old Files

Once migration is complete and tested:
- [ ] Remove `src/firebase.js`
- [ ] Remove `src/services/googleDriveService.js` (or migrate)
- [ ] Remove `src/services/googleIntegration.js` (or migrate)
- [ ] Remove `.old.js` backup files
- [ ] Remove `.new.js` files

## Testing Checklist

### Authentication
- [ ] Google sign-in works
- [ ] Sign out works
- [ ] Auth state persists on refresh
- [ ] Protected routes work

### Articles
- [ ] Can create article
- [ ] Can read article
- [ ] Can update article
- [ ] Can delete article
- [ ] Can view article list
- [ ] Can filter by category
- [ ] Can update status
- [ ] View count increments

### Staff
- [ ] Can create staff member
- [ ] Can read staff member
- [ ] Can update staff member
- [ ] Can delete staff member
- [ ] Can add/remove roles
- [ ] Can view staff list

### Storage
- [ ] Can upload images
- [ ] Can delete images
- [ ] Images display correctly
- [ ] Upload progress works

## Verification Steps

### 1. Check Console for Errors
```bash
# Run dev server
npm run dev

# Check browser console for:
# - Import errors
# - Firebase errors
# - Runtime errors
```

### 2. Test All CRUD Operations
- Create, Read, Update, Delete for each entity
- Verify data in Firebase Console

### 3. Test User Flows
- [ ] Writer creates article
- [ ] Editor reviews article
- [ ] Admin publishes article
- [ ] Viewer reads article

### 4. Check Network Tab
- Verify Firebase calls are working
- No 404s or failed requests
- Proper authentication headers

## Rollback Plan

If issues occur:

1. **Quick Rollback**: Restore `.old.js` files
   ```bash
   cp useArticles.old.js useArticles.js
   cp useStaff.old.js useStaff.js
   ```

2. **Full Rollback**: Git revert
   ```bash
   git stash
   git checkout [previous-commit]
   ```

## Performance Checklist

After migration:
- [ ] Check page load times
- [ ] Check Firebase read/write counts
- [ ] Verify no duplicate subscriptions
- [ ] Check for memory leaks
- [ ] Verify proper cleanup on unmount

## Documentation Updates

- [ ] Update README.md with new structure
- [ ] Update DEVELOPER_GUIDE.md
- [ ] Add JSDoc comments to new files
- [ ] Update API documentation
- [ ] Create architecture diagrams

## Communication

- [ ] Notify team of migration
- [ ] Share documentation
- [ ] Schedule code review
- [ ] Plan team walkthrough
- [ ] Update onboarding docs

## Post-Migration

- [ ] Monitor Firebase usage for 1 week
- [ ] Gather team feedback
- [ ] Create follow-up issues
- [ ] Plan next improvements
- [ ] Celebrate! 🎉
