# Google Cloud Run + GitHub CI/CD Setup Guide

This guide sets up **automatic deployment** when you push changes to GitHub using Google Cloud Run and Cloud Build.

## 🏗️ Architecture Overview

```
Your GitHub Repo
       ↓
    Commit
       ↓
GitHub → Cloud Build (trigger)
       ↓
   Build Docker image
       ↓
   Push to Container Registry
       ↓
  Deploy to Cloud Run
       ↓
  Available at ibwheadlight.com ✅
```

---

## Prerequisites

- ✅ GitHub account with your repo
- ✅ Google Cloud Project (school-newspaper)
- ✅ Firebase project set up
- ✅ Docker knowledge (not required, we'll use Dockerfile)

---

## Step 1: Create Dockerfile

Create a file named `Dockerfile` in your project root:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the app
RUN npm run build

# Runtime stage
FROM node:18-alpine

WORKDIR /app

# Copy built dist folder from builder
COPY --from=builder /app/dist ./dist

# Install simple HTTP server to serve the app
RUN npm install -g serve

# Expose port (Cloud Run uses 8080)
EXPOSE 8080

# Start the server
CMD ["serve", "-s", "dist", "-l", "8080"]
```

Save as: `/Users/wfagan5911/school-newspaper/Dockerfile`

---

## Step 2: Create .dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.DS_Store
dist
coverage
functions/node_modules
```

Save as: `/Users/wfagan5911/school-newspaper/.dockerignore`

---

## Step 3: Set Up Cloud Build

### In Google Cloud Console:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your `school-newspaper` project
3. Search for **"Cloud Build"** in the top search bar
4. Click on **Cloud Build**

### Connect GitHub Repository:

1. In Cloud Build, go to **Triggers** (left sidebar)
2. Click **"Create Trigger"**
3. Under "Source", click **"Connect repository"**
4. Select **GitHub** as the source
5. Authorize Google Cloud to access GitHub
6. Select your `school-newspaper` repository
7. Click **"Connect"**

### Create Build Trigger:

1. Name: `Deploy to Cloud Run`
2. Event: **Push to a branch**
3. Branch: `main` (or your primary branch)
4. Configuration: **Cloud Build configuration file**
5. Cloud Build config location: `cloudbuild.yaml`
6. Click **"Create"**

---

## Step 4: Create Cloud Build Configuration

Create a file named `cloudbuild.yaml` in your project root:

```yaml
steps:
  # Step 1: Build Docker image
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'build'
      - '-t'
      - 'gcr.io/$PROJECT_ID/school-newspaper:$SHORT_SHA'
      - '-t'
      - 'gcr.io/$PROJECT_ID/school-newspaper:latest'
      - '.'

  # Step 2: Push image to Container Registry
  - name: 'gcr.io/cloud-builders/docker'
    args:
      - 'push'
      - 'gcr.io/$PROJECT_ID/school-newspaper:$SHORT_SHA'

  # Step 3: Deploy to Cloud Run
  - name: 'gcr.io/cloud-builders/gke-deploy'
    args:
      - 'run'
      - '-f=.'
      - '-i=gcr.io/$PROJECT_ID/school-newspaper:$SHORT_SHA'
      - '-l=gcr.io/$PROJECT_ID/school-newspaper'
      - '-o=/workspace/output'
    env:
      - 'CLOUDSDK_COMPUTE_ZONE=us-central1'

  # Alternative simpler Step 3: Deploy directly to Cloud Run
  # - name: 'gcr.io/cloud-builders/run'
  #   args:
  #     - 'deploy'
  #     - 'school-newspaper'
  #     - '--image=gcr.io/$PROJECT_ID/school-newspaper:$SHORT_SHA'
  #     - '--region=us-central1'
  #     - '--platform=managed'
  #     - '--allow-unauthenticated'

images:
  - 'gcr.io/$PROJECT_ID/school-newspaper:$SHORT_SHA'
  - 'gcr.io/$PROJECT_ID/school-newspaper:latest'
```

Save as: `/Users/wfagan5911/school-newspaper/cloudbuild.yaml`

---

## Step 5: Deploy Cloud Run Service

### First Time Setup (Manual):

```bash
# Build and push image
docker build -t gcr.io/school-newspaper/school-newspaper:latest .

# Push to Google Container Registry
docker push gcr.io/school-newspaper/school-newspaper:latest

# Deploy to Cloud Run
gcloud run deploy school-newspaper \
  --image gcr.io/school-newspaper/school-newspaper:latest \
  --region us-central1 \
  --allow-unauthenticated
```

### Or use Cloud Console:

1. Go to **Cloud Run** in Google Cloud Console
2. Click **"Create Service"**
3. Deploy one of the following ways:
   - **From source code**: Connect GitHub, select repo and branch
   - **From container image**: Select image from Container Registry

### Configuration:

- **Service name**: `school-newspaper`
- **Region**: `us-central1`
- **Allow unauthenticated invocations**: ✅ Yes
- **Memory**: 512 MB (or higher)
- **CPU**: 1 vCPU

---

## Step 6: Connect Cloud Run to Your Domain

### In Google Cloud Console:

1. Go to **Cloud Run**
2. Click your `school-newspaper` service
3. Go to the **Connections** tab
4. Click **"Add Custom Domain"**
5. Enter: `ibwheadlight.com`
6. Add DNS records (same as Firebase)
7. Wait for verification (usually 24 hours)

### Alternative: Keep Firebase Hosting

If you want to keep using Firebase Hosting (easier):
- Keep your current Firebase setup
- Cloud Run is just for backend services (optional)
- Use Firestore + Firebase Storage

---

## Step 7: Set Environment Variables in Cloud Run

Your app needs access to Firebase credentials. Set them in Cloud Run:

1. Go to **Cloud Run** → `school-newspaper` service
2. Click **"Edit & Deploy New Revision"**
3. Under **Container**, expand **"Environment variables"**
4. Add each variable from your `.env`:
   ```
   VITE_FIREBASE_API_KEY=YOUR_VALUE
   VITE_FIREBASE_AUTH_DOMAIN=YOUR_VALUE
   ... (all Firebase variables)
   VITE_GOOGLE_API_KEY=YOUR_VALUE
   ... (all Google variables)
   ```

**Important:** Never commit `.env` to Git. Only store secrets in Cloud Run!

---

## Step 8: How CI/CD Works

### When you push to GitHub:

```
git commit -m "Update article styles"
git push origin main
       ↓
GitHub → Cloud Build (automatic trigger)
       ↓
Cloud Build reads cloudbuild.yaml
       ↓
1. Builds Docker image
2. Pushes to Container Registry
3. Deploys to Cloud Run
       ↓
Changes live in ~2-5 minutes ✅
```

### Monitor builds:

1. Go to **Cloud Build** → **History**
2. See build status, logs, and duration
3. Click on a build to see detailed logs

---

## Step 9: Rollback (If Something Breaks)

### Cloud Run Revisions:

1. Go to **Cloud Run** → `school-newspaper`
2. Click **"Revisions"** tab
3. See all deployed versions
4. Click a previous revision → **"Manage Traffic"**
5. Route 100% traffic to previous version
6. Takes effect immediately ✅

---

## Step 10: Monitoring & Logs

### View Logs:

```bash
# In Cloud Console, go to Cloud Run service
# Click "Logs" tab
# See real-time application logs
```

### Set Up Alerts:

1. Go to **Cloud Monitoring**
2. Create alert for:
   - High error rate
   - High latency
   - Service down

---

## Cost Estimation

**Cloud Run Free Tier Includes:**
- 2 million requests/month
- 360,000 GB-seconds/month
- 1 GB memory

**When you pay:**
- Requests beyond 2M
- Compute time beyond 360K GB-seconds
- Typical cost: $0.00-$5/month for school website

---

## Troubleshooting

### Build Fails with "Permission denied"

**Solution:**
```bash
# Make sure Cloud Build has permission to deploy
gcloud projects add-iam-policy-binding PROJECT_ID \
  --member=serviceAccount:PROJECT_NUMBER@cloudbuild.gserviceaccount.com \
  --role=roles/run.admin
```

### Environment variables not working

**Solution:**
- Check that variables are set in Cloud Run (not just .env)
- Restart the service after changing env vars
- Use Cloud Run UI to verify variables are set

### Cloud Run service shows blank page

**Solution:**
- Check Cloud Run logs for errors
- Verify Dockerfile builds locally: `docker build .`
- Check that dist/ folder is created properly

### Deployment takes too long

**Solution:**
- Usually takes 2-5 minutes
- Check build logs in Cloud Build → History
- Node modules caching can help speed it up

---

## Deployment Checklist

- [ ] Dockerfile created
- [ ] .dockerignore created
- [ ] cloudbuild.yaml created
- [ ] GitHub repo connected to Cloud Build
- [ ] Cloud Build trigger created for main branch
- [ ] Cloud Run service deployed
- [ ] Environment variables set in Cloud Run
- [ ] Domain configured (if using Cloud Run as main)
- [ ] Test deployment: make a small change and push
- [ ] Verify changes appear on website in ~5 minutes

---

## Next Steps

1. **Test the pipeline:**
   ```bash
   git add .
   git commit -m "Test CI/CD pipeline"
   git push origin main
   ```

2. **Watch the build:**
   - Go to Cloud Build → History
   - See it build and deploy in real-time

3. **Verify deployment:**
   - Visit your website
   - See your changes live ✅

4. **Set up monitoring:**
   - Monitor Cloud Run performance
   - Set up alerts for errors

---

## Commands Reference

```bash
# Build Docker image locally
docker build -t school-newspaper .

# Run Docker image locally
docker run -p 8080:8080 school-newspaper

# Push to Container Registry
docker push gcr.io/school-newspaper/school-newspaper:latest

# Deploy to Cloud Run
gcloud run deploy school-newspaper \
  --image gcr.io/school-newspaper/school-newspaper:latest \
  --region us-central1 \
  --allow-unauthenticated

# View Cloud Run logs
gcloud run logs read school-newspaper --region us-central1
```

---

**Your app now deploys automatically on every GitHub push!** 🚀
