#!/bin/bash
set -e

echo "🔥 Firebase Authentication Setup"
echo "================================"
echo ""

# Check if .firebaserc exists
if [ -f ".firebaserc" ]; then
    echo "✓ Firebase project already configured"
    PROJECT_ID=$(cat .firebaserc | grep -o '"default"[[:space:]]*:[[:space:]]*"[^"]*"' | cut -d'"' -f4)
    echo "  Project ID: $PROJECT_ID"
else
    echo "No Firebase project configured yet."
    echo ""
    echo "Please run: npx firebase login && npx firebase use --add"
    echo "Then run this script again."
    exit 1
fi

echo ""
echo "📝 Fetching Firebase configuration..."

# Get Firebase config
CONFIG_OUTPUT=$(npx firebase apps:sdkconfig web 2>&1 || true)

if echo "$CONFIG_OUTPUT" | grep -q "apiKey"; then
    # Parse config values
    API_KEY=$(echo "$CONFIG_OUTPUT" | grep "apiKey" | cut -d'"' -f4)
    AUTH_DOMAIN=$(echo "$CONFIG_OUTPUT" | grep "authDomain" | cut -d'"' -f4)
    PROJECT_ID=$(echo "$CONFIG_OUTPUT" | grep "projectId" | cut -d'"' -f4)
    STORAGE_BUCKET=$(echo "$CONFIG_OUTPUT" | grep "storageBucket" | cut -d'"' -f4)
    MESSAGING_SENDER_ID=$(echo "$CONFIG_OUTPUT" | grep "messagingSenderId" | cut -d'"' -f4)
    APP_ID=$(echo "$CONFIG_OUTPUT" | grep "appId" | cut -d'"' -f4)

    echo "✓ Configuration retrieved"

    # Update .env
    echo ""
    echo "📝 Updating .env file..."
    cp .env .env.backup

    sed -i.tmp "s|VITE_FIREBASE_API_KEY=.*|VITE_FIREBASE_API_KEY=$API_KEY|" .env
    sed -i.tmp "s|VITE_FIREBASE_AUTH_DOMAIN=.*|VITE_FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN|" .env
    sed -i.tmp "s|VITE_FIREBASE_PROJECT_ID=.*|VITE_FIREBASE_PROJECT_ID=$PROJECT_ID|" .env
    sed -i.tmp "s|VITE_FIREBASE_STORAGE_BUCKET=.*|VITE_FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET|" .env
    sed -i.tmp "s|VITE_FIREBASE_MESSAGING_SENDER_ID=.*|VITE_FIREBASE_MESSAGING_SENDER_ID=$MESSAGING_SENDER_ID|" .env
    sed -i.tmp "s|VITE_FIREBASE_APP_ID=.*|VITE_FIREBASE_APP_ID=$APP_ID|" .env
    rm .env.tmp

    echo "✓ .env updated"
else
    echo "❌ No web app found in Firebase project"
    echo ""
    echo "Please add a web app:"
    echo "1. Go to https://console.firebase.google.com/project/$PROJECT_ID/settings/general"
    echo "2. Scroll to 'Your apps'"
    echo "3. Click the web icon (</>) to add a web app"
    echo "4. Register the app, then run this script again"
    exit 1
fi

echo ""
echo "🚀 Deploying Firebase configuration..."

# Deploy Firestore rules
echo "  → Deploying Firestore rules..."
npx firebase deploy --only firestore --project "$PROJECT_ID"

# Deploy Storage rules
echo "  → Deploying Storage rules..."
npx firebase deploy --only storage --project "$PROJECT_ID"

# Install and deploy functions
echo "  → Installing function dependencies..."
cd functions && npm install --silent && cd ..

echo "  → Deploying Cloud Functions..."
npx firebase deploy --only functions --project "$PROJECT_ID"

echo ""
echo "✅ Firebase setup complete!"
echo ""
echo "⚠️  MANUAL STEPS REQUIRED:"
echo ""
echo "1. Enable Google Authentication:"
echo "   https://console.firebase.google.com/project/$PROJECT_ID/authentication/providers"
echo "   → Click 'Google' → Enable → Save"
echo ""
echo "2. Add authorized domain:"
echo "   https://console.firebase.google.com/project/$PROJECT_ID/authentication/settings"
echo "   → Add domain: ibwheadlight.com"
echo ""
echo "3. Create Firestore Database (if not exists):"
echo "   https://console.firebase.google.com/project/$PROJECT_ID/firestore"
echo "   → Create database → Production mode"
echo ""
echo "✅ After completing these steps, restart your dev server:"
echo "   npm run dev"
echo ""
