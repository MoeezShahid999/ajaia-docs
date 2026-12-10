# DocSpace - Collaborative Document Management Application

A Google Docs-inspired full-stack document management application with rich-text editing, file import, and permission-based sharing.

## 🌐 Live Demo

**Live URL**: [https://ajaia-docs-beta-navy.vercel.app](https://ajaia-docs-beta-navy.vercel.app)

Try it out with demo login (email-only, no password required).

## 📋 Project Overview

DocSpace allows users to:
- Create and manage documents with rich-text editing (TipTap editor)
- Import files (.txt, .md, .docx) and convert them to editable documents
- Share documents with granular permissions (Owner, Editor, Viewer)
- Search and organize documents in a dashboard
- Collaborate with auto-save and real-time permission enforcement

## 🏗️ Project Structure

```
ajaia/
├── frontend/          # Next.js 16 + TipTap + Tailwind CSS
├── backend/           # NestJS + TypeORM + PostgreSQL
└── SUBMISSION.md      # Detailed project documentation
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18 or higher
- **npm** or yarn
- **PostgreSQL database** (Supabase recommended)

### Setup Instructions

#### 1. Clone and Install Dependencies

```bash
# Navigate to project root
cd ajaia

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies (in new terminal)
cd ../frontend
npm install
```

#### 2. Configure Backend Environment

Create a `.env` file in the `backend/` directory:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` with your database credentials:

```env
# Database Configuration (Supabase or any PostgreSQL)
DB_HOST=your-supabase-host.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your-database-password
DB_DATABASE=postgres

# JWT Configuration
JWT_SECRET=your-secure-jwt-secret-key-change-this-in-production

# Application
PORT=3001
NODE_ENV=development

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```

**Get database credentials**:
- If using Supabase: Go to your project Settings > Database for connection details
- If using another PostgreSQL provider: Use your database connection information

#### 3. Run Database Migrations

```bash
cd backend
npm run migration:run
```

This creates three tables:
- `users` - User accounts
- `documents` - Document storage with JSONB content
- `document_shares` - Sharing permissions

#### 4. Seed Test Users (Optional)

```bash
cd backend
npm run seed:users
```

Creates 10 test users with random names for testing.

#### 5. Configure Frontend Environment

Create a `.env.local` file in the `frontend/` directory:

```bash
cd frontend
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

For production deployment, change this to your backend API URL.

#### 6. Start Development Servers

**Terminal 1 - Backend**:
```bash
cd backend
npm run start:dev
```
Backend runs on `http://localhost:3001`

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:3000`

#### 7. Access the Application

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Demo Login**:
- Enter any email address (no password required)
- For testing with seeded users, use emails like: `user1@example.com`, `user2@example.com`, etc.

## 🛠️ Tech Stack

### Frontend
- **Next.js 16.5.1** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS v4** - Utility-first styling with Typography plugin
- **TipTap 3.35.2** - Rich-text editor (StarterKit, Underline, Placeholder)
- **React Hot Toast 2.6.1** - Toast notifications

### Backend
- **NestJS 11.2.12** - Progressive Node.js framework
- **TypeORM 1.1.4** - ORM with migrations
- **PostgreSQL** - Database (via Supabase)
- **Passport JWT 4.0.1** - Authentication
- **Multer 2.5.0** - File upload handling
- **Mammoth 1.13.1** - DOCX parsing
- **Marked 18.4.1** - Markdown parsing

## 📚 Key Features

### Authentication
- Email-only demo login (no password)
- JWT token-based authentication
- Protected routes and API endpoints

### Document Management
- Create, read, update, delete documents
- Rich-text editing with TipTap (Bold, Italic, Underline, Headings, Lists)
- Auto-save with debounce (1 second)
- Search documents by title
- Responsive dashboard with grid layout

### File Import
- Support for .txt, .md, .docx files (max 5 MB)
- Automatic conversion to TipTap JSON format
- Content preservation (formatting, lists, headings)

### Document Sharing
- Three permission levels: Owner, Editor, Viewer
- Share by email address
- Update or revoke permissions
- Separate "My Documents" and "Shared with Me" tabs
- Permission-aware UI (read-only editor for viewers)

## 🧪 Available Scripts

### Backend
```bash
npm run start:dev      # Start development server
npm run build          # Build for production
npm run start:prod     # Start production server
npm run migration:run  # Run pending migrations
npm run migration:revert  # Revert last migration
npm run seed:users     # Seed 10 test users
```

### Frontend
```bash
npm run dev            # Start development server
npm run build          # Build for production
npm run start          # Start production server
npm run lint           # Run ESLint
```

## 📖 Additional Documentation

- **[SUBMISSION.md](./SUBMISSION.md)** - Comprehensive project documentation (708 lines)
  - Complete feature breakdown
  - API documentation
  - Database schema
  - Architecture details
  - Known limitations and future enhancements

## 🔐 Security Notes

**This is a demo application** - The authentication system uses email-only login for simplicity:
- No password validation
- No email verification
- Not suitable for production without enhancements

**For production deployment**, consider:
- Password authentication with bcrypt
- Email verification
- Refresh tokens
- Rate limiting
- HTTPS enforcement
- Environment variable security

## 🚢 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variable: `NEXT_PUBLIC_API_URL=your-backend-url`
3. Deploy

### Backend (Railway/Render)
1. Connect your GitHub repository
2. Set all environment variables from `.env`
3. Update `FRONTEND_URL` to your Vercel URL
4. Deploy
5. Run migrations: `npm run migration:run`

## 📄 License

This project was created as part of an AI-Native Full Stack Developer assignment.

## 👨‍💻 Development

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`
- API Health: `http://localhost:3001/health`

For detailed setup troubleshooting, architecture decisions, and implementation details, see [SUBMISSION.md](./SUBMISSION.md).
