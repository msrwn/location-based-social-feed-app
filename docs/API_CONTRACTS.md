📡 API Contract Examples

Product: Location-Based Social Feed
API Style: REST
Format: JSON
Auth: JWT Bearer Token

---

## 🔐 Authentication Endpoints

### 1. Sign Up
**Endpoint**
```
POST /auth/signup
```

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "username": "johndoe"
}
```

**Success Response (201)**
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "username": "johndoe",
    "createdAt": "2026-02-05T10:00:00Z"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
    "expiresIn": 900
  }
}
```

**Error Response (400)**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email already registered."
  }
}
```

---

### 2. Login
**Endpoint**
```
POST /auth/login
```

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200)**
```json
{
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "username": "johndoe",
    "createdAt": "2026-02-05T10:00:00Z"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
    "expiresIn": 900
  }
}
```

**Error Response (401)**
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password."
  }
}
```

---

### 3. Refresh Token
**Endpoint**
```
POST /auth/refresh
```

**Request Body**
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g..."
}
```

**Success Response (200)**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
```

**Error Response (401)**
```json
{
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "Refresh token has expired. Please login again."
  }
}
```

---

### 4. Logout
**Endpoint**
```
POST /auth/logout
```

**Headers**
```
Authorization: Bearer <accessToken>
```

**Success Response (200)**
```json
{
  "message": "Successfully logged out."
}
```

---

### 5. Get Current User
**Endpoint**
```
GET /auth/me
```

**Headers**
```
Authorization: Bearer <accessToken>
```

**Success Response (200)**
```json
{
  "id": "user_123",
  "email": "user@example.com",
  "username": "johndoe",
  "createdAt": "2026-02-05T10:00:00Z"
}
```

---

## 📍 Post Endpoints (Authenticated)

### 6. Get Nearby Posts
**Endpoint**
```
GET /posts/nearby
```

**Headers**
```
Authorization: Bearer <accessToken>
```

**Query Parameters**
| Name | Type | Required | Description |
|------|------|----------|-------------|
| lat | number | ✅ | User latitude |
| lng | number | ✅ | User longitude |
| radius | number | ❌ | Search radius in meters (default: 5000) |
| page | number | ❌ | Page index |
| limit | number | ❌ | Items per page |

**Request Example**
```
GET /posts/nearby?lat=40.7128&lng=-74.0060&page=1&limit=20
```

**Success Response (200)**
```json
{
  "data": [
    {
      "id": "post_123",
      "content": "Great coffee spot nearby ☕",
      "author": {
        "id": "user_456",
        "username": "coffeelover"
      },
      "latitude": 40.7131,
      "longitude": -74.0058,
      "distanceMeters": 120,
      "createdAt": "2026-02-01T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "hasNextPage": true
  }
}
```

Error Responses
{
  "error": {
    "code": "INVALID_LOCATION",
    "message": "Latitude and longitude are required."
  }
}

---

### 7. Create Post
**Endpoint**
```
POST /posts
```

**Headers**
```
Authorization: Bearer <accessToken>
```

**Request Body**
```json
{
  "content": "Amazing sunset here!",
  "latitude": 40.7129,
  "longitude": -74.0062
}
```

**Success Response (201)**
```json
{
  "id": "post_456",
  "content": "Amazing sunset here!",
  "author": {
    "id": "user_123",
    "username": "johndoe"
  },
  "latitude": 40.7129,
  "longitude": -74.0062,
  "createdAt": "2026-02-01T11:00:00Z"
}
```

Error Response (400)
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Post content cannot be empty."
  }
}

---

### 8. Get Post Detail
**Endpoint**
```
GET /posts/{postId}
```

**Headers**
```
Authorization: Bearer <accessToken>
```

**Success Response (200)**
```json
{
  "id": "post_123",
  "content": "Great coffee spot nearby ☕",
  "author": {
    "id": "user_456",
    "username": "coffeelover"
  },
  "latitude": 40.7131,
  "longitude": -74.0058,
  "distanceMeters": 120,
  "createdAt": "2026-02-01T10:30:00Z"
}
```

---

## ❌ Error Model (Standardized)

All errors follow a consistent structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message."
  }
}
```

### Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `INVALID_CREDENTIALS` | 401 | Wrong email/password |
| `TOKEN_EXPIRED` | 401 | Access/refresh token expired |
| `UNAUTHORIZED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `NETWORK_ERROR` | - | Client-side network failure |
| `SERVER_ERROR` | 500 | Internal server error |

---

## 🧠 API Design Notes

All endpoints except auth require Bearer token

Responses are normalized and predictable

Pagination is explicit

Distance is precomputed server-side

Errors are user-readable but code-driven

Tokens: Access (15 min), Refresh (7 days)

🔁 Sequence Diagrams

These diagrams show real execution flow, not theoretical behavior.

1️⃣ App Launch & Location Permission
User
  ↓
App Launch
  ↓
Permission Service
  ↓
OS Permission Dialog
  ↓
Permission Result
  ↓
App State Updated


Notes

Permission logic isolated

UI reacts to state, not OS callbacks directly

2️⃣ Load Nearby Feed
User
  ↓
Feed Screen
  ↓
Feed Store (Zustand)
  ↓
API Service
  ↓
Backend
  ↓
API Response
  ↓
Feed Store Updates State
  ↓
UI Re-renders Subscribed Components


Key Points

No UI logic inside store

State change triggers render

List rendering is memoized

3️⃣ Create Post (Optimistic UI)
User
  ↓
Create Post Screen
  ↓
Post Store
  ↓
Optimistic Post Added
  ↓
UI Updates Immediately
  ↓
API Service
  ↓
Backend
  ↓
Success → Confirm Post
       OR
  ↓
Failure → Rollback UI


Why this matters

Fast perceived performance

Clean rollback strategy

No blocking UI

4️⃣ Open Post from Map Marker
User
  ↓
Tap Map Marker
  ↓
Navigation
  ↓
Post Detail Screen
  ↓
Post Store
  ↓
API Service (if needed)
  ↓
Detail Data Rendered


Design Decision

Navigation is event-driven

Map does not own business state

5️⃣ Error Handling Flow
API Failure
  ↓
Error Mapper
  ↓
Store Error State
  ↓
UI Displays Error
  ↓
User Retry Action
  ↓
Retry API Call