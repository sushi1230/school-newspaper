#!/bin/bash
###############################################################################
# Complete Deployment Script
# Run this AFTER completing manual actions in Firebase Console
###############################################################################

set -e  # Exit on error

echo "🚀 The Headlight - Complete Deployment Script"
echo "=============================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if manual actions are complete
echo "⚠️  BEFORE RUNNING THIS SCRIPT, ENSURE YOU HAVE:"
echo "   1. ✅ Upgraded to Blaze Plan"
echo "   2. ✅ Initialized Firebase Storage"
echo ""
read -p "Have you completed both manual actions? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]
then
    echo ""
    echo "${YELLOW}Please complete the manual actions first:${NC}"
    echo "1. Blaze Plan: https://console.firebase.google.com/project/ibwheadlight-ee5a7/usage/details"
    echo "2. Storage: https://console.firebase.google.com/project/ibwheadlight-ee5a7/storage"
    echo ""
    exit 1
fi

echo ""
echo "${GREEN}✅ Great! Starting deployment...${NC}"
echo ""

# Step 1: Build frontend
echo "📦 Step 1: Building frontend..."
npm run build 2>&1 | tail -5
echo "${GREEN}✅ Frontend built${NC}"
echo ""

# Step 2: Deploy Storage Rules
echo "🗄️  Step 2: Deploying Storage rules..."
firebase deploy --only storage:rules
echo "${GREEN}✅ Storage rules deployed${NC}"
echo ""

# Step 3: Deploy Cloud Functions
echo "⚡ Step 3: Deploying Cloud Functions (this may take 3-5 minutes)..."
firebase deploy --only functions
echo "${GREEN}✅ Cloud Functions deployed${NC}"
echo ""

# Step 4: Deploy Hosting
echo "🌐 Step 4: Deploying hosting..."
npm run build 2>&1 | tail -5 && firebase deploy --only hosting 2>&1 | tail -8
echo "${GREEN}✅ Hosting deployed${NC}"
echo ""

# Step 5: Verify deployment
echo "🔍 Step 5: Verifying deployment..."
echo ""

echo "📊 Deployed Functions:"
firebase functions:list | head -30

echo ""
echo "🌐 Hosting Sites:"
firebase hosting:sites:list

echo ""
echo "=============================================="
echo "${GREEN}🎉 DEPLOYMENT COMPLETE!${NC}"
echo "=============================================="
echo ""
echo "🌐 Live Website: ${GREEN}https://ibwheadlight-ee5a7.web.app${NC}"
echo "🔧 Firebase Console: https://console.firebase.google.com/project/ibwheadlight-ee5a7"
echo ""
echo "📋 Next Steps:"
echo "   1. Test login at: https://ibwheadlight-ee5a7.web.app/login"
echo "   2. Try creating/editing articles"
echo "   3. Test photo uploads"
echo "   4. Verify Google Docs sync works"
echo ""
echo "📖 See DEPLOYMENT_STATUS.md for detailed testing checklist"
echo ""
