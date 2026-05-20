#!/bin/bash

echo "🔍 Checking Google Integration Setup..."
echo "========================================"
echo ""

ISSUES=0

# Check .env file
echo "1️⃣  Checking .env configuration..."
if [ -f ".env" ]; then
    echo "   ✅ .env file exists"
    
    # Check mock auth
    MOCK_AUTH=$(grep "VITE_FORCE_MOCK_AUTH" .env | cut -d '=' -f 2)
    if [ "$MOCK_AUTH" = "true" ]; then
        echo "   ⚠️  Mock auth is ENABLED - Google Sign-In won't work"
        echo "      Change VITE_FORCE_MOCK_AUTH=false to enable real auth"
        ISSUES=$((ISSUES + 1))
    else
        echo "   ✅ Mock auth is disabled"
    fi
    
    # Check Google credentials
    API_KEY=$(grep "VITE_GOOGLE_API_KEY" .env | cut -d '=' -f 2)
    if [ ! -z "$API_KEY" ] && [ "$API_KEY" != "your_google_api_key_here" ]; then
        echo "   ✅ Google API Key configured"
    else
        echo "   ❌ Google API Key not set"
        ISSUES=$((ISSUES + 1))
    fi
    
    CLIENT_ID=$(grep "VITE_GOOGLE_CLIENT_ID" .env | cut -d '=' -f 2)
    if [ ! -z "$CLIENT_ID" ] && [ "$CLIENT_ID" != "your_client_id_here" ]; then
        echo "   ✅ Google Client ID configured"
    else
        echo "   ❌ Google Client ID not set"
        ISSUES=$((ISSUES + 1))
    fi
    
    # Check Sheet IDs
    ASSIGNMENTS_SHEET=$(grep "VITE_GOOGLE_ASSIGNMENTS_SHEET_ID" .env | cut -d '=' -f 2)
    if [ ! -z "$ASSIGNMENTS_SHEET" ] && [ "$ASSIGNMENTS_SHEET" != "your_assignments_spreadsheet_id_here" ]; then
        echo "   ✅ Assignments Sheet ID configured"
    else
        echo "   ⚠️  Assignments Sheet ID not set (optional)"
    fi
    
    SUBMISSIONS_SHEET=$(grep "VITE_GOOGLE_SUBMISSIONS_SHEET_ID" .env | cut -d '=' -f 2)
    if [ ! -z "$SUBMISSIONS_SHEET" ] && [ "$SUBMISSIONS_SHEET" != "your_submissions_spreadsheet_id_here" ]; then
        echo "   ✅ Submissions Sheet ID configured"
    else
        echo "   ⚠️  Submissions Sheet ID not set (optional)"
    fi
else
    echo "   ❌ .env file not found"
    ISSUES=$((ISSUES + 1))
fi

echo ""
echo "2️⃣  Firebase Configuration..."
echo "   To enable Google Sign-In:"
echo "   → Visit: https://console.firebase.google.com/project/ibwheadlight-ee5a7/authentication/providers"
echo "   → Enable the 'Google' provider"
echo "   → Add your support email"
echo ""

echo "3️⃣  OAuth Configuration..."
echo "   To configure OAuth consent:"
echo "   → Visit: https://console.cloud.google.com/apis/credentials/consent?project=ibwheadlight-ee5a7"
echo "   → Set up consent screen"
echo "   → Add test users"
echo ""

echo "========================================"
if [ $ISSUES -eq 0 ]; then
    echo "✅ Configuration looks good!"
    echo ""
    echo "📝 Next steps:"
    echo "   1. Enable Google provider in Firebase Console"
    echo "   2. Configure OAuth consent screen"
    echo "   3. Restart dev server: npm run dev"
    echo "   4. Test: http://localhost:5173/"
else
    echo "⚠️  Found $ISSUES issue(s)"
    echo ""
    echo "📖 See COMPLETE_GOOGLE_SETUP.md for full instructions"
fi
echo "========================================"

chmod +x check-google-setup.sh
