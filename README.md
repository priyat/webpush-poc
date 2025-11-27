# Web Push Notification POC

A complete Next.js application demonstrating web push notifications using Firebase Cloud Messaging (FCM) with user roles, messaging system, and real-time notification delivery.

## Features

✅ **User Management**
- User registration and login
- Two user roles: SUPERADMIN and USER
- JWT-based authentication
- Password hashing with bcryptjs

✅ **Messaging System**
- Superadmins can compose messages
- Tag multiple users as recipients
- Messages stored in database

✅ **Web Push Notifications**
- Real-time push to logged-in users
- Offline message queue for offline users
- Notifications appear on login for offline users
- Firebase Cloud Messaging (FCM) integration
- Service Worker for background message handling

✅ **Frontend**
- Modern UI with Material-UI
- Authentication pages (Login/Register)
- User Dashboard with notifications
- Superadmin messaging interface
- Responsive design

## Architecture

### Database Schema (Prisma)
- **User**: User accounts with roles
- **Message**: Messages created by superadmins
- **MessageRecipient**: Many-to-many relationship between messages and users
- **Notification**: Notification records for each user (tracks which messages they've received)
- **DeviceToken**: Push notification device tokens for users

### API Routes
- `/api/auth/register` - User registration
- `/api/auth/login` - User login
- `/api/messages/send` - Create and send message (superadmin only)
- `/api/users/list` - List users for recipient selection
- `/api/devices/register-token` - Register FCM device token
- `/api/notifications/unread` - Get unread notifications

### Frontend Pages
- `/login` - Login page
- `/register` - Registration page
- `/dashboard` - User dashboard with notifications
- `/admin` - Superadmin message composition

## Setup Instructions

### 1. Prerequisites
- Node.js 18+
- npm or yarn
- Firebase project with Cloud Messaging enabled

### 2. Install Dependencies
```bash
cd webpush-poc
npm install
```

### 3. Setup Firebase

#### Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Cloud Messaging
4. Generate a VAPID key pair for web push

#### Get Firebase Configuration
1. Go to Project Settings → Service Accounts
2. Generate a new private key (JSON)
3. Go to Project Settings → General
4. Copy your Firebase configuration

### 4. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="file:./dev.db"

# JWT
JWT_SECRET="your-super-secret-key-change-this"
JWT_EXPIRY="7d"

# Firebase Client Config (Public)
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
NEXT_PUBLIC_FIREBASE_VAPID_KEY="your-vapid-public-key"

# Firebase Admin SDK (Server-side)
FIREBASE_PROJECT_ID="your-project-id"
FIREBASE_PRIVATE_KEY="your-private-key-from-json"
FIREBASE_CLIENT_EMAIL="your-client-email-from-json"
```

### 5. Setup Database

```bash
# Generate Prisma client
npm run prisma:generate

# Create SQLite database and run migrations
npm run prisma:push
```

### 6. Update Service Worker Config

Edit `/public/firebase-messaging-sw.js` and replace the placeholder Firebase config with your actual values.

### 7. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage Guide

### User Registration & Login

1. Navigate to the home page
2. Click "Register" to create a new account
3. Fill in your name, email, and password
4. Once registered, you'll be logged in and redirected to dashboard

### Enable Push Notifications

1. After login, you'll be prompted to allow notifications
2. Accept the permission
3. Your device token will be automatically registered
4. Look for the "Push notifications are enabled" message

### Superadmin: Sending Messages

1. Create a superadmin account (manually set role in database or via admin panel)
2. Login with superadmin account
3. You'll be redirected to `/admin` page
4. On the admin page:
   - Enter message title and content
   - Select one or more recipients from the list
   - Click "Send Message"
5. Message will be:
   - Sent as push notification to logged-in users immediately
   - Queued in database for offline users
   - Delivered when offline users log in

### User: Receiving Notifications

**For logged-in users:**
- Push notification appears immediately
- You can click it to open the app

**For offline users:**
- When you log in, unread messages appear on your dashboard
- They're automatically marked as read

## Project Structure

```
webpush-poc/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout with AuthProvider
│   │   ├── page.tsx                # Home page
│   │   ├── globals.css             # Global styles
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── register/route.ts
│   │   │   │   └── login/route.ts
│   │   │   ├── messages/
│   │   │   │   └── send/route.ts
│   │   │   ├── users/
│   │   │   │   └── list/route.ts
│   │   │   ├── devices/
│   │   │   │   └── register-token/route.ts
│   │   │   └── notifications/
│   │   │       └── unread/route.ts
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── dashboard/page.tsx
│   │   └── admin/page.tsx
│   └── lib/
│       ├── prisma.ts               # Prisma client
│       ├── auth.ts                 # JWT utilities
│       ├── auth-context.tsx        # React auth context
│       ├── firebase.ts             # Firebase client config
│       └── firebase-admin.ts       # Firebase admin SDK
├── prisma/
│   └── schema.prisma               # Database schema
├── public/
│   ├── manifest.json               # PWA manifest
│   └── firebase-messaging-sw.js    # Service worker
├── package.json
├── tsconfig.json
└── next.config.ts
```

## Testing the Application

### Test Flow 1: Real-time Notification
1. Open app in two browser tabs/windows
2. In tab 1: Login as superadmin
3. In tab 2: Login as normal user
4. In tab 1: Go to admin page and send a message
5. In tab 2: Notification should appear immediately

### Test Flow 2: Offline Notification
1. Login as normal user
2. Accept push notifications
3. Close the browser or logout
4. Send a message from superadmin account
5. Login again in the user account
6. Message should appear in the dashboard

### Test Flow 3: Multiple Recipients
1. Login as superadmin
2. Go to admin page
3. Select multiple users
4. Send message
5. All selected users should receive notifications

## API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "User Name",
    "role": "USER"
  },
  "token": "jwt-token..."
}
```

#### POST /api/auth/login
Login to existing account

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** Same as register

### Messaging Endpoints

#### POST /api/messages/send
Send message to selected users (superadmin only)

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "title": "Message Title",
  "content": "Message content here",
  "recipientIds": ["user-id-1", "user-id-2"]
}
```

**Response:**
```json
{
  "message": "Message created and sent successfully",
  "data": {
    "messageId": "...",
    "recipientCount": 2,
    "notificationsCreated": 2
  }
}
```

#### POST /api/devices/register-token
Register device token for push notifications

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "deviceToken": "firebase-device-token..."
}
```

#### GET /api/notifications/unread
Get unread notifications for logged-in user

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "count": 2,
  "data": [
    {
      "id": "...",
      "title": "Message Title",
      "content": "Message content",
      "messageId": "...",
      "sentAt": "2024-01-01T10:00:00Z",
      "readAt": null
    }
  ]
}
```

#### GET /api/users/list
Get list of other users (for recipient selection)

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "data": [
    {
      "id": "...",
      "name": "User Name",
      "email": "user@example.com",
      "role": "USER"
    }
  ]
}
```

## Creating Superadmin Account

By default, new accounts are created as regular users. To create a superadmin:

### Option 1: Using Prisma Studio
```bash
npm run prisma:studio
```
- Navigate to User table
- Create a new user or edit existing
- Change role to "SUPERADMIN"

### Option 2: Database Query
```sql
UPDATE User SET role = 'SUPERADMIN' WHERE email = 'admin@example.com';
```

## Troubleshooting

### Push notifications not working
1. Verify Firebase credentials in `.env.local`
2. Check browser console for errors
3. Ensure service worker is registered (check Application tab in DevTools)
4. Make sure notification permission is granted
5. Verify VAPID key is correct

### Messages not being sent
1. Check backend logs for errors
2. Verify user IDs are correct
3. Ensure JWT token is valid
4. Check Firebase Admin SDK credentials

### Database errors
1. Delete `prisma/dev.db` and run `npm run prisma:push` again
2. Check DATABASE_URL in `.env.local`

### Service Worker not loading
1. Ensure `/public/firebase-messaging-sw.js` exists
2. Check browser console for 404 errors
3. Try clearing browser cache and reloading

## Security Considerations

⚠️ **Important for Production:**

1. **Environment Variables**: Never commit `.env.local` to version control
2. **JWT Secret**: Use a strong, randomly generated secret
3. **HTTPS**: Firebase requires HTTPS for web push (except localhost)
4. **Password**: Implement password strength requirements
5. **Rate Limiting**: Add rate limiting to API endpoints
6. **Input Validation**: Validate and sanitize all user inputs
7. **CORS**: Configure CORS properly for production
8. **Database Backups**: Regular backups of SQLite database

## Future Enhancements

- [ ] Add refresh token rotation
- [ ] Implement message scheduling
- [ ] Add message read receipts
- [ ] Message attachment support
- [ ] User roles hierarchy
- [ ] Message templates
- [ ] Analytics and reporting
- [ ] Two-factor authentication
- [ ] Email notifications as fallback
- [ ] Message filtering and search

## Performance Tips

1. **Database Indexing**: Already included in Prisma schema
2. **Lazy Loading**: Implement pagination for large message lists
3. **Caching**: Consider adding Redis for device token caching
4. **Compression**: Enable gzip in Next.js
5. **Image Optimization**: Use Next.js Image component

## Support

For issues or questions, refer to:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)

## License

MIT

---

Created: November 2024
Updated: November 2024
