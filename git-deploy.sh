#!/bin/bash
# ==========================================
# Git Auto Deploy Script
# Saves to: ~/Documents/git-deploy.sh
# Usage: bash git-deploy.sh
# ==========================================

echo "🚀 Git Deployment Script"
echo "========================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git..."
    git init
fi

# Check remote
echo "🔗 Checking remote..."
git remote -v

# Ask what to do
echo ""
echo "What do you want to do?"
echo "1. Upload entire project (first time)"
echo "2. Update existing project"
echo "3. Check status"
read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo "📤 Uploading entire project..."
        git add .
        git commit -m "Initial commit - $(date)"
        git branch -M main
        read -p "Enter GitHub repo URL: " repo_url
        git remote add origin $repo_url
        git push -u origin main
        echo "✅ Project uploaded!"
        ;;
    2)
        echo "🔄 Updating project..."
        git add .
        read -p "Enter commit message: " msg
        git commit -m "$msg"
        git push
        echo "✅ Update complete!"
        ;;
    3)
        git status
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

echo "✅ Done!"