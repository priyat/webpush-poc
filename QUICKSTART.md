# Quick Start Guide

This guide will help you get the Web Push Notification POC up and running in 10 minutes.

## Prerequisites

- Node.js 18+ installed
- A Firebase project created

## Step 1: Get Firebase Credentials (5 minutes)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or select existing one
3. Enable Cloud Messaging:
   - Go to Messaging in left sidebar
   - Note your Sender ID (under API keys section)

4. Get Web App Config:
   - Click settings icon → Project Settings
   - Go to "Your apps" section
   - Click the web icon `</>` to register web app
   - Copy the firebaseConfig

5. Generate VAPID Key:
   - Go back to Cloud Messaging tab
   - Under "Web configuration" → "Web credentials"
   - Copy the VAPID key or generate new one

6. Create Service Account Private Key:
   - Go to Service Accounts tab
   - Click "Generate New Private Key"
   - This downloads a JSON file - keep it safe!

## Step 2: Setup Environment (2 minutes)

Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase credentials:
```env
# From your Firebase web config
NEXT_PUBLIC_FIREBASE_API_KEY="xxx"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="xxx.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="xxx"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="xxx.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="xxx"
NEXT_PUBLIC_FIREBASE_APP_ID="xxx"
NEXT_PUBLIC_FIREBASE_VAPID_KEY="xxx"

# From service account JSON
FIREBASE_PROJECT_ID="xxx"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nxxx\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="xxx@iam.gserviceaccount.com"

# Keep these as default
DATABASE_URL="file:./dev.db"
JWT_SECRET="change-this-to-random-secret"
```

## Step 3: Install & Setup Database (2 minutes)

```bash
npm install
npm run prisma:push
```

## Step 4: Update Service Worker Config (1 minute)

Edit `/public/firebase-messaging-sw.js` and update the firebaseConfig:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id",
};
```

## Step 5: Run the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Testing the App

### Create Test Accounts

1. **Register a normal user:**
   - Go to http://localhost:3000/register
   - Fill in details and click Register
   - You'll be logged in to dashboard

2. **Create a superadmin (open another terminal):**
   ```bash
   npm run prisma:studio
   ```
   - Go to User table
   - Create a new user with role: "SUPERADMIN"

### Test Messaging

1. **Tab 1 - Normal User:**
   - Open http://localhost:3000
   - Register/Login as normal user
   - Accept push notifications
   - Go to dashboard
   - Copy your user ID from URL or dev tools

2. **Tab 2 - Superadmin:**
   - Open http://localhost:3000 in new tab
   - Login as superadmin
   - Go to http://localhost:3000/admin
   - Write a message
   - Select the normal user
   - Click "Send Message"

3. **Check Tab 1:**
   - You should get a browser notification
   - Notification will also appear on dashboard

## Database Management

View and edit data:
```bash
npm run prisma:studio
```

This opens a web interface at http://localhost:5555

## Common Issues

**Q: Push notification not appearing?**
- A: Check browser notification permission (top right corner)
- A: Check browser console for errors
- A: Verify Firebase credentials in `.env.local`

**Q: Getting "Cannot find module" errors?**
- A: Run `npm install` again
- A: Delete `node_modules` and `.next` folders, then run `npm install`

**Q: Database not working?**
- A: Delete `prisma/dev.db` and run `npm run prisma:push`

**Q: Service Worker not loading?**
- A: Check `/public/firebase-messaging-sw.js` exists
- A: Clear browser cache (Ctrl+Shift+Delete)
- A: Check browser DevTools → Application → Service Workers

## What's Next?

- Explore the admin dashboard
- Try sending messages to multiple users
- Test offline notifications by closing the app and logging back in
- Check database with Prisma Studio
- Review the full [README.md](./README.md) for more details

## Useful Commands

```bash
# Development
npm run dev

# Build for production
npm build

# View and edit database
npm run prisma:studio

# Generate Prisma client
npm run prisma:generate

# View database migrations
npm run prisma:migrate
```

---

Need help? Check out the [README.md](./README.md) for full documentation.
