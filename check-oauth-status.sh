#!/bin/bash

# Check OAuth Consent Screen Status
# This script helps verify your Google Cloud OAuth configuration

echo "================================================"
echo "  OAuth Consent Screen Status Checker"
echo "================================================"
echo ""

PROJECT_ID="ibwheadlight-ee5a7"
CLIENT_ID="956425352524-ig34s4v00nush13i38ia43vi6t2vtpg2.apps.googleusercontent.com"

echo "Project ID: $PROJECT_ID"
echo "Client ID: $CLIENT_ID"
echo ""

echo "📋 Manual Checks Required:"
echo ""
echo "1. OAuth Consent Screen Publishing Status:"
echo "   → https://console.cloud.google.com/apis/credentials/consent?project=$PROJECT_ID"
echo "   ✓ Check if status is 'Testing' or 'In production'"
echo ""

echo "2. Verify Required Fields Are Filled:"
echo "   ✓ App name: Set"
echo "   ✓ User support email: Set"
echo "   ✓ Developer contact email: Set"
echo "   ✓ Application home page: https://ibwheadlight.com"
echo ""

echo "3. Check Authorized Domains:"
echo "   → https://console.firebase.google.com/project/$PROJECT_ID/authentication/settings"
echo "   ✓ localhost"
echo "   ✓ ibwheadlight-ee5a7.web.app"
echo "   ✓ ibwheadlight-ee5a7.firebaseapp.com"
echo "   ✓ ibwheadlight.com"
echo ""

echo "4. Verify Scopes Are Configured:"
echo "   ✓ userinfo.email"
echo "   ✓ userinfo.profile"
echo "   ✓ drive.file"
echo "   ✓ documents"
echo ""

echo "5. Google APIs Enabled:"
echo "   → Google Docs API: https://console.cloud.google.com/apis/library/docs.googleapis.com?project=$PROJECT_ID"
echo "   → Google Drive API: https://console.cloud.google.com/apis/library/drive.googleapis.com?project=$PROJECT_ID"
echo ""

echo "================================================"
echo "  Quick Actions"
echo "================================================"
echo ""
echo "To PUBLISH your app (removes verification warning):"
echo "1. Go to: https://console.cloud.google.com/apis/credentials/consent?project=$PROJECT_ID"
echo "2. Click 'PUBLISH APP'"
echo "3. Click 'CONFIRM'"
echo ""

echo "To ADD TEST USERS (if keeping in Testing mode):"
echo "1. Go to: https://console.cloud.google.com/apis/credentials/consent?project=$PROJECT_ID"
echo "2. Scroll to 'Test users'"
echo "3. Click '+ ADD USERS'"
echo "4. Enter email addresses"
echo "5. Click 'Save'"
echo ""

echo "================================================"
echo "  Local Configuration Check"
echo "================================================"
echo ""

if [ -f ".env" ]; then
    echo "✓ .env file found"

    if grep -q "VITE_FIREBASE_API_KEY" .env; then
        echo "✓ Firebase API key configured"
    else
        echo "✗ Firebase API key missing"
    fi

    if grep -q "VITE_GOOGLE_CLIENT_ID" .env; then
        echo "✓ Google Client ID configured"
    else
        echo "✗ Google Client ID missing"
    fi

    MOCK_AUTH=$(grep "VITE_FORCE_MOCK_AUTH" .env | cut -d '=' -f2)
    if [ "$MOCK_AUTH" = "true" ]; then
        echo "⚠ Mock auth is ENABLED (using demo accounts only)"
        echo "  To use real Google sign-in, set VITE_FORCE_MOCK_AUTH=false"
    else
        echo "✓ Real Firebase auth is ENABLED"
    fi
else
    echo "✗ .env file not found"
    echo "  Copy .env.example to .env and configure it"
fi

echo ""
echo "================================================"
echo "  Testing Your Setup"
echo "================================================"
echo ""
echo "1. Start dev server:"
echo "   npm run dev"
echo ""
echo "2. Open login page:"
echo "   http://localhost:5173/login"
echo ""
echo "3. Try signing in with Google"
echo ""
echo "Expected behavior:"
echo "  • Popup opens with Google sign-in"
echo "  • If PUBLISHED: No warning, direct sign-in"
echo "  • If TESTING: Warning screen, click 'Advanced' → 'Continue'"
echo "  • After sign-in: Redirected to dashboard"
echo ""

echo "================================================"
echo "  Need Help?"
echo "================================================"
echo ""
echo "See detailed guides:"
echo "  • PUBLISH_OAUTH_APP_GUIDE.md - How to publish your app"
echo "  • GOOGLE_AUTH_SETUP_GUIDE.md - Complete setup instructions"
echo "  • PROJECT_STATUS_2026-04-22.md - Current project status"
echo ""
echo "================================================"
