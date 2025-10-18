# Deployment Guide - LearnHub LMS

This guide walks you through deploying the LearnHub LMS to production.

## Prerequisites

- GitHub account
- Vercel account (for frontend)
- Supabase project (database already configured)

## Step 1: Prepare Your Repository

1. Initialize git repository (if not already done):
```bash
git init
git add .
git commit -m "Initial commit: LearnHub LMS"
```

2. Create a new repository on GitHub

3. Push your code:
```bash
git remote add origin https://github.com/yourusername/learnhub-lms.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure your project:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

5. Add Environment Variables:
   - `VITE_SUPABASE_URL` - Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key

6. Click "Deploy"

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Add environment variables
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
```

## Step 3: Configure Supabase

Your database is already set up! But verify:

1. Go to your Supabase dashboard
2. Check that all tables exist under "Table Editor"
3. Verify RLS policies are enabled under "Authentication" > "Policies"
4. Confirm your URL and anon key in "Settings" > "API"

## Step 4: Test Your Deployment

1. Visit your Vercel URL
2. Test user registration (both student and teacher)
3. Test login
4. Create a test course (as teacher)
5. Enroll in a course (as student)
6. Submit an assignment
7. Grade an assignment (as teacher)
8. Test discussions and materials

## Alternative Deployment Options

### Deploy to Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" > "Import an existing project"
3. Connect to GitHub
4. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Add environment variables in Site settings > Environment variables
6. Deploy

### Deploy to Railway

Frontend deployment on Railway:

1. Go to [railway.app](https://railway.app)
2. Click "New Project" > "Deploy from GitHub repo"
3. Select your repository
4. Add environment variables
5. Railway will auto-detect and deploy your Vite app

## Environment Variables Reference

Make sure these are set in your deployment platform:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Where to find these:**
- Supabase Dashboard > Settings > API
- URL is the "Project URL"
- Anon Key is the "anon public" key

## Post-Deployment Checklist

- [ ] Application loads correctly
- [ ] Users can register and login
- [ ] Teachers can create courses
- [ ] Students can enroll in courses
- [ ] Assignments can be created and submitted
- [ ] Grading system works
- [ ] Discussions post correctly
- [ ] Materials can be uploaded
- [ ] All pages are responsive
- [ ] No console errors

## Monitoring & Maintenance

### Vercel Analytics
- Enable Web Analytics in Vercel dashboard
- Monitor page views and performance

### Supabase Monitoring
- Check database usage in Supabase dashboard
- Monitor API calls
- Review authentication logs

## Troubleshooting

### Issue: "Failed to fetch"
- Check environment variables are set correctly
- Verify Supabase URL and keys
- Check browser console for CORS errors

### Issue: Authentication not working
- Verify Supabase auth is enabled
- Check email confirmation is disabled (or configured)
- Review RLS policies in Supabase

### Issue: Database queries failing
- Check RLS policies are correct
- Verify user is authenticated
- Review Supabase logs

## Performance Optimization

1. **Enable Vercel Analytics** for monitoring
2. **Use Supabase connection pooling** for better database performance
3. **Implement caching** for frequently accessed data
4. **Optimize images** before uploading as materials
5. **Monitor bundle size** and code-split if needed

## Security Best Practices

- Never commit `.env` files
- Keep Supabase service role key secret
- Use HTTPS only (automatic on Vercel)
- Review RLS policies regularly
- Keep dependencies updated

## Support

For issues during deployment:
- Check Vercel deployment logs
- Review Supabase database logs
- Consult this documentation
- Check the main README.md

---

Your LMS is now live and ready for students and teachers!
