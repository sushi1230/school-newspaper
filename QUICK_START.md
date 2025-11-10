# Quick Start - Get Up and Running in 5 Minutes

## 1️⃣ Create `.env` File

Copy the template:
```bash
cp .env.example .env
```

## 2️⃣ Get Your Firebase Config

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named `school-newspaper`
3. Register a Web app
4. Copy the config values
5. Paste into `.env`:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=school-newspaper.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=school-newspaper
VITE_FIREBASE_STORAGE_BUCKET=school-newspaper.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123...
VITE_FIREBASE_APP_ID=1:123:web:abc...
```

## 3️⃣ Set Up Google Cloud

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable: **Google Drive API** + **Google Sheets API**
4. Create OAuth Credentials (Web)
5. Copy to `.env`:

```env
VITE_GOOGLE_API_KEY=AIzaSy...
VITE_GOOGLE_CLIENT_ID=123...apps.googleusercontent.com
```

## 4️⃣ Create Firestore Database

In Firebase Console:
1. Go to **Firestore Database**
2. Click **Create Database**
3. Start in **Test Mode**
4. Create these collections: `articles`, `submissions`, `users`, `videos`

## 5️⃣ Enable Storage

In Firebase Console:
1. Go to **Storage**
2. Click **Get Started**
3. Use default rules

## 6️⃣ Create Google Sheets

Create 2 Google Sheets:

**Sheet 1: "Writer Assignments"**
- Columns: Title, Deadline, Status, Priority, Assigned Writer, Notes

**Sheet 2: "Editorial Submissions"**
- Columns: Title, Author, Date, Status, Word Count, Category, Notes, Editor

Get their IDs from the URL and add to `.env`:
```env
VITE_GOOGLE_ASSIGNMENTS_SHEET_ID=1abc...
VITE_GOOGLE_SUBMISSIONS_SHEET_ID=1xyz...
```

## 7️⃣ Run the App

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`

## ✅ You're Done!

Your app now connects to:
- ✅ Firebase Authentication (Google Sign-in)
- ✅ Firestore Database (articles, submissions, users, videos)
- ✅ Firebase Storage (file uploads)
- ✅ Google Sheets (assignment tracking)
- ✅ Google Drive (resource sharing)

---

## What's Next?

- **Full Setup Details**: Read [`SETUP_GUIDE.md`](./SETUP_GUIDE.md)
- **Developer Examples**: Check [`DEVELOPER_GUIDE.md`](./DEVELOPER_GUIDE.md)
- **Cloud Functions**: See [`CLOUD_FUNCTIONS_SETUP.md`](./CLOUD_FUNCTIONS_SETUP.md)
- **Architecture**: Review [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Troubleshooting

### "Firebase not configured"
→ Make sure `.env` file exists in the root directory with all values filled in

### "Google sign-in not working"
→ Check that Google OAuth credentials are created and authorized domains include your domain

### App not running
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

**Questions?** Check the full guides or review the code in `src/firebase.js` and `src/services/`
