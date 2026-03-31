# 🚀 Pushing TrashToTreasure to GitHub

Follow these steps to push your TrashToTreasure project to GitHub.

## Prerequisites
- GitHub account
- Git installed on your computer
- Terminal/Command Prompt access

## Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the **+** icon (top right) → **New repository**
3. Fill in repository details:
   - **Name**: `TrashToTreasure` (or your preferred name)
   - **Description**: "Sustainability platform for exchanging second-hand items - React Native + Django"
   - **Visibility**: 
     - Choose **Public** (if you want to share)
     - Choose **Private** (if you want to keep it private)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
4. Click **Create repository**

## Step 2: Configure Git (First Time Only)

If you haven't set up Git before, configure your identity:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Add Remote Repository

Copy the repository URL from GitHub (it will look like `https://github.com/YOUR_USERNAME/TrashToTreasure.git`)

Then run:

```bash
cd /Users/deepmehta/Documents/Projects/TrashToTreasure

# Add GitHub as remote repository
git remote add origin https://github.com/YOUR_USERNAME/TrashToTreasure.git

# Verify remote was added
git remote -v
```

## Step 4: Push to GitHub

Push your code to GitHub:

```bash
# Push main branch to GitHub
git push -u origin main
```

If prompted for credentials:
- **Username**: Your GitHub username
- **Password**: Use a [Personal Access Token](https://github.com/settings/tokens) (not your GitHub password)

### Creating a Personal Access Token (if needed):
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click **Generate new token (classic)**
3. Give it a name like "TrashToTreasure"
4. Select scopes: Check **repo** (full control of private repositories)
5. Click **Generate token**
6. **Copy the token immediately** (you won't see it again!)
7. Use this token as your password when pushing

## Step 5: Verify on GitHub

1. Go to your GitHub repository page
2. You should see all your files listed
3. Check that README.md displays properly

## 🎉 Success!

Your TrashToTreasure project is now on GitHub!

## Next Steps

### Add Topics/Tags (Optional)
On your GitHub repository page:
1. Click **⚙️ Settings**
2. In the "Topics" section, add relevant tags:
   - `react-native`
   - `expo`
   - `django`
   - `sustainability`
   - `eco-friendly`
   - `mobile-app`
   - `rest-api`

### Add Repository Badges (Optional)
Edit your README.md to update the GitHub badges:

```markdown
[![GitHub Stars](https://img.shields.io/github/stars/YOUR_USERNAME/TrashToTreasure)](https://github.com/YOUR_USERNAME/TrashToTreasure/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/YOUR_USERNAME/TrashToTreasure)](https://github.com/YOUR_USERNAME/TrashToTreasure/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/YOUR_USERNAME/TrashToTreasure)](https://github.com/YOUR_USERNAME/TrashToTreasure/issues)
```

### Enable GitHub Pages (for Documentation)
1. Go to repository Settings → Pages
2. Source: Deploy from a branch
3. Branch: `main` → `/docs` (if you create a docs folder)
4. Save

### Set Up GitHub Actions (CI/CD)
Create `.github/workflows/ci.yml` for automated testing:

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.10'
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
      - name: Run tests
        run: |
          cd backend
          python manage.py test

  frontend-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: |
          cd frontend
          npm install --legacy-peer-deps
      - name: Build
        run: |
          cd frontend
          npm run build || true
```

## Common Git Commands

```bash
# Check status of changes
git status

# Add all changes
git add -A

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# Pull latest changes from GitHub
git pull

# Create a new branch
git checkout -b feature/new-feature

# Switch branches
git checkout main

# View commit history
git log --oneline

# View remote repositories
git remote -v
```

## Troubleshooting

### Error: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/TrashToTreasure.git
```

### Error: "failed to push some refs"
```bash
# Pull latest changes first
git pull origin main --rebase

# Then push
git push -u origin main
```

### Error: "Authentication failed"
- Make sure you're using a Personal Access Token, not your password
- Check token has correct permissions (repo scope)
- Token might have expired - generate a new one

### Large files warning
If you get warnings about large files:
```bash
# Check file sizes
du -sh backend/db.sqlite3 backend/media/*

# Add to .gitignore if needed
echo "backend/db.sqlite3" >> .gitignore
echo "backend/media/" >> .gitignore
```

## Keeping Your Repository Updated

Every time you make changes:

```bash
# 1. Check what changed
git status

# 2. Stage changes
git add -A

# 3. Commit with message
git commit -m "Description of changes"

# 4. Push to GitHub
git push
```

---

**Questions?** Open an issue on your GitHub repository or check the [GitHub Docs](https://docs.github.com/)!
