#!/bin/bash
# ==========================================
# Git Auto Deploy Script (with Token Support)
# Saves to: ~/Documents/git-deploy.sh
# Usage: ./git-deploy.sh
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
printf "Enter your choice (1-3): "
read choice

case $choice in
    1)
        echo "📤 Uploading entire project..."
        git add .
        git commit -m "Initial commit - $(date)"
        git branch -M main
        
        printf "Enter GitHub repo URL (e.g., https://github.com/username/repo.git): "
        read repo_url
        
        # Ask if using token
        printf "Do you want to use a token? (y/n): "
        read use_token
        
        if [ "$use_token" = "y" ] || [ "$use_token" = "Y" ]; then
            printf "Enter your GitHub token: "
            read -s token
            echo ""
            # Insert token into URL
            repo_url_with_token=$(echo "$repo_url" | sed "s|https://|https://$token@|")
            git remote add origin "$repo_url_with_token"
        else
            git remote add origin "$repo_url"
        fi
        
        git push -u origin main
        echo "✅ Project uploaded!"
        ;;
    2)
        echo "🔄 Updating project..."
        git add .
        printf "Enter commit message: "
        read msg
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