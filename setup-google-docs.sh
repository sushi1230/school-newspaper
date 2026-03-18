#!/bin/bash

# Google Docs Integration Setup Script
# This script helps configure Google Docs integration for The Headlight CMS

set -e  # Exit on error

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  📝 Google Docs Integration Setup for The Headlight CMS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found!"
    echo "Install it with: npm install -g firebase-tools"
    exit 1
fi

# Check if user is logged in to Firebase
echo "🔍 Checking Firebase authentication..."
if ! firebase projects:list &> /dev/null; then
    echo "❌ Not logged in to Firebase!"
    echo "Run: firebase login"
    exit 1
fi

echo "✅ Firebase CLI ready"
echo ""

# Get current Firebase project
CURRENT_PROJECT=$(firebase use 2>/dev/null | grep "active" | awk '{print $4}' || echo "")
if [ -z "$CURRENT_PROJECT" ]; then
    echo "⚠️  No Firebase project selected"
    echo "📋 Available projects:"
    firebase projects:list
    echo ""
    read -p "Enter your Firebase project ID: " CURRENT_PROJECT
    firebase use "$CURRENT_PROJECT"
fi

echo "📦 Using Firebase project: $CURRENT_PROJECT"
echo ""

# Step 1: Check if APIs are enabled
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 1: Enable Google APIs"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Please enable these APIs in Google Cloud Console:"
echo "  1. Google Docs API"
echo "  2. Google Drive API"
echo "  3. Google Sheets API"
echo ""
echo "🌐 Opening Google Cloud Console..."
sleep 2
open "https://console.cloud.google.com/apis/library?project=$CURRENT_PROJECT" 2>/dev/null || \
    echo "Visit: https://console.cloud.google.com/apis/library?project=$CURRENT_PROJECT"
echo ""
read -p "Press ENTER after enabling all APIs..."
echo "✅ APIs enabled"
echo ""

# Step 2: Service Account
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 2: Create Service Account"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 Opening Service Accounts page..."
sleep 2
open "https://console.cloud.google.com/iam-admin/serviceaccounts?project=$CURRENT_PROJECT" 2>/dev/null || \
    echo "Visit: https://console.cloud.google.com/iam-admin/serviceaccounts?project=$CURRENT_PROJECT"
echo ""
echo "Create a service account:"
echo "  1. Click 'CREATE SERVICE ACCOUNT'"
echo "  2. Name: headlight-cms"
echo "  3. Role: Editor"
echo "  4. Click 'CREATE AND CONTINUE'"
echo "  5. Click 'DONE'"
echo ""
read -p "Press ENTER after creating service account..."
echo ""

# Step 3: Download Service Account Key
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 3: Download Service Account Key"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Download the service account key:"
echo "  1. Click on the service account you just created"
echo "  2. Go to 'KEYS' tab"
echo "  3. Click 'ADD KEY' → 'Create new key'"
echo "  4. Choose 'JSON' format"
echo "  5. Save the file to this directory"
echo ""
read -p "Enter the path to your service account JSON file: " SERVICE_ACCOUNT_FILE

if [ ! -f "$SERVICE_ACCOUNT_FILE" ]; then
    echo "❌ File not found: $SERVICE_ACCOUNT_FILE"
    exit 1
fi

echo "✅ Service account file found"
echo ""

# Extract credentials from JSON
if command -v jq &> /dev/null; then
    CLIENT_EMAIL=$(cat "$SERVICE_ACCOUNT_FILE" | jq -r '.client_email')
    PRIVATE_KEY=$(cat "$SERVICE_ACCOUNT_FILE" | jq -r '.private_key' | sed 's/$/\\n/g' | tr -d '\n')
    echo "📧 Service Account Email: $CLIENT_EMAIL"
else
    echo "⚠️  jq not installed - using manual input"
    read -p "Enter service account email: " CLIENT_EMAIL
    echo "Note: You'll need to configure private_key manually"
fi
echo ""

# Step 4: Create Google Drive Folder
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 4: Create Google Drive Folder"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 Opening Google Drive..."
sleep 2
open "https://drive.google.com/drive/my-drive" 2>/dev/null || \
    echo "Visit: https://drive.google.com/drive/my-drive"
echo ""
echo "Create a folder for article documents:"
echo "  1. Create a new folder (e.g., 'Headlight Articles 2026')"
echo "  2. Right-click → Share"
echo "  3. Add this email: $CLIENT_EMAIL"
echo "  4. Give 'Editor' permission"
echo "  5. Copy the folder ID from the URL"
echo ""
echo "Example URL: https://drive.google.com/drive/folders/FOLDER_ID_HERE"
echo ""
read -p "Enter your Google Drive folder ID: " DRIVE_FOLDER_ID
echo "✅ Drive folder ID: $DRIVE_FOLDER_ID"
echo ""

# Step 5: Configure Firebase Functions
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 5: Configure Firebase Functions"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Use Firebase Secrets (recommended for production)
echo "Choose configuration method:"
echo "  1. Firebase Secrets (recommended - more secure)"
echo "  2. Environment Variables (simpler - less secure)"
read -p "Enter choice (1 or 2): " CONFIG_METHOD

if [ "$CONFIG_METHOD" == "1" ]; then
    echo ""
    echo "Setting up Firebase Secrets..."
    echo ""

    echo "Setting GOOGLE_CLIENT_EMAIL..."
    echo "$CLIENT_EMAIL" | firebase functions:secrets:set GOOGLE_CLIENT_EMAIL

    echo "Setting GOOGLE_PRIVATE_KEY..."
    if command -v jq &> /dev/null; then
        cat "$SERVICE_ACCOUNT_FILE" | jq -r '.private_key' | firebase functions:secrets:set GOOGLE_PRIVATE_KEY
    else
        echo "Please paste the private_key from your JSON file:"
        firebase functions:secrets:set GOOGLE_PRIVATE_KEY
    fi

    echo "Setting DRIVE_FOLDER_ID..."
    echo "$DRIVE_FOLDER_ID" | firebase functions:secrets:set DRIVE_FOLDER_ID

    echo ""
    echo "✅ Secrets configured!"

    # Update functions to use secrets
    echo ""
    echo "⚠️  IMPORTANT: Update functions/index.js to use secrets:"
    echo "Replace process.env.GOOGLE_CLIENT_EMAIL with process.env.GOOGLE_CLIENT_EMAIL"
    echo "(Secrets are accessed the same way as env vars)"

else
    echo ""
    echo "Setting up environment variables..."
    echo ""

    if command -v jq &> /dev/null; then
        firebase functions:config:set \
            google.client_email="$CLIENT_EMAIL" \
            google.private_key="$PRIVATE_KEY" \
            google.drive_folder_id="$DRIVE_FOLDER_ID"
    else
        echo "Please run this command manually:"
        echo ""
        echo "firebase functions:config:set \\"
        echo "  google.client_email=\"$CLIENT_EMAIL\" \\"
        echo "  google.private_key=\"PASTE_ESCAPED_PRIVATE_KEY_HERE\" \\"
        echo "  google.drive_folder_id=\"$DRIVE_FOLDER_ID\""
    fi

    echo ""
    echo "✅ Environment variables configured!"
fi

echo ""

# Step 6: Update .env file
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 6: Update .env File"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ ! -f ".env" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
fi

# Update or add DRIVE_FOLDER_ID
if grep -q "VITE_GOOGLE_DRIVE_FOLDER_ID" .env; then
    sed -i.bak "s|VITE_GOOGLE_DRIVE_FOLDER_ID=.*|VITE_GOOGLE_DRIVE_FOLDER_ID=$DRIVE_FOLDER_ID|" .env
else
    echo "VITE_GOOGLE_DRIVE_FOLDER_ID=$DRIVE_FOLDER_ID" >> .env
fi

echo "✅ Updated .env file"
echo ""

# Step 7: Install Dependencies and Deploy
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "STEP 7: Install Dependencies & Deploy"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

read -p "Install dependencies and deploy now? (y/n): " DEPLOY_NOW

if [ "$DEPLOY_NOW" == "y" ] || [ "$DEPLOY_NOW" == "Y" ]; then
    echo ""
    echo "📦 Installing Cloud Functions dependencies..."
    cd functions
    npm install
    cd ..

    echo ""
    echo "🚀 Deploying Cloud Functions..."
    firebase deploy --only functions

    echo ""
    echo "✅ Deployment complete!"
else
    echo ""
    echo "⏭️  Skipping deployment. Run manually when ready:"
    echo "  cd functions && npm install && cd .."
    echo "  firebase deploy --only functions"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 Google Docs Integration Setup Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "✅ Service account created"
echo "✅ Drive folder configured"
echo "✅ Firebase functions configured"
echo "✅ Environment variables set"
echo ""
echo "🧪 Test it:"
echo "  1. Go to Writer Dashboard"
echo "  2. Click 'Create Doc' on an assignment"
echo "  3. Verify Google Doc is created in Drive folder"
echo ""
echo "📊 Verify setup:"
echo "  firebase functions:config:get"
echo "  firebase functions:list"
echo ""
echo "📝 Next steps:"
echo "  - Test document creation"
echo "  - Set up word count sync (see WORKFLOW_DEPLOYMENT_GUIDE.md)"
echo "  - Enable email notifications (optional)"
echo ""
echo "Need help? Check:"
echo "  - GOOGLE_DOCS_FIX.md"
echo "  - firebase functions:log"
echo ""
echo "Happy writing! 🚀"
