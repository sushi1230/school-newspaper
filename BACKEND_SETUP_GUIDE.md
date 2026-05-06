# Backend Setup & Deployment Guide
## School Newspaper - Google Drive/Docs Integration

---

## Current Status

### ✅ Completed
1. **Website deployed** to https://ibwheadlight-ee5a7.web.app
2. **20 articles migrated** from old ibwheadlight.com to Firestore
3. **Backend code ready** with full Google Drive/Docs integration
4. **Google Service Account configured** with credentials in `functions/.env`

### ⚠️ Action Required
- **Upgrade to Blaze Plan** required to deploy Cloud Functions

---

## Firebase Plan Upgrade

### Why Upgrade is Needed
Cloud Functions require the **Blaze (pay-as-you-go) plan** because they:
- Run server-side code
- Make external API calls (Google Drive/Docs)
- Use Cloud Build for deployment

### Cost Estimate
- **Free tier included**: 2M invocations/month, 400K GB-seconds/month
- **Beyond free tier**: ~$0.40 per million invocations
- **Typical school newspaper usage**: Should stay within free tier

### How to Upgrade
1. Visit: https://console.firebase.google.com/project/ibwheadlight-ee5a7/usage/details
2. Click "Modify Plan"
3. Select "Blaze (pay-as-you-go)"
4. Add billing information
5. Confirm upgrade

**Note**: You'll only be charged for usage beyond the generous free tier.

---

## Backend Features Already Built

Your backend (`functions/index.js`) includes these powerful features:

### 1. Google Drive Integration
- `createArticleDoc` - Create Google Docs for new articles
- `shareDoc` - Share documents with writers/editors
- `watchDocument` - Monitor doc changes
- `checkDocumentChanges` - Auto-sync changes (runs every 5 minutes)

### 2. Google Docs Integration
- `getDocContent` - Fetch doc content with formatting
- `updateDocContent` - Edit docs programmatically
- `syncDocToArticle` - Sync Google Doc → Firestore article

### 3. Google Sheets Integration
- `syncArticleToSheet` - Sync article to tracking spreadsheet
- `syncAllArticlesToSheet` - Bulk sync all articles
- `getSpreadsheetInfo` - Get spreadsheet URL and metadata
- `initializeArticlesSpreadsheet` - Set up spreadsheet structure

### 4. User & Role Management
- `onUserCreate` - Auto-create user profiles
- `updateUserRole` - Admin role management
- `getUserRole` - Check user permissions
- `listUsers` - Admin user list

### 5. Analytics & Tracking
- `trackArticleView` - Track article views
- `aggregateDailyAnalytics` - Daily stats (runs daily)
- `addComment` - Article commenting system

### 6. Notifications
- `createNotification` - In-app notifications
- `sendEmailNotification` - Email notifications (optional)
- `onNotificationCreated` - Auto-send emails

---

## Google Service Account Setup

### Current Configuration ✅
Your service account is already set up:

```
Email: headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com
Drive Folder: 1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7
```

### Required APIs (Auto-enabled on deployment)
- Google Drive API
- Google Docs API
- Google Sheets API

### Permissions Needed
Make sure your service account has:
1. **Edit access** to your Google Drive folder
2. **Domain-wide delegation** (optional, for advanced features)

To grant access:
1. Open your Drive folder: https://drive.google.com/drive/folders/1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7
2. Click "Share"
3. Add: `headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com`
4. Set permission: "Editor"

---

## Deployment Steps (After Upgrading to Blaze)

### 1. Deploy Functions
```bash
cd /Users/wfagan5911/school-newspaper
npm run firebase:deploy
# OR
npx firebase deploy --only functions
```

Expected deployment time: 5-10 minutes

### 2. Set Up Google Sheets (Optional)
If you want article tracking in a spreadsheet:

```bash
# Create a new Google Spreadsheet
# Share it with your service account email
# Copy the spreadsheet ID from the URL

# Set the spreadsheet ID
npx firebase functions:config:set google.spreadsheet_id="YOUR_SPREADSHEET_ID"

# OR add to functions/.env:
echo 'ARTICLES_SPREADSHEET_ID="YOUR_SPREADSHEET_ID"' >> functions/.env

# Redeploy
npx firebase deploy --only functions
```

### 3. Initialize Spreadsheet Headers
After deploying, run this from your app (as admin):
```javascript
import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();
const initSpreadsheet = httpsCallable(functions, 'initializeArticlesSpreadsheet');
await initSpreadsheet();
```

---

## Testing the Integration

### Test Google Drive Integration

1. **Create an Article with Google Doc**
   ```javascript
   const createDoc = httpsCallable(functions, 'createArticleDoc');
   const result = await createDoc({ title: "Test Article" });
   console.log(result.data); // { docId: "...", link: "..." }
   ```

2. **Sync Doc to Article**
   ```javascript
   const syncDoc = httpsCallable(functions, 'syncDocToArticle');
   await syncDoc({
     docId: "YOUR_GOOGLE_DOC_ID",
     articleId: "YOUR_ARTICLE_ID"
   });
   ```

3. **Share Doc with Writer**
   ```javascript
   const shareDoc = httpsCallable(functions, 'shareDoc');
   await shareDoc({
     docId: "YOUR_GOOGLE_DOC_ID",
     email: "writer@example.com",
     role: "writer"
   });
   ```

### Test Google Sheets Integration

```javascript
const syncToSheet = httpsCallable(functions, 'syncArticleToSheet');
await syncToSheet({ article: yourArticleObject });
```

---

## Frontend Integration

Your frontend already has Google Drive components built:

### Current Implementation
- `src/components/GoogleDriveIntegration.jsx` - Drive UI component
- `src/services/googleDriveService.js` - Mock Drive service
- `src/services/googleSheetsService.js` - Sheets service with fallback

### Updating to Use Real Backend

The frontend services already detect Cloud Functions automatically:
```javascript
// In googleSheetsService.js
async function getFns() {
  if (_functions) return _functions
  if (!app) return null
  try {
    const { getFunctions } = await import('firebase/functions')
    _functions = getFunctions(app)
    return _functions  // Uses real functions if available
  } catch {
    return null  // Falls back to mock
  }
}
```

**No code changes needed!** Once you deploy functions, the frontend will automatically use them.

---

## Productivity Features

### Auto-Sync Google Docs
Articles with linked Google Docs are automatically checked for updates every 5 minutes. When changes are detected:
- Article content is synced to Firestore
- Notifications are sent to authors/editors
- Last sync timestamp is updated

### Article Tracking Spreadsheet
Keep a master spreadsheet of all articles with:
- Article ID, Title, Writers, Editors
- Status, Category, Views
- Google Doc links
- Last modified & published dates

Updates automatically when articles change!

### Workflow Features
- **Document creation**: Auto-create Google Docs when articles are created
- **Permission management**: Automatically share docs with assigned writers/editors
- **Change notifications**: Get notified when collaborators edit docs
- **Content sync**: Pull formatted content from Google Docs to website

---

## Troubleshooting

### "Permission Denied" when creating docs
- Check that service account has Edit access to Drive folder
- Verify `DRIVE_FOLDER_ID` is correct in `functions/.env`

### "Missing credentials" error
- Ensure `functions/.env` contains all required variables:
  - `GOOGLE_CLIENT_EMAIL`
  - `GOOGLE_PRIVATE_KEY`
  - `DRIVE_FOLDER_ID`

### Functions not appearing after deployment
- Wait 2-3 minutes for deployment to complete
- Check Firebase Console → Functions tab
- Look for deployment errors in logs

### Frontend still using mocks
- Clear browser cache
- Check that functions are deployed: `npx firebase functions:list`
- Verify Firebase config in `src/firebase.js` has correct project ID

---

## Environment Variables Reference

### Required (Already Set ✅)
```env
GOOGLE_CLIENT_EMAIL=headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----...-----END PRIVATE KEY-----
DRIVE_FOLDER_ID=1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7
```

### Optional
```env
ARTICLES_SPREADSHEET_ID=<your-spreadsheet-id>
```

Location: `/Users/wfagan5911/school-newspaper/functions/.env`

---

## Security Checklist

- ✅ Service account credentials in `.env` (not in code)
- ✅ `.env` in `.gitignore`
- ✅ Firestore security rules enforced
- ✅ Functions require authentication for sensitive operations
- ⚠️ **TODO**: Set up rate limiting for public functions
- ⚠️ **TODO**: Configure CORS for production domain

---

## Next Steps

1. **Upgrade to Blaze Plan** (required)
   - Visit: https://console.firebase.google.com/project/ibwheadlight-ee5a7/usage/details

2. **Grant Drive Permissions**
   - Share folder with service account
   - Visit: https://drive.google.com/drive/folders/1DXSa6NabC3VhQ2lGTKPe7tw-uBp1R5V7

3. **Deploy Functions**
   ```bash
   npx firebase deploy --only functions
   ```

4. **Test Integration**
   - Create a test article with Google Doc
   - Verify doc creation and syncing
   - Test spreadsheet integration

5. **Optional: Set up Email Notifications**
   ```bash
   npx firebase functions:config:set email.user="your-email@gmail.com" email.pass="app-password"
   ```

---

## Support & Documentation

- **Firebase Functions**: https://firebase.google.com/docs/functions
- **Google Drive API**: https://developers.google.com/drive
- **Google Docs API**: https://developers.google.com/docs
- **Google Sheets API**: https://developers.google.com/sheets

---

**Questions?** Check the inline code comments in `functions/index.js` for detailed function documentation.
