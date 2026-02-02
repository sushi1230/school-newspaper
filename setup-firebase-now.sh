#!/bin/bash
# Firebase Authentication Setup Script
# This script will help you complete Firebase setup in 2 minutes

set -e

echo "🔥 Firebase Authentication Setup"
echo "================================"
echo ""

# Check if Firebase CLI is authenticated
if npx firebase-tools projects:list --project demo-school-newspaper 2>&1 | grep -q "Failed to authenticate"; then
    echo "📝 Step 1: Authenticate with Firebase"
    echo "--------------------------------------"
    echo "Opening browser for Firebase authentication..."
    echo ""
    npx firebase-tools login
    echo ""
fi

echo "✅ Firebase CLI authenticated!"
echo ""

# Get the project info
echo "📦 Step 2: Getting Firebase project configuration..."
echo "---------------------------------------------------"

# Try to get SDK config
CONFIG=$(npx firebase-tools apps:sdkconfig web --project demo-school-newspaper 2>&1 || echo "")

if [ -z "$CONFIG" ] || echo "$CONFIG" | grep -q "No web apps found"; then
    echo "⚠️  No web app found. Creating one..."
    npx firebase-tools apps:create web --project demo-school-newspaper school-newspaper-web
    CONFIG=$(npx firebase-tools apps:sdkconfig web --project demo-school-newspaper 2>&1)
fi

echo "$CONFIG"
echo ""

# Extract config values and update .env
echo "📝 Step 3: Updating .env file..."
echo "--------------------------------"

# Parse the config output to extract values
API_KEY=$(echo "$CONFIG" | grep -o 'apiKey: "[^"]*"' | cut -d'"' -f2 || echo "")
AUTH_DOMAIN=$(echo "$CONFIG" | grep -o 'authDomain: "[^"]*"' | cut -d'"' -f2 || echo "")
PROJECT_ID=$(echo "$CONFIG" | grep -o 'projectId: "[^"]*"' | cut -d'"' -f2 || echo "demo-school-newspaper")
STORAGE_BUCKET=$(echo "$CONFIG" | grep -o 'storageBucket: "[^"]*"' | cut -d'"' -f2 || echo "")
MESSAGING_SENDER_ID=$(echo "$CONFIG" | grep -o 'messagingSenderId: "[^"]*"' | cut -d'"' -f2 || echo "")
APP_ID=$(echo "$CONFIG" | grep -o 'appId: "[^"]*"' | cut -d'"' -f2 || echo "")

# Update .env file
cat > .env << EOF
# ============================================
# FIREBASE CONFIGURATION
# ============================================
VITE_FIREBASE_API_KEY=${API_KEY}
VITE_FIREBASE_AUTH_DOMAIN=${AUTH_DOMAIN}
VITE_FIREBASE_PROJECT_ID=${PROJECT_ID}
VITE_FIREBASE_STORAGE_BUCKET=${STORAGE_BUCKET}
VITE_FIREBASE_MESSAGING_SENDER_ID=${MESSAGING_SENDER_ID}
VITE_FIREBASE_APP_ID=${APP_ID}
VITE_FIREBASE_FUNCTIONS_REGION=us-central1

# ============================================
# GOOGLE CLOUD / GOOGLE APIS CONFIGURATION
# ============================================
VITE_GOOGLE_API_KEY=your_google_api_key_here
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com

# ============================================
# GOOGLE SHEETS & DRIVE CONFIGURATION
# ============================================
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=your_assignments_spreadsheet_id_here
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=your_submissions_spreadsheet_id_here
VITE_GOOGLE_DRIVE_FOLDER_ID=your_drive_folder_id_here
EOF

echo "✅ .env file updated!"
echo ""

# Enable Authentication in Firebase
echo "🔐 Step 4: Enabling Google Authentication..."
echo "--------------------------------------------"
echo "Opening Firebase Console to enable Google Auth..."
echo ""
echo "Please do the following in the browser:"
echo "1. Go to Authentication → Sign-in method"
echo "2. Click on 'Google'"
echo "3. Toggle 'Enable'"
echo "4. Select a support email"
echo "5. Click 'Save'"
echo ""
echo "Opening: https://console.firebase.google.com/project/${PROJECT_ID}/authentication/providers"

# Open browser (macOS specific)
open "https://console.firebase.google.com/project/${PROJECT_ID}/authentication/providers" 2>/dev/null || true

echo ""
read -p "Press ENTER after you've enabled Google Authentication in the Firebase Console..."

echo ""
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "Your Firebase credentials have been added to .env"
echo ""
echo "🚀 Start your dev server:"
echo "   npm run dev"
echo ""
echo "🔗 Test authentication at:"
echo "   http://localhost:5173/login"
echo ""
