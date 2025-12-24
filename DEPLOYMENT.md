# Numidians Deployment Guide

## Overview
This guide covers deploying the Numidians community platform to Netlify.

## Pre-Deployment Checklist

### 1. **Lovable References Removed** ✓
All Lovable traces have been removed:
- ✓ Removed `lovable-tagger` from `vite.config.ts`
- ✓ Updated `index.html` metadata (title, description, og:tags)
- ✓ Replaced `README.md` with project-specific documentation
- ✓ Replaced Lovable API with OpenAI API in chat function

### 2. **Deployment Logging Added** ✓
Comprehensive logging system has been implemented:
- ✓ `DeploymentLogger.ts` - Central logging utility
- ✓ Console logging in `main.tsx` for app startup and errors
- ✓ Data fetch logging in GamingPage, WorkshopsPage, and EventsSection
- ✓ `DeploymentDiagnostics.tsx` - Component for real-time health checks

### 3. **Netlify Configuration** ✓
Created `netlify.toml` with:
- ✓ Build command: `npm run build`
- ✓ Publish directory: `dist`
- ✓ SPA routing configuration
- ✓ Security headers
- ✓ Caching policies
- ✓ Function logging configuration

## Environment Variables

### Required for Netlify Deployment

Set these in your Netlify project settings (Settings → Build & Deploy → Environment):

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
OPENAI_API_KEY=your_openai_api_key  (for chat function)
```

## Deployment Steps

### 1. Push Code to Git
```bash
git add .
git commit -m "Remove Lovable traces and add Netlify deployment configuration"
git push origin main
```

### 2. Connect Repository to Netlify
1. Go to [Netlify](https://netlify.com)
2. Click "New site from Git"
3. Select your repository
4. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables from above

### 3. Set Environment Variables
In Netlify Dashboard:
1. Go to Site Settings → Build & Deploy → Environment
2. Add the required environment variables
3. Trigger a new deploy

### 4. Deploy
```bash
# Netlify will automatically deploy on git push to main
# Or manually trigger in Netlify Dashboard
```

## Monitoring & Diagnostics

### Browser Console Logs
Check browser console for deployment logs prefixed with:
- `[Deployment]` - System startup and environment info
- `[Gaming]` - Gaming room operations
- `[Workshops]` - Workshop operations
- `[Events]` - Event operations
- `[NumiBot]` - Chat function logs

### DeploymentDiagnostics Component
Add to your admin page to check system health:
```tsx
import DeploymentDiagnostics from "@/components/DeploymentDiagnostics";

// In your admin component:
<DeploymentDiagnostics />
```

This will check:
- Environment variables
- Supabase connection
- Data availability (Gaming Rooms, Workshops, Events)
- Browser APIs (Local Storage)

### Key Logging Points

#### Gaming Page (`src/pages/GamingPage.tsx`)
- `[Gaming] Fetching available gaming rooms from Supabase...`
- `[Gaming] Successfully fetched X gaming rooms`
- `[Gaming] Room: {name} ({capacity} capacity, {games} games)`
- `[Gaming] Fetching user gaming room memberships`
- `[Gaming] User is a member of X gaming rooms`

#### Workshops Page (`src/pages/WorkshopsPage.tsx`)
- `[Workshops] Fetching published workshops from Supabase...`
- `[Workshops] Successfully fetched X workshops`
- `[Workshops] Workshop: {title} ({category}) - {date}`
- `[Workshops] Fetching registration counts for X workshops`

#### Events Section (`src/components/EventsSection.tsx`)
- `[Events] Fetching published events from Supabase...`
- `[Events] Successfully fetched X events`
- `[Events] Event: {title} ({category}) - {date}`
- `[Events] Fetching registration counts for X events`

#### Chat Function (`supabase/functions/chat/index.ts`)
- `[NumiBot Chat] Received chat request with X messages`
- `[NumiBot] Streaming response back to client`
- `[NumiBot] AI API error: {status} {message}`

## Troubleshooting

### Issue: Gaming/Workshops/Events not loading in production

**Solution:**
1. Check browser console for `[Gaming]`, `[Workshops]`, or `[Events]` error logs
2. Verify environment variables are set in Netlify
3. Use DeploymentDiagnostics component to check Supabase connection
4. Check Netlify deploy logs (Deploys → View log)

### Issue: Supabase connection failed

**Solution:**
1. Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are correct
2. Check that Supabase database tables exist:
   - `gaming_rooms`
   - `workshops`
   - `events`
   - `workshop_registrations`
   - `event_registrations`
3. Verify Supabase project is active and not in paused state

### Issue: Chat function not working

**Solution:**
1. Verify `OPENAI_API_KEY` is set in Netlify environment
2. Check Netlify Functions logs
3. Verify OpenAI API account has sufficient credits
4. Check browser console for `[NumiBot]` error logs

### Issue: API rate limiting errors

**Check logs:**
- `[Workshops] Error fetching registration counts: 429`
- `[Events] Error fetching events: 429`

**Solution:**
1. Implement request debouncing
2. Reduce polling frequency
3. Cache responses longer
4. Contact Supabase support if persistent

## Performance Optimization

The application logs performance metrics on startup:
```
[Deployment] Performance Metrics:
- Page Load Time: {ms}
- Connection Time: {ms}
- Render Time: {ms}
```

Monitor these metrics to identify bottlenecks.

## GitHub Actions (Optional)

Create `.github/workflows/deploy.yml` for automatic deployment:

```yaml
name: Deploy to Netlify
on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v2.0
        with:
          publish-dir: './dist'
          production-branch: main
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## Additional Resources

- [Netlify Documentation](https://docs.netlify.com)
- [Vite Build Guide](https://vitejs.dev/guide/build.html)
- [Supabase Client Setup](https://supabase.com/docs/reference/javascript/introduction)
- [OpenAI API Documentation](https://platform.openai.com/docs)

## Support

For deployment issues, check:
1. Netlify deploy log
2. Browser console logs (start with `[Deployment]`)
3. Supabase project status
4. Environment variables configuration

---

**Last Updated:** December 24, 2025
**Status:** All Lovable traces removed, deployment logging configured
