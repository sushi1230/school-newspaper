# Google Docs Integration Setup Guide

This guide will help you set up Google OAuth credentials for the Google Docs integration.

## Prerequisites
- Access to Google Cloud Console
- Admin access to your Firebase project

## Step 1: Enable Google APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: `ibwheadlight-ee5a7`
3. Navigate to **APIs & Services > Library**
4. Enable the following APIs:
   - **Google Docs API**
   - **Google Drive API**
   - **Google Sheets API** (optional, for spreadsheet integration)

## Step 2: Create OAuth 2.0 Credentials

### Get API Key

1. Go to **APIs & Services > Credentials**
2. Click **+ CREATE CREDENTIALS** > **API key**
3. Copy the API key
4. Click **Edit API key** and restrict it:
   - **Application restrictions**: HTTP referrers (web sites)
   - Add your domains:
     - `http://localhost:*`
     - `https://ibwheadlight-ee5a7.web.app/*`
     - `https://ibwheadlight-ee5a7.firebaseapp.com/*`
     - `https://ibwheadlight.com/*` (if custom domain)
   - **API restrictions**: Restrict key to these APIs:
     - Google Docs API
     - Google Drive API
     - Google Sheets API

### Create OAuth 2.0 Client ID

1. Still in **APIs & Services > Credentials**
2. Click **+ CREATE CREDENTIALS** > **OAuth client ID**
3. If prompted, configure the OAuth consent screen first:
   - User Type: **External**
   - App name: `IBW Headlight CMS`
   - User support email: Your email
   - Developer contact: Your email
   - Scopes: Add the following scopes:
     - `https://www.googleapis.com/auth/drive.file`
     - `https://www.googleapis.com/auth/documents`
     - `https://www.googleapis.com/auth/drive.readonly`
   - Test users: Add your email
   - Click **Save and Continue**

4. Create the OAuth client:
   - Application type: **Web application**
   - Name: `School Newspaper Web Client`
   - Authorized JavaScript origins:
     - `http://localhost:5173`
     - `http://localhost:4173`
     - `https://ibwheadlight-ee5a7.web.app`
     - `https://ibwheadlight-ee5a7.firebaseapp.com`
     - `https://ibwheadlight.com` (if using custom domain)
   - Authorized redirect URIs:
     - `http://localhost:5173`
     - `https://ibwheadlight-ee5a7.web.app`
     - `https://ibwheadlight-ee5a7.firebaseapp.com`

5. Click **CREATE**
6. Copy the **Client ID** (it will look like: `xxxxx.apps.googleusercontent.com`)

## Step 3: Update Environment Variables

Edit your `.env` file and update these values:

```bash
# Replace these with your actual credentials
VITE_GOOGLE_API_KEY=your_api_key_from_step_2
VITE_GOOGLE_CLIENT_ID=your_client_id_from_step_2.apps.googleusercontent.com

# Optional: Set your Google Drive folder ID for storing articles
# (Create a folder in Google Drive and get its ID from the URL)
VITE_GOOGLE_DRIVE_FOLDER_ID=your_drive_folder_id_here
```

## Step 4: Create Google Drive Folder (Optional)

1. Go to [Google Drive](https://drive.google.com/)
2. Create a new folder called "School Newspaper Articles"
3. Right-click the folder > **Get link** > **Copy link**
4. The folder ID is the last part of the URL:
   `https://drive.google.com/drive/folders/FOLDER_ID_HERE`
5. Share the folder with your service account email if using Cloud Functions:
   `headlightibw@ibwheadlight-ee5a7.iam.gserviceaccount.com`

## Step 5: Test the Integration

Run the development server:

```bash
npm run dev
```

Test the integration:
1. Sign in with your Google account
2. Navigate to the article creation page
3. Create a new article with Google Doc
4. Verify the Google Doc is created and linked

## Troubleshooting

### "OAuth client not configured" error
- Make sure you added all authorized origins and redirect URIs
- Check that the client ID matches exactly in your `.env`

### "Access blocked: This app's request is invalid"
- Complete the OAuth consent screen configuration
- Add your email as a test user

### "API key not valid" error
- Check API key restrictions
- Make sure you enabled the required APIs
- Verify the referrer matches your domain

## What's Working Now

With client-side integration:
- ✅ Create Google Docs for articles
- ✅ Sync Google Doc content to Firestore
- ✅ Share documents with collaborators
- ✅ View and edit docs via links

Without Cloud Functions (requires Blaze plan):
- ❌ Automatic document change detection
- ❌ Server-side document operations
- ❌ Background syncing

## Next Steps

To enable full server-side features:
1. Upgrade to Firebase Blaze plan
2. Deploy Cloud Functions: `firebase deploy --only functions`
3. Your service account is already configured in `functions/.env`

---

**Need help?** Check the existing documentation in:
- `GOOGLE_DOCS_INTEGRATION.md`
- `GOOGLE_DOCS_QUICKSTART.md`
