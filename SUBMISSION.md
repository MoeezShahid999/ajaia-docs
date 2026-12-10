# DocSpace - AI-Native Full Stack Developer Assignment Submission

## Project Overview

DocSpace is a Google Docs-inspired collaborative document management application built with modern web technologies. The application allows users to create, edit, and share documents with real-time rich-text editing capabilities. Users can import documents from various file formats, collaborate with granular permission controls (Owner, Editor, Viewer), and manage their document library through an intuitive dashboard interface.

The application demonstrates a full-stack implementation with a clean architecture, proper authentication and authorization, file processing capabilities, and a responsive user interface optimized for document collaboration.

## Technology Stack

### Frontend
- **Framework**: Next.js 16.5.1 (App Router with React 19)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4 with Typography plugin
- **Rich Text Editor**: TipTap 3.35.2 with extensions (StarterKit, Underline, Placeholder)
- **HTTP Client**: Native Fetch API
- **Build Tool**: Turbopack
- **Notifications**: React Hot Toast 2.6.1

### Backend
- **Framework**: NestJS 11.2.12
- **Language**: TypeScript 6.0
- **ORM**: TypeORM 1.1.4
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Passport JWT 4.0.1
- **Validation**: class-validator 0.15.1 & class-transformer 0.5.1
- **File Processing**: 
  - Multer 2.5.0 (file uploads)
  - Mammoth 1.13.1 (DOCX parsing)
  - Marked 18.4.1 (Markdown parsing)

### Infrastructure
- **Database**: Supabase (PostgreSQL with uuid-ossp extension)
- **Storage**: In-memory file processing (no persistent file storage)
- **Deployment**: Backend and frontend can be deployed independently

## Implemented Features

### 1. Authentication System
- **Demo Login**: Email-only authentication (no password required)
- **JWT Tokens**: Secure token generation with 1-day expiration
- **Protected Routes**: All document operations require authentication
- **Session Management**: Token stored in localStorage with automatic expiry handling
- **User Context**: React Context API for global authentication state

### 2. Dashboard & Document Management
- **Document List**: Grid layout displaying all user-owned documents
- **Search Functionality**: Real-time client-side filtering by document title
- **Document Creation**: Instant document creation with default "Untitled Document" title
- **Document Renaming**: Inline title editing with validation
- **Document Deletion**: Confirmation dialog before permanent deletion
- **Empty State**: Helpful UI when no documents exist
- **Loading States**: Skeleton loaders and spinners for all async operations
- **Tabs**: Separate views for "My Documents" and "Shared with Me"

### 3. Rich Text Editor
- **TipTap Integration**: Professional rich-text editing experience
- **Formatting Options**:
  - Bold, Italic, Underline
  - Headings (H1, H2, H3)
  - Bullet Lists
  - Numbered Lists
- **Auto-save**: Automatic document saving with 1-second debounce
- **Save Status Indicator**: Visual feedback (Saving, Saved, Failed)
- **Placeholder Text**: Helpful prompt when editor is empty
- **Keyboard Shortcuts**: Standard text editing shortcuts (Ctrl+B, Ctrl+I, etc.)
- **Responsive Toolbar**: Formatting controls accessible on all screen sizes

### 4. File Import System
- **Supported Formats**: .txt, .md (Markdown), .docx (Microsoft Word)
- **File Size Limit**: 5 MB maximum
- **Validation**: Comprehensive client and server-side validation
- **Format Conversion**: Automatic conversion to TipTap JSON structure
- **Content Preservation**: 
  - Text: Paragraphs and line breaks preserved
  - Markdown: Headings, lists, bold, italic, underline converted
  - DOCX: Formatted content extracted and converted
- **Error Handling**: Clear error messages for invalid files
- **Title Extraction**: Filename automatically becomes document title

### 5. Document Sharing & Collaboration
- **Permission Levels**:
  - **Owner**: Full access (edit, share, delete)
  - **Editor**: Can edit content but cannot change title or share
  - **Viewer**: Read-only access
- **Share Dialog**: Modal interface for managing document access
- **User Search**: Share by email address
- **Permission Management**: Change user permissions after sharing
- **Revoke Access**: Remove user access with confirmation
- **Access List**: View all users with access and their permissions
- **Shared Documents Tab**: View documents shared by others
- **Permission Badges**: Visual indicators of access level

### 6. User Interface
- **Landing Page**: Professional marketing page with feature highlights
- **Responsive Design**: Mobile-first design (breakpoints: 640px, 1024px)
- **Dark Mode**: Full dark mode support with system preference detection
- **Toast Notifications**: Non-blocking notifications for user actions
- **Modals**: Share dialog, rename dialog, delete confirmation
- **Navigation**: Breadcrumb navigation with document title
- **User Menu**: Avatar with dropdown for logout
- **Error States**: User-friendly error messages with recovery options

### 7. Global Error Handling
- **Backend Exception Filter**: Catches all unhandled exceptions
- **HTTP Error Mapping**: Consistent error response format
- **Database Error Translation**: PostgreSQL error codes to user messages
- **Validation Errors**: Detailed validation feedback
- **Logging**: Server-side error logging with stack traces
- **Custom Exceptions**: Domain-specific exception classes

## Application Architecture

### Frontend Architecture
- **App Router**: Next.js 16 file-based routing
- **Component Structure**: 
  - Pages (`app/` directory)
  - Reusable components (`components/` directory)
  - API client layer (`lib/api/` directory)
  - Context providers (`contexts/` directory)
- **State Management**: React hooks (useState, useEffect, useCallback) with Context API
- **API Communication**: Type-safe API client with error handling
- **Code Organization**: Feature-based with clear separation of concerns

### Backend Architecture
- **Layered Architecture**:
  - **API Layer**: Controllers handling HTTP requests/responses
  - **Domain Layer**: Services containing business logic
  - **Repository Layer**: Database access abstraction
- **Module Organization**: Feature-based modules (auth, users, documents, sharing)
- **Dependency Injection**: NestJS IoC container for loose coupling
- **Global Filters**: Exception handling across all endpoints
- **Guards**: JWT authentication guard on protected routes
- **Decorators**: Custom decorators for extracting user from request

### Database Design
- **Entities**:
  - **users**: id (uuid), name, email (unique), timestamps
  - **documents**: id (uuid), title, content (jsonb), owner_id, timestamps
  - **document_shares**: id (uuid), document_id, user_id, shared_by_id, permission (enum), timestamps
- **Relationships**:
  - User → Documents (one-to-many)
  - User → Shares (one-to-many)
  - Document → Shares (one-to-many)
  - Document → Owner (many-to-one)
- **Constraints**:
  - Unique constraint on (document_id, user_id) in shares
  - CASCADE delete on foreign keys
  - NOT NULL constraints on required fields
- **Indexes**: 
  - owner_id on documents
  - document_id and user_id on document_shares

### Security Architecture
- **Authentication**: JWT tokens with Passport strategy
- **Authorization**: Permission-based access control
- **User ID Derivation**: Always from JWT token, never from request body
- **404 vs 403**: Returns 404 for unauthorized to prevent information leakage
- **Input Validation**: DTO validation with class-validator
- **SQL Injection Prevention**: TypeORM parameterized queries
- **File Upload Security**: Extension and MIME type validation

## Authentication and Authorization

### Authentication Flow
1. User enters email on login page
2. Backend validates email format
3. User lookup in database (creates user if not exists)
4. JWT token generated with user id, email, name
5. Token returned to frontend with user information
6. Token stored in localStorage
7. Token included in Authorization header for all API requests

### JWT Configuration
- **Algorithm**: HS256 (symmetric)
- **Expiration**: 1 day
- **Secret**: Environment variable (JWT_SECRET)
- **Payload**: { sub: userId, email, name }

### Protected Endpoints
All endpoints except `/api/auth/demo-login` require JWT authentication via `JwtAuthGuard`.

### Permission System
- **Owner**: User who created the document
  - Can read, edit, delete, share, rename
- **Editor**: User with editor permission
  - Can read and edit content
  - Cannot rename, delete, or share
- **Viewer**: User with viewer permission
  - Can only read
  - Cannot edit, rename, delete, or share

Permission checks are enforced at the service layer before any operations.

## File Management

### Supported File Formats
- **Plain Text (.txt)**: Direct conversion to paragraphs
- **Markdown (.md)**: Full markdown parsing with formatting
- **Microsoft Word (.docx)**: HTML extraction and conversion

### Upload Process
1. Client selects file through file input
2. Client-side validation (extension, size, non-empty)
3. File uploaded via multipart/form-data
4. Server-side validation (Multer interceptor + custom validator)
5. File content read into memory buffer
6. Format-specific conversion to TipTap JSON
7. Document created with converted content
8. Response with new document ID
9. Client navigates to document editor

### File Size Restrictions
- **Maximum Size**: 5 MB
- **Enforcement**: Both client and server
- **User Feedback**: File size displayed in error message

### Content Conversion
- **Text Files**: Split by newlines, each line becomes a paragraph
- **Markdown Files**: 
  - Parsed with `marked` library to HTML
  - HTML converted to TipTap JSON structure
  - Supports headings, lists, bold, italic, underline
- **DOCX Files**:
  - Extracted with `mammoth` library to HTML
  - HTML converted to TipTap JSON structure
  - Formatting preserved where possible

### Validation
- **Empty File Check**: Rejects 0-byte files
- **Extension Validation**: Only .txt, .md, .docx allowed
- **MIME Type Check**: Warning logged for unexpected types
- **Content Validation**: Ensures valid TipTap JSON structure
- **Empty Text Node Prevention**: Filters out empty text nodes

## API Documentation

### Authentication Endpoints

#### POST `/api/auth/demo-login`
- **Purpose**: Authenticate user with email-only login
- **Request Body**: `{ "email": "user@example.com" }`
- **Response**: `{ "accessToken": "jwt_token", "user": { "id", "email", "name" } }`
- **Status Codes**: 200 OK, 400 Bad Request, 500 Internal Server Error

### Document Endpoints

#### GET `/api/documents`
- **Purpose**: Get all documents owned by authenticated user
- **Authentication**: Required (JWT)
- **Response**: Array of document objects
- **Status Codes**: 200 OK, 401 Unauthorized

#### POST `/api/documents`
- **Purpose**: Create a new empty document
- **Authentication**: Required (JWT)
- **Request Body**: `{ "title"?: "Optional Title" }`
- **Response**: Document object with generated ID
- **Status Codes**: 201 Created, 400 Bad Request, 401 Unauthorized

#### GET `/api/documents/shared-with-me`
- **Purpose**: Get all documents shared with authenticated user
- **Authentication**: Required (JWT)
- **Response**: Array of shared document objects with owner info
- **Status Codes**: 200 OK, 401 Unauthorized

#### GET `/api/documents/:id`
- **Purpose**: Get specific document with permission check
- **Authentication**: Required (JWT)
- **Response**: Document object with permission field
- **Status Codes**: 200 OK, 401 Unauthorized, 403 Forbidden, 404 Not Found

#### PATCH `/api/documents/:id`
- **Purpose**: Update document title and/or content
- **Authentication**: Required (JWT)
- **Request Body**: `{ "title"?: "New Title", "content"?: {...} }`
- **Response**: Updated document object
- **Permission**: Editor or Owner (title changes require Owner)
- **Status Codes**: 200 OK, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found

#### DELETE `/api/documents/:id`
- **Purpose**: Delete document permanently
- **Authentication**: Required (JWT)
- **Permission**: Owner only
- **Status Codes**: 204 No Content, 401 Unauthorized, 403 Forbidden, 404 Not Found

#### POST `/api/documents/import`
- **Purpose**: Import document from file upload
- **Authentication**: Required (JWT)
- **Request**: Multipart form data with 'file' field
- **Response**: New document object with converted content
- **Status Codes**: 201 Created, 400 Bad Request, 401 Unauthorized

### Sharing Endpoints

#### POST `/api/documents/:id/shares`
- **Purpose**: Share document with another user
- **Authentication**: Required (JWT)
- **Request Body**: `{ "email": "user@example.com", "permission": "viewer" | "editor" }`
- **Response**: Share object with user details
- **Permission**: Owner only
- **Status Codes**: 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 409 Conflict

#### GET `/api/documents/:id/shares`
- **Purpose**: Get list of all users with access to document
- **Authentication**: Required (JWT)
- **Response**: Array with owner and shared users
- **Permission**: Owner only
- **Status Codes**: 200 OK, 401 Unauthorized, 403 Forbidden, 404 Not Found

#### PATCH `/api/documents/:id/shares/:shareId`
- **Purpose**: Update permission for existing share
- **Authentication**: Required (JWT)
- **Request Body**: `{ "permission": "viewer" | "editor" }`
- **Response**: Updated share object
- **Permission**: Owner only
- **Status Codes**: 200 OK, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found

#### DELETE `/api/documents/:id/shares/:shareId`
- **Purpose**: Revoke access for user
- **Authentication**: Required (JWT)
- **Permission**: Owner only
- **Status Codes**: 204 No Content, 401 Unauthorized, 403 Forbidden, 404 Not Found

### Error Response Format
All errors return consistent JSON structure:
```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request",
  "timestamp": "2024-12-11T00:00:00.000Z",
  "path": "/api/documents"
}
```

## Database Design

### users Table
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
name            VARCHAR NOT NULL
email           VARCHAR UNIQUE NOT NULL
created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
```

### documents Table
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
title           VARCHAR NOT NULL
content         JSONB NOT NULL
owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP

INDEX idx_document_owner_id ON owner_id
```

### document_shares Table
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
document_id     UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE
user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
shared_by_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
permission      ENUM('viewer', 'editor') DEFAULT 'viewer'
created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP

INDEX idx_document_share_document_id ON document_id
INDEX idx_document_share_user_id ON user_id
UNIQUE CONSTRAINT unique_document_user ON (document_id, user_id)
```

### Relationships
- **users ↔ documents**: One user owns many documents
- **users ↔ document_shares**: One user can have many shares
- **documents ↔ document_shares**: One document can be shared with many users
- **CASCADE deletes**: Deleting user/document removes related shares

### Content Storage
Document content is stored as JSONB in TipTap JSON format:
```json
{
  "type": "doc",
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 1 },
      "content": [{ "type": "text", "text": "Title" }]
    },
    {
      "type": "paragraph",
      "content": [
        { "type": "text", "text": "Normal text " },
        { "type": "text", "text": "bold text", "marks": [{ "type": "bold" }] }
      ]
    }
  ]
}
```

## Setup and Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL database (Supabase account recommended)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file with your credentials:**
   ```env
   # Supabase Configuration
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # Database Configuration
   DB_HOST=db.your-project.supabase.co
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_database_password
   DB_DATABASE=postgres
   DB_SCHEMA=public

   # Application
   PORT=3001
   NODE_ENV=development

   # JWT Configuration
   JWT_SECRET=your_secure_random_secret
   JWT_EXPIRES_IN=1d

   # Frontend URL for CORS
   FRONTEND_URL=http://localhost:3000
   ```

5. **Run database migrations:**
   ```bash
   npm run migration:run
   ```

6. **Seed database with test users (optional):**
   ```bash
   npm run seed:users
   ```

7. **Start development server:**
   ```bash
   npm run start:dev
   ```

   Backend runs on http://localhost:3001

8. **Verify backend is running:**
   ```bash
   curl http://localhost:3001/api/health
   ```

### Frontend Setup

1. **Navigate to frontend directory (new terminal):**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment (optional):**
   Create `.env.local` if you need custom API URL:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

   Frontend runs on http://localhost:3000

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm run build
npm run start
```

### Available Scripts

**Backend:**
- `npm run start:dev` - Development server with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Run production build
- `npm run migration:generate` - Generate migration from entity changes
- `npm run migration:run` - Execute pending migrations
- `npm run migration:revert` - Revert last migration
- `npm run seed:users` - Seed database with 10 test users

**Frontend:**
- `npm run dev` - Development server with Turbopack
- `npm run build` - Production build with static optimization
- `npm run start` - Run production build
- `npm run lint` - Run ESLint

## Demo and Access

### Local Development
After completing setup:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/api/health

### Test Users
If you ran the user seeder (`npm run seed:users`), 10 test users are created with emails:
- firstname.lastname123@example.com (e.g., james.smith123@example.com)

You can log in with any email address. If the email doesn't exist, a new user is created automatically.

### Demo Flow
1. Visit http://localhost:3000
2. Click "Get Started" on landing page
3. Enter any email (e.g., test@example.com)
4. Create a new document or import a file
5. Edit document with rich text formatting
6. Share document with another email
7. Test different permission levels

### Deployment URLs
Currently configured for local development. For production deployment:
- Update `FRONTEND_URL` in backend `.env`
- Configure CORS for production domain
- Use production database credentials
- Set `NODE_ENV=production`

## Known Limitations

### Authentication
- **Email-only login**: No password authentication (demo purposes only)
- **No refresh tokens**: Token expires after 1 day, requires re-login
- **No email verification**: Any email can be used
- **No registration flow**: Users are auto-created on first login

### File Processing
- **In-memory only**: Files are not stored permanently
- **5 MB limit**: Large files cannot be imported
- **Limited format support**: Only .txt, .md, .docx supported
- **No PDF export**: Cannot export documents to PDF
- **No image support**: Images in DOCX files are not preserved

### Editor Features
- **Basic formatting only**: 6 formatting options (not full Google Docs feature set)
- **No real-time collaboration**: Changes not synced in real-time
- **No comments**: Cannot add comments to document
- **No version history**: Previous versions not tracked
- **No offline support**: Requires internet connection

### Sharing
- **Email-based only**: Cannot share via link
- **No public sharing**: Documents cannot be made public
- **Owner cannot transfer**: Document ownership cannot be changed
- **No share notifications**: Users are not notified when document is shared

### UI/UX
- **No document templates**: Cannot use pre-made templates
- **No folders**: Documents cannot be organized into folders
- **No document preview**: Cannot preview document from dashboard
- **No bulk operations**: Cannot delete/move multiple documents at once

### Performance
- **No pagination**: All documents loaded at once
- **No lazy loading**: Large documents load entirely
- **No caching**: API responses not cached
- **No CDN**: Static assets served from application server

### Security
- **Demo authentication**: Not suitable for production use
- **No rate limiting**: API requests not throttled
- **No CSRF protection**: Cross-site request forgery not prevented
- **Tokens in localStorage**: Subject to XSS attacks

## Additional Notes

### Code Quality
- **TypeScript**: 100% TypeScript with strict mode
- **Error Handling**: Comprehensive try-catch blocks with user-friendly messages
- **Validation**: Input validation on both client and server
- **Code Organization**: Clean architecture with separation of concerns
- **Comments**: Key functions documented with JSDoc-style comments

### Browser Compatibility
- **Modern browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile responsive**: Tested on iOS Safari and Chrome Android
- **Dark mode**: Respects system preference

### Database Migrations
Three migrations are included:
1. `CreateUsersTable` - Users entity
2. `CreateDocumentsTable` - Documents entity with owner relationship
3. `CreateDocumentSharesTable` - Sharing with permissions and constraints

### Environment Variables
All sensitive configuration in environment variables:
- Database credentials never committed
- JWT secret configurable
- CORS origin configurable
- Port configurable for both frontend and backend

### Error Logging
- Backend errors logged to console with stack traces
- Frontend errors logged to console
- API errors include timestamp and request path
- Production mode hides sensitive error details

### Testing Approach
While automated tests are not included, the application has been manually tested for:
- Authentication flow with various email formats
- Document CRUD operations
- File import with all supported formats
- Permission enforcement (owner, editor, viewer)
- Share management (create, update, delete)
- Error scenarios (invalid input, unauthorized access)
- UI responsiveness across screen sizes
- Cross-browser compatibility

### Technology Choices
- **Next.js 16**: Latest stable version with App Router for better performance
- **NestJS**: Enterprise-grade architecture with dependency injection
- **TypeORM**: Type-safe database queries with migration support
- **TipTap**: Modern WYSIWYG editor built on ProseMirror
- **Tailwind CSS v4**: Utility-first styling with better performance
- **Supabase**: Managed PostgreSQL with built-in features

### Future Enhancements
Potential improvements for production:
- Real-time collaboration with WebSockets
- Password authentication with bcrypt
- Email verification and password reset
- Document version history
- Comments and suggestions
- Export to PDF/Word
- Document templates
- Folder organization
- Advanced search with filters
- Activity logs and audit trails
- Rate limiting and security hardening
- Automated testing (unit, integration, e2e)
- Performance optimization (caching, pagination)
- Analytics and monitoring

---

**Project Repository Structure:**
```
ajaia/
├── frontend/              # Next.js application
│   ├── app/              # Pages and routes
│   ├── components/       # React components
│   ├── contexts/         # React contexts
│   ├── lib/              # Utilities and API clients
│   └── package.json
├── backend/              # NestJS application
│   ├── src/
│   │   ├── auth/        # Authentication module
│   │   ├── users/       # Users module
│   │   ├── documents/   # Documents module
│   │   ├── sharing/     # Sharing module
│   │   ├── common/      # Shared utilities
│   │   ├── entities/    # TypeORM entities
│   │   ├── migrations/  # Database migrations
│   │   └── config/      # Configuration files
│   └── package.json
└── README.md
```

**Contact**: For questions or issues with setup, please refer to the SETUP.md file in the project root.

**Submission Date**: December 11, 2024

**Developed by**: Moeez Shahid
