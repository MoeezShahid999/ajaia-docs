# Setup Guide

## ✅ What's Been Created

Your project has been successfully set up with:

### 1. Frontend (Next.js + Tailwind CSS)
- ✅ Next.js 16 with App Router
- ✅ TypeScript configuration
- ✅ Tailwind CSS setup
- ✅ Turbopack for faster development
- ✅ ESLint configuration

### 2. Backend (NestJS + TypeORM + Supabase)
- ✅ NestJS framework
- ✅ TypeORM integration
- ✅ Supabase client setup
- ✅ PostgreSQL support
- ✅ Example User entity
- ✅ CORS enabled for frontend
- ✅ Health check endpoint

## 🚀 Next Steps

### 1. Configure Supabase

You mentioned you'll provide the Supabase link. Once you have it:

1. Go to your Supabase project dashboard
2. Navigate to **Settings > API**
3. Copy these values:
   - Project URL
   - Anon public key
   - Service role key

4. Navigate to **Settings > Database**
5. Find the connection string and extract:
   - Host
   - Database name
   - Password

### 2. Update Backend Environment

Create `backend/.env` file:

```bash
cd backend
cp .env.example .env
```

Then edit `backend/.env` with your Supabase credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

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
```

### 3. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

The backend will run on `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

### 4. Test the Setup

Once both servers are running:

1. **Test Backend**: Visit `http://localhost:3001/health`
   - You should see: `{"status":"ok","timestamp":"..."}`

2. **Test Frontend**: Visit `http://localhost:3000`
   - You should see the Next.js welcome page

## 📁 Project Structure

```
ajaia/
├── frontend/                    # Next.js application
│   ├── app/                    # App router pages
│   ├── public/                 # Static files
│   ├── package.json
│   └── tailwind.config.ts
│
└── backend/                     # NestJS API
    ├── src/
    │   ├── config/             # Configuration files
    │   │   ├── typeorm.config.ts
    │   │   └── supabase.config.ts
    │   ├── entities/           # TypeORM entities
    │   │   └── user.entity.ts  # Example entity
    │   ├── modules/            # Feature modules (add yours here)
    │   ├── app.module.ts       # Root module
    │   ├── app.controller.ts   # Root controller
    │   └── main.ts             # Entry point
    ├── .env.example            # Environment template
    └── package.json
```

## 🔧 Development Workflow

### Adding a New API Endpoint

1. Create a module:
```bash
cd backend
npx nest g module users
npx nest g controller users
npx nest g service users
```

2. Create an entity in `src/entities/`
3. Import the entity in your module
4. Implement your business logic

### Adding a New Frontend Page

1. Create a new folder in `frontend/app/`
2. Add a `page.tsx` file
3. Next.js will automatically route it

## 📝 Useful Commands

### Backend
```bash
npm run start:dev    # Start development server with watch mode
npm run build        # Build for production
npm run start:prod   # Run production build
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Run production build
npm run lint         # Run ESLint
```

## 🔐 Database

TypeORM is configured to:
- Auto-sync entities in development (creates tables automatically)
- Use SSL for Supabase connection
- Support UUID primary keys
- Include timestamps (created_at, updated_at)

The example `User` entity demonstrates:
- UUID primary key
- Unique email constraint
- Nullable fields
- Automatic timestamps

## 🌐 API Integration

To connect your frontend to the backend, you can use the native `fetch` API or a library like `axios`:

```typescript
// Example in Next.js app
const response = await fetch('http://localhost:3001/health');
const data = await response.json();
```

## ❓ Troubleshooting

### Backend won't start
- Check if `.env` file exists in `backend/`
- Verify Supabase credentials are correct
- Ensure port 3001 is not in use

### Frontend won't start
- Try deleting `frontend/.next` folder
- Run `npm install` again
- Ensure port 3000 is not in use

### Database connection errors
- Verify Supabase credentials
- Check if your IP is whitelisted in Supabase
- Confirm database password is correct

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [TypeORM Documentation](https://typeorm.io)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

**Ready to code!** 🎉

Once you provide the Supabase credentials, update the `backend/.env` file and you're all set!
