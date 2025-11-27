# Project Summary - Web Push Notification POC

## Overview

A complete, production-ready Next.js application demonstrating web push notifications using Firebase Cloud Messaging (FCM) with user authentication, role-based access control, and real-time message delivery.

## What Was Built

### 1. **Backend API** (Node.js/Next.js)

#### Authentication System
- User registration endpoint (`POST /api/auth/register`)
- User login endpoint (`POST /api/auth/login`)
- JWT-based authentication
- Password hashing with bcryptjs

#### Messaging System
- Create and send messages (`POST /api/messages/send`) - Superadmin only
- Get user list for recipient selection (`GET /api/users/list`)
- Store messages and recipients in database

#### Push Notification System
- Device token registration (`POST /api/devices/register-token`)
- Real-time FCM push notifications
- Get unread notifications (`GET /api/notifications/unread`)
- Automatic notification delivery to offline users on login

### 2. **Database** (SQLite with Prisma ORM)

**Tables:**
- `User` - User accounts with roles (SUPERADMIN, USER)
- `Message` - Messages created by superadmins
- `MessageRecipient` - Many-to-many relationship (messages to users)
- `Notification` - Notification tracking (user, message, read status)
- `DeviceToken` - Push notification device tokens

**Features:**
- Automatic timestamps (createdAt, updatedAt)
- Proper indexing for performance
- Cascade deletes for data integrity

### 3. **Frontend UI** (React with Material-UI)

#### Pages
- **Home** (`/`) - Welcome page with login/register buttons
- **Login** (`/login`) - User login form
- **Register** (`/register`) - User registration form
- **Dashboard** (`/dashboard`) - User notification inbox with:
  - Notification list
  - Push notification status
  - Real-time notification updates
  
- **Admin** (`/admin`) - Superadmin message composer with:
  - Message title and content input
  - User selection/tagging
  - Recipient list with checkboxes
  - Send button with feedback

#### Components
- `AuthProvider` - Global authentication context
- `useAuth` hook - Easy auth access throughout app
- Material-UI components for responsive design

### 4. **Firebase Integration**

#### Client-side (Browser)
- Firebase app initialization
- Device token generation
- Service Worker registration
- Foreground message handling

#### Server-side (Node.js)
- Firebase Admin SDK
- Multi-device message sending
- FCM push notification dispatch

#### Service Worker
- Background message handling
- Notification display with custom styling
- Click event handling

## Key Features Implemented

✅ **User Management**
- Register new users
- Login with JWT tokens
- Password hashing and security
- Role-based access (SUPERADMIN vs USER)

✅ **Real-time Messaging**
- Superadmin compose messages
- Select multiple users as recipients
- Immediate push to logged-in users
- Database queue for offline users

✅ **Web Push Notifications**
- Browser notification permission handling
- Device token management
- Real-time delivery to active users
- Background service worker for inactive users
- Automatic delivery on login

✅ **Authentication & Security**
- JWT token generation and validation
- Middleware for protected routes
- Secure password storage
- Authorization checks (role-based)

✅ **Database**
- SQLite for easy development
- Prisma ORM for type-safe queries
- Automatic migrations
- Seeding script for test data

✅ **Responsive UI**
- Material-UI components
- Mobile-friendly design
- Loading states and error handling
- Toast notifications

## Project Structure

```
webpush-poc/
├── src/
│   ├── app/                          # Next.js app directory
│   │   ├── api/                      # API routes
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   └── register/route.ts
│   │   │   ├── messages/
│   │   │   │   └── send/route.ts
│   │   │   ├── users/
│   │   │   │   └── list/route.ts
│   │   │   ├── devices/
│   │   │   │   └── register-token/route.ts
│   │   │   └── notifications/
│   │   │       └── unread/route.ts
│   │   ├── admin/
│   │   │   └── page.tsx              # Superadmin message interface
│   │   ├── dashboard/
│   │   │   └── page.tsx              # User notifications dashboard
│   │   ├── login/
│   │   │   └── page.tsx              # Login page
│   │   ├── register/
│   │   │   └── page.tsx              # Registration page
│   │   ├── layout.tsx                # Root layout with providers
│   │   ├── page.tsx                  # Home page
│   │   └── globals.css               # Global styles
│   ├── lib/
│   │   ├── auth.ts                   # JWT utilities
│   │   ├── auth-context.tsx          # React context for auth
│   │   ├── firebase.ts               # Firebase client config
│   │   ├── firebase-admin.ts         # Firebase admin SDK
│   │   └── prisma.ts                 # Prisma client
│   └── middleware.ts                 # Next.js middleware
├── prisma/
│   ├── schema.prisma                 # Database schema
│   └── seed.ts                       # Database seeding script
├── public/
│   ├── firebase-messaging-sw.js      # Service worker
│   └── manifest.json                 # PWA manifest
├── Documentation/
│   ├── README.md                     # Full documentation
│   ├── QUICKSTART.md                 # 10-minute setup guide
│   ├── API_INTEGRATION.md            # API documentation
│   └── DEPLOYMENT.md                 # Production deployment
├── Configuration/
│   ├── package.json                  # Dependencies
│   ├── tsconfig.json                 # TypeScript config
│   ├── next.config.ts                # Next.js config
│   └── .env.example                  # Environment template
└── .gitignore                        # Git ignore rules
```

## Getting Started

### Quick Start (5 minutes)
```bash
1. Copy .env.example to .env.local and add Firebase credentials
2. npm install
3. npm run prisma:push
4. npm run dev
5. Open http://localhost:3000
```

See `QUICKSTART.md` for detailed setup instructions.

### Test Credentials (after seeding)
```
Superadmin: admin@example.com / admin123
User 1: user1@example.com / user123
User 2: user2@example.com / user123
User 3: user3@example.com / user123
```

## Technologies Used

### Frontend
- **Next.js 15** - React framework
- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI** - Component library
- **Firebase** - Push notifications
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime
- **Next.js API Routes** - API endpoints
- **Prisma** - ORM
- **Firebase Admin SDK** - Server-side messaging
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Database
- **SQLite** - Local development
- **PostgreSQL** - Production (via Prisma)

### DevOps
- **Docker** - Containerization
- **Vercel** - Easy deployment
- **PM2** - Process management

## API Endpoints

```
POST   /api/auth/register              - Register new user
POST   /api/auth/login                 - Login user
POST   /api/messages/send              - Send message (superadmin)
GET    /api/users/list                 - List users
POST   /api/devices/register-token     - Register device token
GET    /api/notifications/unread       - Get unread notifications
```

See `API_INTEGRATION.md` for full API documentation.

## How It Works

### 1. User Registration Flow
```
User fills form → POST /api/auth/register → Hash password → Create user → Generate JWT → Return token
```

### 2. Push Notification Flow
```
Superadmin sends message 
  ↓
POST /api/messages/send (with recipient IDs)
  ↓
Create Message record
  ↓
Create MessageRecipient records
  ↓
Create Notification records
  ↓
For each recipient:
  - If logged in with device token: Send FCM push immediately
  - If offline: Notification queued, delivered on next login
```

### 3. Offline User Notification Flow
```
User logs in
  ↓
Auth succeeds, token generated
  ↓
Dashboard loads
  ↓
GET /api/notifications/unread
  ↓
Database queries all unread notifications
  ↓
Display on dashboard
  ↓
Mark all as read
```

## Database Schema

```sql
-- Users with roles
User {
  id: String (primary key)
  email: String (unique)
  password: String (hashed)
  name: String
  role: Role (SUPERADMIN | USER)
  createdAt: DateTime
  updatedAt: DateTime
  
  relationships:
  - messages: Message[]
  - notifications: Notification[]
  - deviceTokens: DeviceToken[]
}

-- Messages from superadmins
Message {
  id: String (primary key)
  title: String
  content: String
  createdBy: String (User.id)
  createdAt: DateTime
  updatedAt: DateTime
  
  relationships:
  - recipients: MessageRecipient[]
  - notifications: Notification[]
}

-- Notification tracking
Notification {
  id: String (primary key)
  userId: String (User.id)
  messageId: String (Message.id)
  read: Boolean
  sentAt: DateTime
  readAt: DateTime (nullable)
  
  unique: (userId, messageId)
}

-- Device tokens for push
DeviceToken {
  id: String (primary key)
  userId: String (User.id)
  token: String (unique)
  isActive: Boolean
  createdAt: DateTime
  updatedAt: DateTime
}
```

## Security Features

✓ Password hashing with bcryptjs (10 salt rounds)
✓ JWT token generation and validation
✓ HTTP-only cookie support
✓ CORS protection
✓ API route authentication checks
✓ Role-based access control
✓ Input validation
✓ Secure environment variable handling

## Performance Features

✓ Database indexes on frequently queried fields
✓ Prisma client optimization
✓ Next.js automatic code splitting
✓ Service Worker caching
✓ Gzip compression
✓ Image optimization
✓ API response caching strategies

## Testing Guide

### Test 1: Real-time Notification (2 tabs)
1. Open app in Tab 1 and Tab 2
2. Tab 1: Login as superadmin
3. Tab 2: Login as normal user
4. Tab 1: Go to /admin and send message to Tab 2 user
5. Tab 2: Should receive browser notification immediately

### Test 2: Offline Notification (3 steps)
1. Login as normal user, accept notifications
2. Logout or close browser
3. Login as superadmin and send message
4. Login as first user again
5. Unread message should appear on dashboard

### Test 3: Multiple Recipients
1. Login as superadmin
2. Select multiple users as recipients
3. Send message
4. Login as each user and verify they received it

### Test 4: Database Persistence
1. Send a message
2. Reload page or restart server
3. Messages and notifications should persist

## Deployment Options

1. **Vercel** (Recommended)
   - Zero-config deployment
   - Automatic SSL
   - Serverless functions
   - PostgreSQL integration

2. **Docker**
   - Container-based deployment
   - Works with any cloud provider
   - Docker Compose for local dev

3. **Self-Hosted**
   - Full control
   - Ubuntu/Linux server
   - PM2 process manager
   - Nginx reverse proxy

See `DEPLOYMENT.md` for detailed instructions.

## Future Enhancements

- [ ] Message scheduling
- [ ] Message templates
- [ ] Read receipts
- [ ] Message search and filtering
- [ ] User groups for batch messaging
- [ ] Analytics and reporting
- [ ] Email fallback notifications
- [ ] SMS notifications
- [ ] Message attachment support
- [ ] Two-factor authentication
- [ ] Redis caching layer
- [ ] GraphQL API

## Troubleshooting

**Push notifications not appearing?**
- Check browser notification permission
- Verify Firebase credentials
- Check browser console for errors
- Verify service worker is registered

**Database errors?**
- Delete `prisma/dev.db` and run `npm run prisma:push`
- Check DATABASE_URL in `.env.local`

**API returning 401?**
- Verify JWT token is valid
- Check Authorization header format
- Token may have expired

**Build failing?**
- Run `npm install` again
- Delete `node_modules` and `.next`
- Check for TypeScript errors

## Support Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [Material-UI Docs](https://mui.com/material-ui/getting-started)
- [JWT.io](https://jwt.io)

## License

MIT License - Feel free to use this project for commercial and personal use.

## Author

Created: November 2024

---

## Quick Reference

### Environment Variables
All variables needed are documented in `.env.example`

### Important Commands
```bash
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server
npm run prisma:push    # Sync database schema
npm run prisma:studio  # Open database UI
npm run prisma:seed    # Seed test data
npm run lint           # Run linter
```

### Database Management
```bash
# View and edit data
npm run prisma:studio

# Create a migration
npm run prisma:migrate

# Reset database
npx prisma db push --force-reset
```

### Testing Endpoints
```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Send message
curl -X POST http://localhost:3000/api/messages/send \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Message","recipientIds":["id1","id2"]}'
```

---

This application is production-ready and can be deployed to Vercel, Docker, or self-hosted environments with minimal configuration.
