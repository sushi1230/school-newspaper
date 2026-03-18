#!/bin/bash
# Firebase Authentication Setup Script

echo "================================================"
echo "Firebase Authentication Setup"
echo "================================================"
echo ""

PROJECT_ID="ibwheadlight-ee5a7"

echo "Enabling Firebase Authentication API..."
firebase projects:list > /dev/null 2>&1

echo ""
echo "⚠️  IMPORTANT: Firebase Authentication requires manual setup in the console."
echo ""
echo "Opening Firebase Console Authentication page..."
echo ""

# Open the authentication page
open "https://console.firebase.google.com/project/${PROJECT_ID}/authentication/users" 2>/dev/null || \
xdg-open "https://console.firebase.google.com/project/${PROJECT_ID}/authentication/users" 2>/dev/null || \
echo "Please open: https://console.firebase.google.com/project/${PROJECT_ID}/authentication/users"

echo ""
echo "================================================"
echo "FOLLOW THESE EXACT STEPS:"
echo "================================================"
echo ""
echo "1. In the browser window that just opened:"
echo "   - Click the 'Get Started' button (if you see it)"
echo ""
echo "2. Click the 'Sign-in method' tab at the top"
echo ""
echo "3. Enable Email/Password:"
echo "   - Find 'Email/Password' in the list"
echo "   - Click on it"
echo "   - Toggle 'Enable' to ON"
echo "   - Click 'Save'"
echo ""
echo "4. Enable Google Sign-In:"
echo "   - Find 'Google' in the list"
echo "   - Click on it"
echo "   - Toggle 'Enable' to ON"
echo "   - Select your email from 'Project support email' dropdown"
echo "   - Click 'Save'"
echo ""
echo "5. Create your admin account:"
echo "   - Click the 'Users' tab"
echo "   - Click 'Add user' button"
echo "   - Enter YOUR email address"
echo "   - Enter a password (remember it!)"
echo "   - Click 'Add user'"
echo "   - **COPY the User UID** (the long string of letters/numbers)"
echo ""
echo "6. Give yourself admin role:"
echo "   - Open: https://console.firebase.google.com/project/${PROJECT_ID}/firestore/data"
echo "   - If you see 'Create database', click it and follow prompts"
echo "   - Click 'Start collection'"
echo "   - Collection ID: users"
echo "   - Click 'Next'"
echo "   - Document ID: [PASTE YOUR USER UID HERE]"
echo "   - Add field:"
echo "     * Field: role"
echo "     * Type: string"
echo "     * Value: admin"
echo "   - Click 'Save'"
echo ""
echo "================================================"
echo "After completing these steps, press Enter..."
read -p ""

echo ""
echo "Testing authentication setup..."

# Try to export auth users to test if it's configured
if firebase auth:export /tmp/test-auth.json > /dev/null 2>&1; then
  echo "✅ Firebase Authentication is enabled!"
  rm /tmp/test-auth.json 2>/dev/null
else
  echo "⚠️  Firebase Authentication might not be fully enabled yet."
  echo "   Please complete the steps above."
fi

echo ""
echo "================================================"
echo "Next: Test your login"
echo "================================================"
echo ""
echo "1. Go to: https://ibwheadlight-ee5a7.web.app/login"
echo "2. Use the email/password you just created"
echo "3. You should be signed in and redirected to /admin"
echo ""
echo "If you have issues, run: cat FIREBASE_SETUP_CHECKLIST.md"
echo ""
