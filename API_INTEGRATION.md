# API Integration Guide

This document describes how to integrate with the Web Push Notification API.

## Overview

The API provides endpoints for:
- User authentication (register/login)
- Message management (create and send)
- Device token registration
- Notification retrieval

All endpoints (except auth) require JWT authentication.

## Authentication

### Getting a Token

Send credentials to login endpoint:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "message": "Login successful",
  "user": {
    "id": "user-id-123",
    "email": "user@example.com",
    "name": "User Name",
    "role": "USER"
  },
  "token": "eyJhbGc..."
}
```

### Using the Token

Include in Authorization header:

```bash
curl -X GET http://localhost:3000/api/users/list \
  -H "Authorization: Bearer eyJhbGc..."
```

## Endpoints

### Authentication

#### POST /api/auth/register

Register a new user.

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "securepass123",
  "name": "New User"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "email": "newuser@example.com",
    "name": "New User",
    "role": "USER"
  },
  "token": "jwt-token..."
}
```

**Errors:**
- 400: Missing required fields
- 409: User already exists

---

#### POST /api/auth/login

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "User Name",
    "role": "USER"
  },
  "token": "jwt-token..."
}
```

**Errors:**
- 400: Missing email or password
- 401: Invalid credentials

---

### Messages

#### POST /api/messages/send

Create and send message to selected users. **Superadmin only.**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "title": "Urgent Update",
  "content": "Please check the latest announcement.",
  "recipientIds": ["user-id-1", "user-id-2", "user-id-3"]
}
```

**Response (201):**
```json
{
  "message": "Message created and sent successfully",
  "data": {
    "messageId": "msg-id-123",
    "recipientCount": 3,
    "notificationsCreated": 3
  }
}
```

**Errors:**
- 400: Missing required fields or no recipients
- 401: Unauthorized (not logged in)
- 403: Forbidden (not superadmin)

---

### Users

#### GET /api/users/list

Get list of users for recipient selection. Excludes the requesting user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "data": [
    {
      "id": "user-id-1",
      "name": "User One",
      "email": "user1@example.com",
      "role": "USER"
    },
    {
      "id": "user-id-2",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "SUPERADMIN"
    }
  ]
}
```

**Errors:**
- 401: Unauthorized

---

### Device Tokens

#### POST /api/devices/register-token

Register a device token for push notifications. Call this after user logs in.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "deviceToken": "firebase-device-token-string"
}
```

**Response (200):**
```json
{
  "message": "Device token registered",
  "data": {
    "id": "token-id-123",
    "userId": "user-id-123",
    "token": "firebase-device-token-string",
    "isActive": true,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

**Errors:**
- 400: Missing device token
- 401: Unauthorized

---

### Notifications

#### GET /api/notifications/unread

Get unread notifications for the logged-in user. Automatically marks them as read.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "count": 2,
  "data": [
    {
      "id": "notification-id-1",
      "title": "Important Update",
      "content": "Message content here",
      "messageId": "msg-id-123",
      "sentAt": "2024-01-01T10:00:00Z",
      "readAt": null
    },
    {
      "id": "notification-id-2",
      "title": "Another Message",
      "content": "More content",
      "messageId": "msg-id-124",
      "sentAt": "2024-01-01T10:05:00Z",
      "readAt": null
    }
  ]
}
```

**Errors:**
- 401: Unauthorized

---

## Code Examples

### JavaScript/TypeScript

```typescript
// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const { token, user } = await loginResponse.json();
localStorage.setItem('token', token);

// Get users
const usersResponse = await fetch('/api/users/list', {
  headers: { Authorization: `Bearer ${token}` }
});

const { data: users } = await usersResponse.json();

// Send message (superadmin)
const sendResponse = await fetch('/api/messages/send', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify({
    title: 'New Message',
    content: 'This is the message content',
    recipientIds: users.map(u => u.id)
  })
});

const result = await sendResponse.json();
console.log(`Message sent to ${result.data.recipientCount} recipients`);

// Register device token
const deviceToken = 'your-firebase-device-token';
await fetch('/api/devices/register-token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify({ deviceToken })
});

// Get notifications
const notifResponse = await fetch('/api/notifications/unread', {
  headers: { Authorization: `Bearer ${token}` }
});

const { data: notifications } = await notifResponse.json();
notifications.forEach(notif => {
  console.log(`${notif.title}: ${notif.content}`);
});
```

### cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "pass123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "pass123"
  }' | jq '.token' > token.txt

# Get users
TOKEN=$(cat token.txt | tr -d '"')
curl -X GET http://localhost:3000/api/users/list \
  -H "Authorization: Bearer $TOKEN"

# Send message (as superadmin)
curl -X POST http://localhost:3000/api/messages/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Test Message",
    "content": "This is a test",
    "recipientIds": ["user-id-1"]
  }'

# Get unread notifications
curl -X GET http://localhost:3000/api/notifications/unread \
  -H "Authorization: Bearer $TOKEN"
```

### Python

```python
import requests
import json

BASE_URL = 'http://localhost:3000'

# Login
login_response = requests.post(
    f'{BASE_URL}/api/auth/login',
    json={
        'email': 'user@example.com',
        'password': 'password123'
    }
)

data = login_response.json()
token = data['token']
headers = {'Authorization': f'Bearer {token}'}

# Get users
users_response = requests.get(
    f'{BASE_URL}/api/users/list',
    headers=headers
)
users = users_response.json()['data']

# Send message
message_response = requests.post(
    f'{BASE_URL}/api/messages/send',
    headers=headers,
    json={
        'title': 'Test Message',
        'content': 'Hello from Python!',
        'recipientIds': [u['id'] for u in users]
    }
)

print(message_response.json())

# Get notifications
notif_response = requests.get(
    f'{BASE_URL}/api/notifications/unread',
    headers=headers
)

notifications = notif_response.json()['data']
for notif in notifications:
    print(f"{notif['title']}: {notif['content']}")
```

## Error Handling

All error responses follow this format:

```json
{
  "error": "Error message describing what went wrong"
}
```

Common HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad Request (missing/invalid fields)
- 401: Unauthorized (missing/invalid token)
- 403: Forbidden (insufficient permissions)
- 409: Conflict (e.g., user already exists)
- 500: Internal Server Error

## Rate Limiting

Currently no rate limiting is implemented. In production, consider adding:
- Login attempt rate limiting (e.g., 5 attempts per minute)
- Message sending rate limiting (e.g., 10 messages per minute)
- Device token registration rate limiting

## Security Notes

1. Always use HTTPS in production
2. Never expose JWT tokens in URLs
3. Validate all input on both client and server
4. Keep token expiration time reasonable
5. Implement token refresh mechanism for long sessions
6. Consider implementing API keys for programmatic access

## Webhook Support

Future enhancement: Add webhook support for external integrations:
- Message delivery confirmations
- User registration callbacks
- Notification delivery status

## Versioning

Current API version: v1 (implied in URLs)

Future versions will use explicit versioning: `/api/v2/...`

---

Last Updated: November 2024
