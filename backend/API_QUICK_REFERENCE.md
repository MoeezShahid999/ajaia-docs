# API Quick Reference - Authentication

## Base URL
```
http://localhost:3001/api
```

## Endpoints

### 🔓 Public Endpoints

#### Demo Login
```http
POST /auth/demo-login
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Success Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": "uuid",
    "name": "User Name",
    "email": "user@example.com"
  }
}
```

**Error Response (401):**
```json
{
  "statusCode": 401,
  "message": "User not found",
  "error": "Unauthorized"
}
```

---

### 🔒 Protected Endpoints

#### Get Current User
```http
GET /users/me
Authorization: Bearer <access_token>
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "name": "User Name",
  "email": "user@example.com"
}
```

**Error Response (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

---

## cURL Examples

### Login
```bash
curl -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"james.smith123@example.com"}'
```

### Get Current User
```bash
curl -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer <your_token>"
```

### Full Flow (Bash)
```bash
# Login and extract token
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"james.smith123@example.com"}' | jq -r '.accessToken')

# Use token to access protected endpoint
curl -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## JavaScript/TypeScript Examples

### Login
```typescript
const response = await fetch('http://localhost:3001/api/auth/demo-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'james.smith123@example.com' })
});

const { accessToken, user } = await response.json();
```

### Get Current User
```typescript
const response = await fetch('http://localhost:3001/api/users/me', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});

const user = await response.json();
```

### Axios Examples
```typescript
import axios from 'axios';

// Login
const { data } = await axios.post('http://localhost:3001/api/auth/demo-login', {
  email: 'james.smith123@example.com'
});

const { accessToken, user } = data;

// Set default authorization header
axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

// Get current user
const { data: currentUser } = await axios.get('http://localhost:3001/api/users/me');
```

---

## Seeded Test Users

The database contains 10 seeded users. Use any of these emails for demo login:

```
james.smith123@example.com
mary.johnson456@example.com
john.williams789@example.com
patricia.brown234@example.com
robert.jones567@example.com
jennifer.garcia890@example.com
michael.miller345@example.com
linda.davis678@example.com
william.rodriguez901@example.com
elizabeth.martinez432@example.com
```

*(Numbers may vary based on seeder execution)*

---

## HTTP Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid/missing required fields |
| 401 | Unauthorized | Invalid credentials or token |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server error |

---

## Common Errors

### 401 Unauthorized
**Causes:**
- User email not found (login)
- Token missing or invalid
- Token expired (>24 hours)
- User deleted after token issued

**Solutions:**
- Verify email exists in database
- Include Authorization header
- Login again to get new token

### 400 Bad Request
**Causes:**
- Invalid email format
- Missing required fields
- Extra unexpected fields

**Solutions:**
- Check email format (must be valid email)
- Include all required fields
- Remove unknown fields

---

## Token Information

**Format:** JWT (JSON Web Token)  
**Type:** Bearer  
**Expiration:** 24 hours (1d)  
**Payload:**
```json
{
  "sub": "user-id-uuid",
  "email": "user@example.com",
  "iat": 1234567890,
  "exp": 1234654290
}
```

---

## Security Notes

⚠️ **Demo Login Warning:**
- No password required
- For development/testing only
- NOT suitable for production

🔒 **Token Best Practices:**
- Store securely (httpOnly cookies or secure storage)
- Never expose in URLs
- Always use HTTPS in production
- Include in Authorization header

---

## Quick Start

1. **Start the backend:**
```bash
cd backend
npm run start:dev
```

2. **Login:**
```bash
curl -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"james.smith123@example.com"}'
```

3. **Copy the `accessToken` from response**

4. **Access protected resources:**
```bash
curl -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer <paste_token_here>"
```

---

**Happy Testing!** 🚀
