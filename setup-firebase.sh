#!/bin/bash

# Firebase Authentication Setup Script
# This script guides you through setting up Firebase Authentication for the school newspaper

set -e

echo "======================================"
echo " Firebase Authentication Setup"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Firebase CLI is available
if ! command -v npx &> /dev/null; then
    echo -e "${RED}Error: npx is not installed. Please install Node.js first.${NC}"
    exit 1
fi

echo -e "${BLUE}Step 1: Firebase Login${NC}"
echo "Opening browser for Firebase authentication..."
npx firebase login

echo ""
echo -e "${BLUE}Step 2: List Available Projects${NC}"
npx firebase projects:list

echo ""
echo -e "${YELLOW}Do you want to:${NC}"
echo "  1) Use an existing Firebase project"
echo "  2) I need to create a new project first (opens Firebase Console)"
read -p "Enter choice (1 or 2): " project_choice

if [ "$project_choice" = "2" ]; then
    echo ""
    echo -e "${BLUE}Opening Firebase Console to create a new project...${NC}"
    echo "1. Go to: https://console.firebase.google.com"
    echo "2. Click 'Add project'"
    echo "3. Follow the wizard to create your project"
    echo "4. Come back here when done"
    echo ""
    read -p "Press Enter when you've created your project..."
    npx firebase projects:list
fi

echo ""
echo -e "${BLUE}Step 3: Link Firebase Project${NC}"
npx firebase use --add

echo ""
echo -e "${BLUE}Step 4: Get Firebase Web App Configuration${NC}"
echo "Getting your Firebase configuration..."
npx firebase apps:sdkconfig web > firebase-config.tmp

echo ""
echo -e "${GREEN}✓ Firebase configuration retrieved${NC}"
echo ""

echo -e "${YELLOW}Now, let's configure your .env file with Firebase credentials.${NC}"
echo ""

# Parse Firebase config and update .env
if [ -f "firebase-config.tmp" ]; then
    echo -e "${BLUE}Updating .env file...${NC}"

    # Extract values from Firebase config
    API_KEY=$(grep "apiKey" firebase-config.tmp | cut -d'"' -f4)
    AUTH_DOMAIN=$(grep "authDomain" firebase-config.tmp | cut -d'"' -f4)
    PROJECT_ID=$(grep "projectId" firebase-config.tmp | cut -d'"' -f4)
    STORAGE_BUCKET=$(grep "storageBucket" firebase-config.tmp | cut -d'"' -f4)
    MESSAGING_SENDER_ID=$(grep "messagingSenderId" firebase-config.tmp | cut -d'"' -f4)
    APP_ID=$(grep "appId" firebase-config.tmp | cut -d'"' -f4)

    # Update .env file
    sed -i.bak "s|VITE_FIREBASE_API_KEY=.*|VITE_FIREBASE_API_KEY=$API_KEY|" .env
    sed -i.bak "s|VITE_FIREBASE_AUTH_DOMAIN=.*|VITE_FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN|" .env
    sed -i.bak "s|VITE_FIREBASE_PROJECT_ID=.*|VITE_FIREBASE_PROJECT_ID=$PROJECT_ID|" .env
    sed -i.bak "s|VITE_FIREBASE_STORAGE_BUCKET=.*|VITE_FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET|" .env
    sed -i.bak "s|VITE_FIREBASE_MESSAGING_SENDER_ID=.*|VITE_FIREBASE_MESSAGING_SENDER_ID=$MESSAGING_SENDER_ID|" .env
    sed -i.bak "s|VITE_FIREBASE_APP_ID=.*|VITE_FIREBASE_APP_ID=$APP_ID|" .env

    rm firebase-config.tmp
    rm .env.bak

    echo -e "${GREEN}✓ .env file updated with Firebase credentials${NC}"
else
    echo -e "${RED}Error: Could not retrieve Firebase config${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}Step 5: Deploy Firestore Rules and Indexes${NC}"
npx firebase deploy --only firestore

echo ""
echo -e "${BLUE}Step 6: Deploy Storage Rules${NC}"
npx firebase deploy --only storage

echo ""
echo -e "${BLUE}Step 7: Deploy Cloud Functions${NC}"
echo "Installing function dependencies..."
cd functions && npm install && cd ..
echo "Deploying functions..."
npx firebase deploy --only functions

echo ""
echo -e "${GREEN}======================================"
echo "✓ Firebase setup complete!"
echo "======================================${NC}"
echo ""
echo -e "${YELLOW}IMPORTANT: Manual steps required in Firebase Console:${NC}"
echo ""
echo "1. Enable Google Authentication:"
echo "   - Go to: https://console.firebase.google.com/project/$PROJECT_ID/authentication/providers"
echo "   - Click on 'Google' provider"
echo "   - Toggle 'Enable'"
echo "   - Add your support email"
echo "   - Click 'Save'"
echo ""
echo "2. Add Authorized Domains:"
echo "   - Go to: https://console.firebase.google.com/project/$PROJECT_ID/authentication/settings"
echo "   - Under 'Authorized domains', click 'Add domain'"
echo "   - Add: ibwheadlight.com"
echo ""
echo "3. Create Firestore Database (if not already created):"
echo "   - Go to: https://console.firebase.google.com/project/$PROJECT_ID/firestore"
echo "   - Click 'Create database'"
echo "   - Choose 'Production mode'"
echo "   - Select your preferred location"
echo ""
echo -e "${GREEN}After completing these steps, your Firebase Authentication will be fully configured!${NC}"
echo ""
echo "To test your setup, run:"
echo "  npm run dev"
echo ""
echo "Then navigate to /login and try signing in with Google."
echo ""
