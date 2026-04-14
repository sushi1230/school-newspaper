#!/bin/bash

echo "=================================================="
echo "Google Docs Integration - Quick Setup"
echo "=================================================="
echo ""
echo "This script will help you set up Google Docs integration."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found"
    exit 1
fi

echo "Step 1: Checking current configuration..."
echo ""

# Check for API key
if grep -q "VITE_GOOGLE_API_KEY=your_google_api_key_here" .env; then
    echo "❌ API Key: Not configured (still placeholder)"
    API_KEY_STATUS="missing"
else
    echo "✅ API Key: Configured"
    API_KEY_STATUS="ok"
fi

# Check for Client ID
if grep -q "VITE_GOOGLE_CLIENT_ID=your_client_id_here" .env; then
    echo "❌ Client ID: Not configured (still placeholder)"
    CLIENT_ID_STATUS="missing"
else
    echo "✅ Client ID: Configured"
    CLIENT_ID_STATUS="ok"
fi

echo ""
echo "=================================================="
echo ""

if [ "$API_KEY_STATUS" = "missing" ] || [ "$CLIENT_ID_STATUS" = "missing" ]; then
    echo "⚠️  Configuration Incomplete"
    echo ""
    echo "To complete setup:"
    echo ""
    echo "1. Open Google Cloud Console:"
    echo "   https://console.cloud.google.com/apis/credentials?project=ibwheadlight-ee5a7"
    echo ""
    echo "2. Enable required APIs:"
    echo "   - Google Docs API"
    echo "   - Google Drive API"
    echo ""
    echo "3. Create credentials:"
    echo "   - API Key (for API access)"
    echo "   - OAuth 2.0 Client ID (for user authentication)"
    echo ""
    echo "4. Update your .env file with the credentials"
    echo ""
    echo "5. Run this script again to verify"
    echo ""
    echo "📖 Full instructions: setup-google-docs-oauth.md"
    echo ""
else
    echo "✅ Configuration Complete!"
    echo ""
    echo "Next steps:"
    echo ""
    echo "1. Start the dev server:"
    echo "   npm run dev"
    echo ""
    echo "2. Test the integration:"
    echo "   Open: http://localhost:5173/test-google-docs-integration.html"
    echo ""
    echo "3. Try creating an article with Google Docs"
    echo ""
    echo "Need help? Check GOOGLE_DOCS_INTEGRATION_STATUS.md"
    echo ""
fi

echo "=================================================="
