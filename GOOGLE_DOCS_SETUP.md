# Google Docs Integration - Complete Setup

## What's Already Built

Your app has Google Docs integration in these locations:

1. **Main Page**: http://localhost:5173/google-docs
2. **Editor Dashboard**: http://localhost:5173/editor (click "📁 Google Drive" tab)
3. **Writer Dashboard**: http://localhost:5173/writer (click "📁 Google Drive" tab)
4. **Article Editor**: http://localhost:5173/editor/write (see "Google Docs Integration" section)

## Current Status

✅ **Working** - Integration is functional with mock data
⚠️ **Needs credentials** - Requires OAuth setup to create real Google Docs

## Quick Test (Mock Mode)

1. Open: http://localhost:5173/google-docs
2. Enter a title: "Test Article"
3. Click "Add Article"
4. Click "📝 Create Google Doc"
5. You'll see a mock doc created

## Setup Real Google Docs (15 minutes)

### Step 1: Enable Google APIs

1. Go to: https://console.cloud.google.com/apis/library?project=ibwheadlight-ee5a7
2. Search for and enable:
   - Google Docs API
   - Google Drive API

### Step 2: Create Credentials

1. Go to: https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7
2. Click "+ CREATE CREDENTIALS" → "API key"
3. Copy the API key
4. Click "+ CREATE CREDENTIALS" → "OAuth 2.0 Client ID"
5. Application type: "Web application"
6. Authorized JavaScript origins:
   - http://localhost:5173
   - https://ibwheadlight.com
7. Copy the Client ID

### Step 3: Update .env File

Edit `/Users/wfagan5911/school-newspaper/.env`:

```bash
# Replace these lines:
VITE_GOOGLE_API_KEY=your_google_api_key_here
VITE_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com

# With your actual credentials:
VITE_GOOGLE_API_KEY=AIza...your-actual-key
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
```

### Step 4: Restart Server

```bash
# Stop the current server (Ctrl+C)
# Start it again:
npm run dev
```

### Step 5: Test Real Integration

1. Open: http://localhost:5173/google-docs
2. Sign in with Google when prompted
3. Create an article
4. Click "Create Google Doc"
5. A real Google Doc will be created in your Drive!

## What You Can Do

- ✅ Create Google Docs for articles
- ✅ Open docs in Google Docs editor
- ✅ Sync content from docs to website
- ✅ Share docs with team members
- ✅ Link existing Google Docs to articles

## Need Help?

Run this command to test the integration:
```bash
open http://localhost:5173/google-docs
```

Or check the test page:
```bash
open http://localhost:5173/test-google-docs.html
```
