#!/bin/bash
# ==========================================
# Git Pull Script
# Usage: bash git-pull.sh
# ==========================================

echo "📥 Pulling latest changes..."
echo "=============================="
echo ""

# Check if we're in a git repo
if [ ! -d ".git" ]; then
    echo "❌ Not a git repository!"
    echo "Run 'git init' first or navigate to a git repo"
    exit 1
fi

# Show current branch
current_branch=$(git branch --show-current)
echo "📌 Current branch: $current_branch"

# Check for changes before pulling
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  You have uncommitted changes!"
    echo "Do you want to:"
    echo "1. Stash changes and pull"
    echo "2. Commit changes first"
    echo "3. Cancel pull"
    read -p "Choose (1-3): " choice
    
    case $choice in
        1)
            echo "📦 Stashing changes..."
            git stash
            echo "📥 Pulling..."
            git pull
            echo "📦 Applying stashed changes..."
            git stash pop
            ;;
        2)
            read -p "Enter commit message: " msg
            git add .
            git commit -m "$msg"
            git pull
            ;;
        3)
            echo "❌ Cancelled"
            exit 0
            ;;
        *)
            echo "❌ Invalid choice"
            exit 1
            ;;
    esac
else
    echo "✅ No local changes, pulling..."
    git pull
fi

echo "✅ Pull complete!"
git log --oneline -3