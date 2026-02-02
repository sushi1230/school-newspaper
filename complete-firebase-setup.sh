#!/bin/bash
# One-command Firebase Authentication Setup
set -e

echo "🔥 Firebase Authentication Setup"
echo "================================"
echo ""

# Step 1: Login
echo "Step 1: Authenticating with Firebase..."
npx firebase-tools login --no-localhost

# Step 2: Get config
echo ""
echo "Step 2: Getting Firebase configuration..."
CONFIG=$(npx firebase-tools apps:sdkconfig web --project demo-school-newspaper 2>&1)

# Check if we need to create a web app
if echo "$CONFIG" | grep -q "No web apps found"; then
    echo "Creating web app..."
    npx firebase-tools apps:create web school-newspaper --project demo-school-newspaper
    CONFIG=$(npx firebase-tools apps:sdkconfig web --project demo-school-newspaper 2>&1)
fi

# Step 3: Parse and update .env
echo "Step 3: Updating .env file..."

API_KEY=$(echo "$CONFIG" | grep -o "apiKey: '[^']*'" | cut -d"'" -f2)
AUTH_DOMAIN=$(echo "$CONFIG" | grep -o "authDomain: '[^']*'" | cut -d"'" -f2)
PROJECT_ID=$(echo "$CONFIG" | grep -o "projectId: '[^']*'" | cut -d"'" -f2)
STORAGE_BUCKET=$(echo "$CONFIG" | grep -o "storageBucket: '[^']*'" | cut -d"'" -f2)
MESSAGING_SENDER_ID=$(echo "$CONFIG" | grep -o "messagingSenderId: '[^']*'" | cut -d"'" -f2)
APP_ID=$(echo "$CONFIG" | grep -o "appId: '[^']*'" | cut -d"'" -f2)

# Backup existing .env
cp .env .env.backup

# Write new .env
cat > .env << EOF
VITE_FIREBASE_API_KEY=$API_KEY
VITE_FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=$PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=$MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=$APP_ID
VITE_FIREBASE_FUNCTIONS_REGION=us-central1
VITE_GOOGLE_API_KEY=your_google_api_key_here
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=your_assignments_spreadsheet_id_here
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=your_submissions_spreadsheet_id_here
VITE_GOOGLE_DRIVE_FOLDER_ID=your_drive_folder_id_here
EOF

echo "✅ .env updated!"

# Step 4: Enable Google Auth
echo ""
echo "Step 4: Enable Google Authentication"
echo "Opening Firebase Console..."
open "https://console.firebase.google.com/project/$PROJECT_ID/authentication/providers"
echo ""
echo "In the browser:"
echo "  1. Click 'Google'"
echo "  2. Toggle 'Enable'"
echo "  3. Select support email"
echo "  4. Click 'Save'"
echo ""
read -p "Press ENTER when done..."

echo ""
echo "✅ SETUP COMPLETE!"
echo ""
echo "Restart dev server:"
echo "  npm run dev"
echo ""
echo "Test at: http://localhost:5173/login"
