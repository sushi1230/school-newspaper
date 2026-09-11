#!/bin/bash

echo "================================================"
echo "  Pushing to GitHub"
echo "================================================"
echo ""

# Check if we're in a git repository
if [ ! -d .git ]; then
    echo "❌ Error: Not in a git repository"
    exit 1
fi

# Show current status
echo "Current status:"
git status --short
echo ""

# Show commits to be pushed
echo "Commits to be pushed:"
git log origin/main..HEAD --oneline
echo ""

# Attempt to push
echo "Pushing to GitHub..."
echo ""

git push origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "  ✅ Successfully pushed to GitHub!"
    echo "================================================"
else
    echo ""
    echo "================================================"
    echo "  ❌ Push failed"
    echo "================================================"
    echo ""
    echo "This usually means authentication is required."
    echo ""
    echo "Try one of these options:"
    echo ""
    echo "1. Use GitHub CLI (if installed):"
    echo "   gh auth login"
    echo "   git push origin main"
    echo ""
    echo "2. Use a Personal Access Token:"
    echo "   Create token: https://github.com/settings/tokens"
    echo "   git push https://YOUR_TOKEN@github.com/sushi1230/school-newspaper.git main"
    echo ""
    echo "3. Use GitHub Desktop app (easiest)"
    echo "   Open the repository in GitHub Desktop and click 'Push'"
    echo ""
fi
