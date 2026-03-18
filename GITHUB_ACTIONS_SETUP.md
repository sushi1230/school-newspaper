# GitHub Actions Setup for Automatic Deployment

Your Firebase hosting is deployed! To enable automatic deployments when you push to GitHub, follow these steps:

## Step 1: Generate Firebase Service Account Key

1. Go to the [Firebase Console](https://console.firebase.google.com/project/ibwheadlight-ee5a7/settings/serviceaccounts/adminsdk)
2. Click on "Service accounts" tab
3. Click "Generate new private key"
4. Click "Generate key" - this will download a JSON file

## Step 2: Add the Secret to GitHub

1. Go to your GitHub repository: https://github.com/sushi1230/school-newspaper
2. Click on "Settings" (top right of the repo page)
3. In the left sidebar, click "Secrets and variables" → "Actions"
4. Click "New repository secret"
5. Name: `FIREBASE_SERVICE_ACCOUNT_IBWHEADLIGHT_EE5A7`
6. Value: Open the JSON file you downloaded in Step 1 and paste the ENTIRE contents
7. Click "Add secret"

## Step 3: Test the Workflow

After adding the secret, push any change to the main branch, and GitHub Actions will automatically:
- Build your project
- Deploy to Firebase Hosting

You can monitor the deployment progress in the "Actions" tab of your GitHub repository.

## What's Already Set Up

✅ Firebase project connected (ibwheadlight-ee5a7)
✅ Build process tested and working
✅ Manual deployment successful
✅ GitHub Actions workflows created:
   - `.github/workflows/firebase-hosting-merge.yml` (deploys on push to main)
   - `.github/workflows/firebase-hosting-pull-request.yml` (preview deploys on PRs)

## Current Hosting URL

Your site is live at: **https://ibwheadlight-ee5a7.web.app**

## Custom Domain Setup (Optional)

If you want to use your custom domain (ibwheadlight.com):
1. Go to Firebase Console → Hosting
2. Click "Add custom domain"
3. Follow the instructions to add DNS records

## Manual Deployment

You can always deploy manually with:
```bash
npm run deploy
```
