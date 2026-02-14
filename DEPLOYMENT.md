# Vercel Deployment Guide

## Prerequisites
- Vercel account (free at vercel.com)
- Git repository (GitHub, GitLab, or Bitbucket)
- Your Supabase credentials

## Deployment Steps

### 1. Prepare Your Code
Make sure your project structure looks like this:
```
project-root/
├── public/
│   ├── index.html
│   ├── dashboard.html
│   ├── script.js
│   └── style.css
├── server.js
├── package.json
├── vercel.json
├── .env.example
└── README.md
```

### 2. Create Git Repository
```bash
git init
git add .
git commit -m "Initial commit - Production login system"
```

### 3. Push to GitHub
```bash
git remote add origin https://github.com/yourusername/your-repo-name.git
git branch -M main
git push -u origin main
```

### 4. Deploy to Vercel

**Option A: Using Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - What's your project's name? (your choice)
# - In which directory is your code located? ./
# - Want to override the settings? No
```

**Option B: Using Vercel Dashboard**
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your Git repository
4. Configure project settings:
   - Framework Preset: Other
   - Root Directory: ./
   - Build Command: (leave empty - Vercel will auto-detect)
   - Output Directory: (leave empty)
5. Add Environment Variables:
   - `SUPABASE_URL` = your Supabase project URL
   - `SUPABASE_ANON_KEY` = your Supabase anon key
   - `JWT_SECRET` = your Supabase JWT secret
   - `NODE_ENV` = production
6. Click "Deploy"

### 5. Configure Environment Variables
In Vercel Dashboard:
1. Go to your project settings
2. Navigate to "Environment Variables"
3. Add these variables:
   ```
   SUPABASE_URL = https://your-project.supabase.co
   SUPABASE_ANON_KEY = your_anon_key_here
   JWT_SECRET = your_jwt_secret_here
   NODE_ENV = production
   ```

### 6. Update Supabase Configuration
In your Supabase dashboard:
1. Go to Authentication > Settings
2. Update "Site URL" to your Vercel deployment URL
3. Add your Vercel URL to "Additional Redirect URLs" if needed

### 7. Test Your Deployment
1. Visit your Vercel deployment URL
2. Test registration and login
3. Verify dashboard functionality

## Common Issues and Solutions

### Environment Variables Not Loading
- Double-check that all environment variables are added in Vercel
- Ensure variable names match exactly
- Redeploy after adding environment variables

### CORS Issues
- Make sure your Supabase URL is correctly configured
- Check that the site URL in Supabase matches your Vercel deployment

### Database Connection
- Verify Supabase credentials are correct
- Ensure your Supabase project is active
- Check that the profiles table exists

## Production Checklist
- [ ] Environment variables configured
- [ ] Supabase credentials verified
- [ ] Database tables created
- [ ] Registration/login tested
- [ ] Dashboard functionality verified
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active (automatic with Vercel)

## Useful Vercel Commands
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel --prod

# View logs
vercel logs

# Check deployment status
vercel inspect
```

Your login system is now ready for production deployment on Vercel!