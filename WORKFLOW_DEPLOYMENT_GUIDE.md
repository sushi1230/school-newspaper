# Workflow Features Deployment Guide

## ✅ What's Been Implemented

I've completed the full submission → approval → notifications workflow:

### 1. **Submission Workflow** ✅
- Writers can submit articles for review from WritersDashboard
- Status changes from "Draft" → "Submitted"
- Editors receive in-app notifications

### 2. **Editor Approval System** ✅
- Editors can approve articles (status → "Published")
- Editors can request revisions with feedback
- Writers receive in-app notifications

### 3. **Notification System** ✅
- Real-time in-app notifications via Firestore
- Email notifications (optional, requires setup)
- Notification bell in header shows unread count

### 4. **Email Integration** ✅
- Cloud Function for sending emails
- Automatic emails on submission/approval/revision
- Uses Gmail or custom SMTP

---

## 🚀 Deployment Steps

### Step 1: Install Dependencies

```bash
cd functions
npm install
cd ..
```

### Step 2: Deploy to Firebase

```bash
# Deploy everything (Firestore rules, Functions, Hosting)
npm run firebase:deploy

# Or deploy only functions
firebase deploy --only functions
```

### Step 3: Test the Workflow

1. **As a Writer:**
   - Go to Writer Dashboard
   - Create a Google Doc for an assignment (if Google Docs is working)
   - Click "Submit for Review" button
   - Check that status changes to "Submitted"

2. **As an Editor:**
   - Go to Editorial Dashboard
   - See the submitted article
   - Click "Approve & Publish" OR "Request Revision"
   - Add feedback if requesting revision

3. **Check Notifications:**
   - Click the notification bell (🔔) in header
   - Verify notifications appear for both writer and editor

---

## 📧 Optional: Email Notifications Setup

### Option 1: Gmail (Easiest for Testing)

1. **Enable 2FA on your Gmail account**
   - Go to https://myaccount.google.com/security
   - Turn on 2-Step Verification

2. **Create an App Password**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other"
   - Name it "Headlight CMS"
   - Copy the 16-character password

3. **Configure Firebase Functions**
   ```bash
   firebase functions:config:set \
     email.user="your-email@gmail.com" \
     email.pass="your-app-password"
   ```

4. **Redeploy Functions**
   ```bash
   firebase deploy --only functions
   ```

### Option 2: Custom SMTP (Production)

Use SendGrid, Mailgun, or AWS SES for production:

1. Sign up for an email service
2. Get SMTP credentials
3. Modify `functions/index.js` line 988-992 to use custom SMTP:
   ```javascript
   const transporter = nodemailer.default.createTransport({
     host: 'smtp.sendgrid.net',
     port: 587,
     auth: {
       user: 'apikey',
       pass: process.env.SENDGRID_API_KEY
     }
   })
   ```

---

## 🔧 Fixing Google Docs Integration

You mentioned Google Docs isn't working. Here's how to fix it:

### Step 1: Enable Google APIs

1. Go to https://console.cloud.google.com
2. Select your Firebase project
3. Navigate to **APIs & Services → Library**
4. Enable these APIs:
   - Google Docs API
   - Google Drive API
   - Google Sheets API

### Step 2: Create Service Account

1. In Google Cloud Console, go to **IAM & Admin → Service Accounts**
2. Click **Create Service Account**
3. Name: `headlight-cms-service`
4. Click **Create and Continue**
5. Grant role: **Editor** (or custom roles for Docs/Drive/Sheets)
6. Click **Done**

### Step 3: Generate Service Account Key

1. Click on the service account you just created
2. Go to **Keys** tab
3. Click **Add Key → Create New Key**
4. Choose **JSON** format
5. Save the file securely

### Step 4: Create Drive Folder

1. Go to https://drive.google.com
2. Create a folder: "The Headlight Articles 2026"
3. Copy the folder ID from URL:
   ```
   https://drive.google.com/drive/folders/YOUR_FOLDER_ID_HERE
   ```
4. Share this folder with your service account email:
   - Right-click folder → Share
   - Add: `headlight-cms-service@your-project.iam.gserviceaccount.com`
   - Role: **Editor**

### Step 5: Configure Firebase Functions

```bash
# Set the service account credentials
# IMPORTANT: Replace newlines with \\n in the private key
firebase functions:config:set \
  google.client_email="headlight-cms-service@your-project.iam.gserviceaccount.com" \
  google.private_key="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----" \
  google.drive_folder_id="YOUR_FOLDER_ID_HERE"

# Or use environment variables (recommended)
firebase functions:secrets:set GOOGLE_CLIENT_EMAIL
firebase functions:secrets:set GOOGLE_PRIVATE_KEY
firebase functions:secrets:set DRIVE_FOLDER_ID
```

### Step 6: Update Environment Variables

Edit `.env` file:
```bash
VITE_GOOGLE_DRIVE_FOLDER_ID=YOUR_FOLDER_ID_HERE
```

### Step 7: Deploy Functions

```bash
firebase deploy --only functions
```

### Step 8: Test Google Docs Creation

1. Go to Writer Dashboard
2. Click "Create Doc" on an assignment
3. Verify a Google Doc is created in your Drive folder
4. Click "Open Doc" to verify access

---

## 🧪 Testing Checklist

- [ ] Writer can submit article
- [ ] Editor receives notification
- [ ] Editor can approve article
- [ ] Writer receives approval notification
- [ ] Editor can request revision
- [ ] Writer receives revision notification with feedback
- [ ] Email notifications work (if configured)
- [ ] Google Doc creation works
- [ ] Word count syncs from Google Docs (future feature)

---

## 📊 Database Schema

### Firestore Collections

**notifications**
```javascript
{
  type: 'submission' | 'approval' | 'revision_requested' | 'deadline',
  title: string,
  message: string,
  recipientEmail: string,
  articleId: string,
  docUrl: string,
  read: boolean,
  createdAt: timestamp,
  emailSent: boolean (optional),
  emailSentAt: timestamp (optional)
}
```

**articles**
```javascript
{
  title: string,
  status: 'Draft' | 'Submitted' | 'Revision Requested' | 'Published',
  writers: string[],
  editors: string[],
  authorEmail: string,
  googleDocId: string,
  googleDocLink: string,
  submittedAt: timestamp,
  submittedBy: string,
  approvedBy: string,
  rejectedBy: string,
  rejectionReason: string,
  publishedAt: timestamp,
  lastModified: timestamp
}
```

---

## 🐛 Troubleshooting

### Notifications Not Appearing
1. Check Firestore Rules allow reading `notifications` collection
2. Verify user email matches `recipientEmail` in notification
3. Check browser console for errors

### Google Docs Not Creating
1. Verify service account has access to Drive folder
2. Check Cloud Functions logs: `firebase functions:log`
3. Ensure APIs are enabled in Google Cloud Console

### Emails Not Sending
1. Verify email config: `firebase functions:config:get`
2. Check App Password is correct
3. Check Cloud Functions logs for email errors

### Submit Button Not Working
1. Check that article has `googleDocLink` or `docUrl` property
2. Verify user has writer role
3. Check browser console for errors

---

## 🚦 Production Checklist

Before going live:

- [ ] Deploy Cloud Functions
- [ ] Set up email notifications
- [ ] Configure Google Docs integration
- [ ] Test complete workflow
- [ ] Update Firestore security rules
- [ ] Set up monitoring/alerts
- [ ] Create backup strategy
- [ ] Document workflow for team

---

## 📞 Support

If you encounter issues:

1. Check Cloud Functions logs:
   ```bash
   firebase functions:log --only onNotificationCreated,sendEmailNotification
   ```

2. Check Firestore data:
   - Go to Firebase Console → Firestore
   - Verify notifications collection exists
   - Check article status values

3. Test with mock data first before connecting to production

---

## 🎯 Next Steps

### Immediate
1. Deploy the workflow features
2. Test with real users (writer + editor accounts)
3. Set up email notifications

### Future Enhancements
1. Word count auto-sync from Google Docs
2. Deadline reminders
3. Bulk operations for editors
4. Analytics for submission times
5. Writer performance metrics
6. Automated publishing schedules

---

**All workflow features are now ready for deployment!** 🎉
