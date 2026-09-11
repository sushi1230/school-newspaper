# Get Your Google API Key

## Current Status

✅ **OAuth Client ID**: Configured
⚠️ **API Key**: Still needed

## Quick Steps to Get API Key

### Option 1: Check for Existing Key (Fastest)

1. Open: https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7
2. Look in the **"API Keys"** section
3. If you see a key there:
   - Click on it to view
   - Click "SHOW KEY"
   - Copy the key
   - Paste it when Claude asks

### Option 2: Create New Key (5 minutes)

1. Open: https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7
2. Click **"+ CREATE CREDENTIALS"**
3. Select **"API key"**
4. Copy the key that appears
5. (Recommended) Click **"RESTRICT KEY"**:
   - Application restrictions: **HTTP referrers**
   - Add referrers:
     - `http://localhost:*`
     - `https://ibwheadlight-ee5a7.web.app/*`
     - `https://ibwheadlight.com/*`
   - API restrictions: **Restrict key**
   - Select:
     - ✓ Google Docs API
     - ✓ Google Drive API
   - Click **"Save"**
6. Paste the key when Claude asks

## What Happens Next

Once you provide the API key, Claude will:
1. Update your `.env` file
2. Restart the dev server
3. Test the Google Docs integration
4. Show you how to create your first article with Google Docs!

## Your OAuth Client ID (Already Configured)

```
956425352524-ig34s4v00nush13i38ia43vi6t2vtpg2.apps.googleusercontent.com
```

## Need Help?

The test page should be open in your browser. It will show:
- ✅ What's configured
- ⚠️ What's missing
- Instructions for next steps
