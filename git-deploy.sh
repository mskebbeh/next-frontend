#!/bin/bash
# ==========================================
# Git Auto Deploy Script (Secure)
# ==========================================

echo "🚀 Git Deployment Script"
echo "========================="
echo ""

# Try to get token from environment
if [ -z "$GITHUB_TOKEN" ]; then
    # If not set, we'll prompt later
    USE_ENV_TOKEN="no"
else
    USE_ENV_TOKEN="yes"
    echo "✅ GITHUB_TOKEN found in environment"
fi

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
        
        # Remove existing origin if it exists
        if git remote get-url origin &>/dev/null; then
            echo "🔄 Removing existing remote 'origin'..."
            git remote remove origin
        fi
        
        # Check if we have a token
        if [ "$USE_ENV_TOKEN" = "yes" ]; then
            echo "🔑 Using token from environment..."
            repo_url_with_token=$(echo "$repo_url" | sed "s|https://|https://$GITHUB_TOKEN@|")
            git remote add origin "$repo_url_with_token"
        else
            printf "Do you want to use a token? (y/n): "
            read use_token
            
            if [ "$use_token" = "y" ] || [ "$use_token" = "Y" ]; then
                printf "Enter your GitHub token (paste and press Enter): "
                read -s token
                echo ""
                repo_url_with_token=$(echo "$repo_url" | sed "s|https://|https://$token@|")
                git remote add origin "$repo_url_with_token"
            else
                git remote add origin "$repo_url"
            fi
        fi
        
        echo "📤 Pushing to GitHub..."
        git push -u origin main
        echo "✅ Project uploaded!"
        ;;
    2)
        echo "🔄 Updating project..."
        git add .
        printf "Enter commit message: "
        read msg
        git commit -m "$msg"
        
        # Check if we need to use token for push
        if [ "$USE_ENV_TOKEN" != "yes" ]; then
            printf "Do you want to use a token for this push? (y/n): "
            read use_token_push
            
            if [ "$use_token_push" = "y" ] || [ "$use_token_push" = "Y" ]; then
                printf "Enter your GitHub token: "
                read -s token
                echo ""
                current_url=$(git remote get-url origin)
                if [[ $current_url == https://* ]]; then
                    token_url=$(echo "$current_url" | sed "s|https://|https://$token@|")
                    git remote set-url origin "$token_url"
                fi
            fi
        fi
        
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