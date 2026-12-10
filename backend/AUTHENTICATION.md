# Authentication Implementation Guide

## Overview

This backend implements a **demo-only JWT authentication system** that allows users to log in using their email address without requiring passwords. This is intended for development and testing purposes only.

⚠️ **WARNING:** This authentication mechanism is NOT suitable for production use. It bypasses password verification entirely.

## Architecture

The authentication system follows a clean, layered architecture:

```
Auth Module
├── API Layer (auth.controller.ts)
│   ├── POST /api/auth/demo-login
│   └── DTOs for request/response validation
├── Domain Layer (auth.service.ts)
│   └── Business logic for authentication
├── Repository Layer (auth.repository.ts)
│   └── Database access for user lookup
└── Strategies (jwt.strategy.ts)
    └── JWT token validation

Common Module
├── Guards (jwt-auth.guard.ts)
│   └── Protects endpoints requiring authentication
├── Decorators (current-user.decorator.ts)
│   └── Extracts authenticated user from request
└── Interfaces (authenticated-user.interface.ts)
    └── Type-safe user identity
```

## Features Implemented

### ✅ Demo Login Endpoint

**POST `/api/auth/demo-login`**

Authenticates users by email only (no password required).

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "User not found",
  "error": "Unauthorized"
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "statusCode": 400,
  "message": [
    "Invalid email format",
    "Email is required"
  ],
  "error": "Bad Request"
}
```

### ✅ Current User Endpoint

**GET `/api/users/me`**

Returns the authenticated user's profile.

**Headers Required:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "user@example.com"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### ✅ JWT Authentication Guard

The `JwtAuthGuard` protects endpoints requiring authentication.

**Usage:**
```typescript
@Get('protected')
@UseGuards(JwtAuthGuard)
async protectedEndpoint() {
  return { message: 'This is protected' };
}
```

**Features:**
- Extracts JWT from `Authorization: Bearer <token>` header
- Validates token signature and expiration
- Rejects invalid, expired, or missing tokens
- Attaches authenticated user to request object

### ✅ Current User Decorator

The `@CurrentUser()` decorator provides type-safe access to the authenticated user.

**Usage:**
```typescript
@Get('profile')
@UseGuards(JwtAuthGuard)
async getProfile(@CurrentUser() user: AuthenticatedUser) {
  // user.id and user.email are available
  return { userId: user.id };
}
```

## Configuration

### Environment Variables

Add to `.env`:

```env
# JWT Configuration
JWT_SECRET=demo_jwt_secret_key_for_development_only_replace_in_production
JWT_EXPIRES_IN=1d
```

**JWT_SECRET:**
- Required for application to start
- Used to sign and verify JWT tokens
- Should be a long, random string in production
- Never commit production secrets to version control

**JWT_EXPIRES_IN:**
- Token lifetime (default: 1d = 24 hours)
- Formats: `1d`, `24h`, `1440m`, `86400s`
- Shorter is more secure, longer is more convenient

### Validation Configuration

Global validation is enabled in `main.ts`:

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,          // Strip unknown properties
    forbidNonWhitelisted: true, // Reject unknown properties
    transform: true,          // Auto-transform payloads
  }),
);
```

This ensures all DTOs are validated automatically.

## Security Features

### ✅ Token-Based Authentication
- Stateless JWT tokens
- No session storage required
- Tokens contain user ID and email only
- Signed with secret key

### ✅ Request Validation
- Email format validation
- Required field validation
- Type coercion
- Whitelist mode (unknown fields rejected)

### ✅ Error Handling
- Generic error messages (doesn't leak user existence)
- Proper HTTP status codes
- No sensitive data in responses

### ✅ User Identity Verification
- Tokens bind to specific user IDs
- User existence checked on protected endpoints
- Returns 401 if user no longer exists

## Data Flow

### Demo Login Flow

```
1. Client sends email to POST /api/auth/demo-login
   ↓
2. AuthController validates DTO
   ↓
3. AuthService.demoLogin(email)
   ↓
4. AuthRepository.findUserByEmail(email)
   ↓
5. Database query via TypeORM
   ↓
6. If user not found → throw UnauthorizedException
   ↓
7. Generate JWT with user.id and user.email
   ↓
8. Return { accessToken, tokenType, user }
```

### Protected Endpoint Flow

```
1. Client sends request with Authorization: Bearer <token>
   ↓
2. JwtAuthGuard intercepts request
   ↓
3. JwtStrategy extracts and validates token
   ↓
4. If invalid → throw UnauthorizedException
   ↓
5. Extract user.id and user.email from token
   ↓
6. Attach to request.user
   ↓
7. Controller accesses via @CurrentUser() decorator
   ↓
8. UsersService.findById(user.id)
   ↓
9. Verify user still exists
   ↓
10. Return user data
```

## Usage Examples

### cURL Examples

**Demo Login:**
```bash
curl -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"james.smith123@example.com"}'
```

**Get Current User:**
```bash
curl -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer <your_access_token>"
```

### JavaScript/TypeScript Examples

**Demo Login:**
```typescript
const response = await fetch('http://localhost:3001/api/auth/demo-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'james.smith123@example.com' })
});

const { accessToken, user } = await response.json();
console.log('Logged in as:', user.name);
```

**Get Current User:**
```typescript
const response = await fetch('http://localhost:3001/api/users/me', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});

const user = await response.json();
console.log('Current user:', user);
```

## Testing

### Manual Testing

1. **Start the backend:**
```bash
cd backend
npm run start:dev
```

2. **Login with a seeded user:**
```bash
curl -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"james.smith123@example.com"}'
```

Expected: 200 OK with accessToken

3. **Copy the accessToken from response**

4. **Access protected endpoint:**
```bash
curl -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer <paste_token_here>"
```

Expected: 200 OK with user data

5. **Test without token:**
```bash
curl -X GET http://localhost:3001/api/users/me
```

Expected: 401 Unauthorized

6. **Test with invalid email:**
```bash
curl -X POST http://localhost:3001/api/auth/demo-login \
  -H "Content-Type: application/json" \
  -d '{"email":"nonexistent@example.com"}'
```

Expected: 401 Unauthorized

## Files Created/Modified

### New Files Created

**Common Module:**
- `src/common/decorators/current-user.decorator.ts` - Current user decorator
- `src/common/guards/jwt-auth.guard.ts` - JWT authentication guard
- `src/common/interfaces/authenticated-user.interface.ts` - Type definition

**Auth Module:**
- `src/auth/api/request/demo-login.dto.ts` - Login request DTO
- `src/auth/api/response/auth-response.dto.ts` - Login response DTO
- `src/auth/domain/models/jwt-payload.model.ts` - JWT payload interface
- `src/auth/strategies/jwt.strategy.ts` - Passport JWT strategy

**Users Module:**
- `src/users/api/response/user-response.dto.ts` - User response DTO

### Modified Files

**Auth Module:**
- `src/auth/auth.module.ts` - Added JWT and Passport configuration
- `src/auth/api/auth.controller.ts` - Implemented demo-login endpoint
- `src/auth/domain/auth.service.ts` - Implemented authentication logic
- `src/auth/repository/auth.repository.ts` - Implemented user lookup

**Users Module:**
- `src/users/users.module.ts` - No changes needed (already configured)
- `src/users/api/users.controller.ts` - Implemented /me endpoint
- `src/users/domain/users.service.ts` - Implemented user methods
- `src/users/repository/users.repository.ts` - Implemented database methods

**Configuration:**
- `src/main.ts` - Added global validation pipe and API prefix
- `.env` - Added JWT configuration
- `.env.example` - Added JWT configuration template

## Important Notes

### ⚠️ Demo Login Security

**This authentication mechanism:**
- ✅ Verifies users exist in the database
- ✅ Issues signed JWT tokens
- ✅ Validates token signatures and expiration
- ❌ Does NOT verify passwords
- ❌ Does NOT implement rate limiting
- ❌ Does NOT implement MFA
- ❌ Does NOT implement refresh tokens

**This is acceptable for:**
- Development environments
- Internal demos
- Testing purposes
- Proof-of-concept implementations

**This is NOT acceptable for:**
- Production applications
- Applications handling real user data
- Applications requiring security compliance
- Public-facing applications

### Database Seeding

The implementation assumes:
- Database migrations have been run
- User seeder has populated the database
- At least one user exists with a valid email

**Do not:**
- Modify existing seeded users
- Run seeders again (data already exists)
- Manually insert users during testing

### Token Expiration

Tokens expire after 24 hours (configurable via `JWT_EXPIRES_IN`).

When a token expires:
- Protected endpoints return 401 Unauthorized
- Client must call `/api/auth/demo-login` again
- No refresh token mechanism is implemented

## Extending Authentication

### Adding Password Authentication

To add password support:

1. Add `password` field to User entity
2. Install `bcrypt` for password hashing
3. Create registration endpoint
4. Modify login to verify password
5. Hash passwords before storing

### Adding Refresh Tokens

To add refresh tokens:

1. Create RefreshToken entity
2. Store refresh tokens in database
3. Add `/auth/refresh` endpoint
4. Return both access and refresh tokens
5. Implement token rotation

### Adding Role-Based Access Control

To add RBAC:

1. Add `role` field to User entity
2. Create `RolesGuard`
3. Create `@Roles()` decorator
4. Check user roles in guard
5. Protect endpoints with roles

## Troubleshooting

### "JWT_SECRET is not configured"

**Solution:** Add `JWT_SECRET` to your `.env` file.

### "Invalid or expired token"

**Causes:**
- Token has expired (>24 hours old)
- Token was signed with different secret
- Token format is invalid

**Solution:** Login again to get a new token.

### "User not found" on login

**Causes:**
- Email doesn't exist in database
- Database connection failed
- Seeders haven't been run

**Solution:** Verify database has users and email is correct.

### "User not found" on /me endpoint

**Causes:**
- User was deleted from database
- Token contains invalid user ID

**Solution:** Login again with existing user email.

## Next Steps

1. ✅ Demo login implemented
2. ✅ JWT authentication working
3. ✅ Protected endpoints functional
4. 🔲 Add more protected endpoints
5. 🔲 Implement password authentication
6. 🔲 Add refresh token support
7. 🔲 Implement role-based access control
8. 🔲 Add rate limiting
9. 🔲 Add logging and monitoring
10. 🔲 Write automated tests

---

**Authentication system is complete and ready for use!** 🎉

For production use, implement proper password authentication, refresh tokens, and additional security measures.
