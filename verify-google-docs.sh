#!/bin/bash

# Google Docs Integration Verification Script
# Checks if all configuration is correct

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🔍 Google Docs Integration Verification"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

ISSUES=0

# Check 1: Firebase CLI
echo "1️⃣  Checking Firebase CLI..."
if command -v firebase &> /dev/null; then
    FIREBASE_VERSION=$(firebase --version)
    echo "   ✅ Firebase CLI installed: $FIREBASE_VERSION"
else
    echo "   ❌ Firebase CLI not found"
    echo "      Install: npm install -g firebase-tools"
    ISSUES=$((ISSUES + 1))
fi
echo ""

# Check 2: Firebase Authentication
echo "2️⃣  Checking Firebase authentication..."
if firebase projects:list &> /dev/null; then
    echo "   ✅ Logged in to Firebase"
    CURRENT_PROJECT=$(firebase use 2>/dev/null | grep "active" | awk '{print $4}' || echo "none")
    echo "   📦 Active project: $CURRENT_PROJECT"
else
    echo "   ❌ Not logged in to Firebase"
    echo "      Run: firebase login"
    ISSUES=$((ISSUES + 1))
fi
echo ""

# Check 3: Environment Variables
echo "3️⃣  Checking Firebase Functions configuration..."
CONFIG_OUTPUT=$(firebase functions:config:get 2>/dev/null || echo "")

if echo "$CONFIG_OUTPUT" | grep -q "google"; then
    echo "   ✅ Google configuration found"

    if echo "$CONFIG_OUTPUT" | grep -q "client_email"; then
        echo "   ✅ client_email configured"
    else
        echo "   ⚠️  client_email not found"
        ISSUES=$((ISSUES + 1))
    fi

    if echo "$CONFIG_OUTPUT" | grep -q "private_key"; then
        echo "   ✅ private_key configured"
    else
        echo "   ⚠️  private_key not found"
        ISSUES=$((ISSUES + 1))
    fi

    if echo "$CONFIG_OUTPUT" | grep -q "drive_folder_id"; then
        echo "   ✅ drive_folder_id configured"
    else
        echo "   ⚠️  drive_folder_id not found"
        ISSUES=$((ISSUES + 1))
    fi
else
    echo "   ❌ Google configuration not found"
    echo "      Run: ./setup-google-docs.sh"
    ISSUES=$((ISSUES + 1))
fi
echo ""

# Check 4: Cloud Functions Deployed
echo "4️⃣  Checking deployed Cloud Functions..."
FUNCTIONS_OUTPUT=$(firebase functions:list 2>/dev/null || echo "")

REQUIRED_FUNCTIONS=("createArticleDoc" "getDocContent" "syncDocToArticle" "shareDoc")
for func in "${REQUIRED_FUNCTIONS[@]}"; do
    if echo "$FUNCTIONS_OUTPUT" | grep -q "$func"; then
        echo "   ✅ $func deployed"
    else
        echo "   ⚠️  $func not deployed"
        ISSUES=$((ISSUES + 1))
    fi
done
echo ""

# Check 5: .env file
echo "5️⃣  Checking .env file..."
if [ -f ".env" ]; then
    echo "   ✅ .env file exists"

    if grep -q "VITE_GOOGLE_DRIVE_FOLDER_ID" .env; then
        FOLDER_ID=$(grep "VITE_GOOGLE_DRIVE_FOLDER_ID" .env | cut -d '=' -f 2)
        if [ ! -z "$FOLDER_ID" ] && [ "$FOLDER_ID" != "your_drive_folder_id_here" ]; then
            echo "   ✅ VITE_GOOGLE_DRIVE_FOLDER_ID configured: $FOLDER_ID"
        else
            echo "   ⚠️  VITE_GOOGLE_DRIVE_FOLDER_ID not set"
            ISSUES=$((ISSUES + 1))
        fi
    else
        echo "   ⚠️  VITE_GOOGLE_DRIVE_FOLDER_ID not found in .env"
        ISSUES=$((ISSUES + 1))
    fi
else
    echo "   ❌ .env file not found"
    echo "      Copy: cp .env.example .env"
    ISSUES=$((ISSUES + 1))
fi
echo ""

# Check 6: Node Modules
echo "6️⃣  Checking Cloud Functions dependencies..."
if [ -d "functions/node_modules" ]; then
    echo "   ✅ functions/node_modules exists"

    if [ -d "functions/node_modules/googleapis" ]; then
        echo "   ✅ googleapis installed"
    else
        echo "   ⚠️  googleapis not installed"
        ISSUES=$((ISSUES + 1))
    fi
else
    echo "   ❌ functions/node_modules not found"
    echo "      Run: cd functions && npm install"
    ISSUES=$((ISSUES + 1))
fi
echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $ISSUES -eq 0 ]; then
    echo "🎉 All checks passed! Google Docs integration is ready."
    echo ""
    echo "🧪 Test it:"
    echo "   1. Start the app: npm run dev"
    echo "   2. Go to Writer Dashboard"
    echo "   3. Click 'Create Doc' on an assignment"
    echo "   4. Verify a Google Doc is created in your Drive folder"
else
    echo "⚠️  Found $ISSUES issue(s) that need attention"
    echo ""
    echo "🔧 Fix issues:"
    echo "   1. Review the warnings above"
    echo "   2. Run: ./setup-google-docs.sh (for automated setup)"
    echo "   3. Or check: GOOGLE_DOCS_FIX.md (for manual setup)"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Additional diagnostics
if [ $ISSUES -gt 0 ]; then
    echo "📊 Diagnostic Commands:"
    echo "   firebase functions:config:get    # View current config"
    echo "   firebase functions:list          # View deployed functions"
    echo "   firebase functions:log           # View function logs"
    echo "   cat .env | grep GOOGLE           # View .env Google settings"
    echo ""
fi

exit $ISSUES
