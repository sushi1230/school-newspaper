# Google Drive/Docs Integration - FREE TIER Setup
## No Blaze Plan Required! 🎉

This guide shows you how to integrate Google Drive and Docs **without Cloud Functions** using client-side OAuth 2.0.

---

## How It Works

Instead of server-side functions:
- ✅ Users sign in with their Google accounts (OAuth 2.0)
- ✅ Browser makes API calls directly to Google Drive/Docs
- ✅ No Cloud Functions needed
- ✅ Works on **FREE Firebase plan**
- ✅ Users can only access their own Google Drive (more secure!)

---

## Step 1: Enable Google APIs

### 1.1 Go to Google Cloud Console
Visit: https://console.cloud.google.com/apis/dashboard?project=ibwheadlight-ee5a7

### 1.2 Enable Required APIs
Click "Enable APIs and Services" and enable:
- ✅ Google Drive API
- ✅ Google Docs API
- ✅ Google Sheets API (optional)

---

## Step 2: Create OAuth 2.0 Credentials

### 2.1 Go to Credentials Page
Visit: https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7

### 2.2 Configure OAuth Consent Screen
1. Click "OAuth consent screen" tab
2. Select "External" (unless you have a Google Workspace domain)
3. Fill in:
   - **App name**: The Headlight
   - **User support email**: Your school email
   - **Developer contact**: Your school email
4. Add scopes:
   - `https://www.googleapis.com/auth/drive.file`
   - `https://www.googleapis.com/auth/documents`
   - `https://www.googleapis.com/auth/spreadsheets` (optional)
5. Add test users: Your email and any editors' emails
6. Click "Save and Continue"

### 2.3 Create OAuth Client ID
1. Click "Credentials" tab
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: "Web application"
4. Name: "The Headlight Web App"
5. **Authorized JavaScript origins**:
   - `http://localhost:5173` (for development)
   - `https://ibwheadlight-ee5a7.web.app` (for production)
6. **Authorized redirect URIs**:
   - `http://localhost:5173` (for development)
   - `https://ibwheadlight-ee5a7.web.app` (for production)
7. Click "Create"

### 2.4 Copy Your Client ID
You'll see a popup with:
- **Client ID**: `something.apps.googleusercontent.com`
- Copy this - you'll need it in Step 3

---

## Step 3: Update Your Website Configuration

### 3.1 Add OAuth Client ID to Environment Variables

Open `.env` file and add:
```env
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE.apps.googleusercontent.com
```

Replace `YOUR_CLIENT_ID_HERE` with the actual Client ID from Step 2.4.

### 3.2 Rebuild and Deploy
```bash
npm run build
npx firebase deploy --only hosting
```

---

## Step 4: How Users Will Use It

### For Writers/Editors:
1. Click "Sign in with Google" on your website
2. Grant permission to access Google Drive
3. Create articles - Google Docs are created in their own Drive
4. Share docs with collaborators as needed
5. Sync content to website when ready

### For Admins:
1. Create a shared Google Drive folder
2. Share it with all writers/editors
3. Everyone works in the shared folder
4. All docs are accessible to the team

---

## Features Available on Free Tier

### ✅ What Works:
- Create Google Docs for articles
- Edit docs in Google Docs interface
- Sync doc content to Firestore
- Share docs with other users
- Real-time collaboration in Google Docs
- Access to full Google Docs formatting
- Image uploads via Google Drive

### ⚠️ Limitations vs Blaze Plan:
- Users must sign in with Google (not automatic)
- Can't auto-create docs on behalf of users
- No automated background sync (manual sync button)
- No email notifications (use in-app notifications)
- No scheduled tasks

### 💡 Workarounds:
- **Manual sync**: Add "Sync from Google Doc" button
- **Notifications**: Use Firebase Cloud Messaging (free tier)
- **Collaboration**: Share Drive folder with team
- **Automation**: Use Google Apps Script (free)

---

## Alternative: Google Apps Script (Advanced)

If you want some automation without Cloud Functions:

### Create a Google Apps Script
1. Visit: https://script.google.com
2. Create new project
3. Add triggers for:
   - Document changes
   - Form submissions
   - Time-based updates

### Example: Auto-sync Script
```javascript
// In Google Apps Script
function syncToFirestore() {
  // Get doc content
  var doc = DocumentApp.getActiveDocument();
  var content = doc.getBody().getText();

  // Send to your website via webhook
  UrlFetchApp.fetch('https://ibwheadlight-ee5a7.web.app/api/sync', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      docId: doc.getId(),
      content: content
    })
  });
}
```

---

## Recommended Setup for Free Tier

### Option 1: Simple & Direct (Recommended)
1. Users sign in with Google
2. Create/edit docs in their own Drive
3. Manual "Import from Google Doc" button
4. Best for: Small teams, simple workflow

### Option 2: Shared Folder
1. Create one shared Google Drive folder
2. All team members have access
3. Everyone works in shared folder
4. Manual sync when ready to publish
5. Best for: Collaborative teams

### Option 3: Hybrid Approach
1. Writers create docs in own Drive
2. Share with editor when ready
3. Editor reviews and syncs to website
4. Published articles stored in Firestore
5. Best for: Editorial workflow

---

## Testing the Integration

After completing Steps 1-3, test by:

1. **Visit your website**: https://ibwheadlight-ee5a7.web.app
2. **Sign in with Google**
3. **Go to Editor Dashboard**
4. **Click "Create Article with Google Doc"**
5. **Grant permissions when prompted**
6. **Google Doc should open in new tab**
7. **Write content in Google Docs**
8. **Click "Sync from Google Doc" in your CMS**
9. **Article content should update**

---

## Troubleshooting

### "Access blocked: Authorization Error"
- Your app isn't verified yet
- Click "Advanced" → "Go to The Headlight (unsafe)"
- This only happens during testing
- To fix: Verify your app in Google Cloud Console (not required for school use)

### "Invalid client ID"
- Check that Client ID in `.env` is correct
- Make sure you rebuilt: `npm run build`
- Verify authorized domains in Google Cloud Console

### "Permission denied"
- Check OAuth scopes in Google Cloud Console
- Make sure you added the correct scopes
- User needs to re-authorize if scopes changed

### Can't create docs
- Verify Google Drive API is enabled
- Check browser console for errors
- Make sure user granted Drive permissions

---

## Cost Comparison

### Blaze Plan (What you'd need for Cloud Functions):
- Requires credit card
- Pay for function executions beyond free tier
- Estimated: $0-10/month for school newspaper

### Free Tier (Client-side approach):
- ✅ **$0/month forever**
- ✅ No credit card required
- ✅ Works great for school newspapers
- ⚠️ Slightly more manual (but still easy!)

---

## Next Steps

1. ✅ Complete Step 1: Enable Google APIs
2. ✅ Complete Step 2: Create OAuth credentials
3. ✅ Complete Step 3: Update `.env` file
4. ✅ Rebuild and deploy: `npm run build && npx firebase deploy --only hosting`
5. ✅ Test on your website
6. ✅ Share with your team!

---

## Questions?

**Q: Is this as good as Cloud Functions?**
A: For most school newspapers, yes! The main difference is writers sign in with Google and sync manually.

**Q: Can we upgrade later?**
A: Yes! If you get budget for Blaze plan, the backend functions are already built and ready to deploy.

**Q: Is it secure?**
A: Actually MORE secure - users only access their own Google Drive, not a shared service account.

**Q: How many users can we have?**
A: Unlimited! OAuth has no user limits on free tier.

---

**You're ready to go! Start with Step 1 above.** 🚀
