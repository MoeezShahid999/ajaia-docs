# Quick Start Guide - DocSpace Frontend

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- Backend running on `http://localhost:3001`
- Database migrations run
- Users seeded in database

### Installation

```bash
cd frontend
npm install
```

### Environment Setup

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Run Development Server

```bash
npm run dev
```

Visit: `http://localhost:3000`

---

## 📱 Pages

### Landing Page - `/`
- Public home page
- Hero section with features
- "Get Started" and "Sign in" buttons
- Redirects to `/dashboard` if authenticated

### Login Page - `/login`
- Email-only authentication (demo)
- Form validation
- Error handling
- Redirects to `/dashboard` on success

### Dashboard - `/dashboard`
- Protected route
- Shows user info
- Sign out functionality
- Placeholder for documents

---

## 🧪 Testing

### Test Login

**Valid User:**
```
Email: james.smith123@example.com
Result: Success → Dashboard
```

**Invalid User:**
```
Email: test@nonexistent.com
Result: Error "No account found with this email"
```

### Test Navigation

```
Not Logged In:
  / → Landing Page
  /login → Login Page
  /dashboard → Redirect to /login

Logged In:
  / → Redirect to /dashboard
  /login → Redirect to /dashboard
  /dashboard → Dashboard
```

---

## 🔑 Authentication

### How It Works

1. User enters email on `/login`
2. API call to `POST /api/auth/demo-login`
3. Receives JWT token and user data
4. Stores in localStorage
5. Updates auth context
6. Redirects to `/dashboard`

### Sign Out

1. Click "Sign out" in dashboard
2. Clears localStorage
3. Clears auth context
4. Redirects to `/`

---

## 🎨 Components

### Landing Page
- `components/landing-page.tsx`
- Self-contained
- Uses `useAuth` hook

### Login Page
- `components/login-page.tsx`
- Form handling
- Error states
- Loading states

### Dashboard
- `components/dashboard-page.tsx`
- Protected route
- User display
- Placeholder content

---

## 🛠️ API Integration

### Auth Context
```typescript
import { useAuth } from '@/contexts/auth-context';

const { user, token, isLoading, login, logout } = useAuth();
```

### API Client
```typescript
import { apiClient } from '@/lib/api/client';

// GET request
const data = await apiClient.get('/endpoint', token);

// POST request
const response = await apiClient.post('/endpoint', { data }, token);
```

### Auth API
```typescript
import { authApi } from '@/lib/api/auth';

// Demo login
const response = await authApi.demoLogin({ email });

// Get current user
const user = await authApi.getCurrentUser(token);
```

---

## 📂 Project Structure

```
frontend/
├── app/
│   ├── page.tsx           # Landing
│   ├── login/page.tsx     # Login
│   └── dashboard/page.tsx # Dashboard
├── components/
│   ├── landing-page.tsx
│   ├── login-page.tsx
│   └── dashboard-page.tsx
├── contexts/
│   └── auth-context.tsx   # Auth state
├── lib/
│   └── api/
│       ├── client.ts      # HTTP client
│       └── auth.ts        # Auth endpoints
└── .env.local             # Config
```

---

## 🔧 Build & Deploy

### Build Production

```bash
npm run build
```

### Start Production

```bash
npm run start
```

### Deploy

1. Set environment variables
2. Build application
3. Deploy to hosting (Vercel, etc.)

---

## ⚠️ Common Issues

### "Network error"
- Check backend is running
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check CORS settings in backend

### "No account found"
- Verify email exists in database
- Check backend seeders ran successfully
- Try different test email

### Redirect Loop
- Clear localStorage
- Check auth logic in components
- Verify backend returns valid token

---

## 📝 Test Emails

Use any seeded user:
- james.smith123@example.com
- mary.johnson456@example.com
- john.williams789@example.com
- And 7 more...

---

## 🎯 Next Steps

1. ✅ Landing and Login complete
2. 🔲 Implement document list
3. 🔲 Create document editor
4. 🔲 Add sharing functionality
5. 🔲 Build real dashboard

---

**Everything is ready!** Start the dev server and test the pages. 🎉
