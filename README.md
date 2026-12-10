# Ajaia - Full Stack Application

A full-stack application with Next.js frontend and NestJS backend, integrated with Supabase.

## Project Structure

```
ajaia/
├── frontend/          # Next.js application with Tailwind CSS
└── backend/           # NestJS API with TypeORM and Supabase
```

## Frontend

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Port**: 3000 (default)

[See frontend README](./frontend/README.md) for more details.

## Backend

- **Framework**: NestJS
- **ORM**: TypeORM
- **Database**: Supabase (PostgreSQL)
- **Language**: TypeScript
- **Port**: 3001 (default)

[See backend README](./backend/README.md) for more details.

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Supabase account and project

### Setup

1. **Clone or navigate to the project**:
```bash
cd ajaia
```

2. **Setup Backend**:
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your Supabase credentials
npm run start:dev
```

3. **Setup Frontend** (in a new terminal):
```bash
cd frontend
npm install
npm run dev
```

### Supabase Configuration

You'll need to provide:
1. Your Supabase project URL
2. Your Supabase anonymous key
3. Your Supabase service role key
4. Database connection details from Supabase

These can be found in your Supabase project dashboard under Settings > API and Settings > Database.

## Development

- Frontend runs on `http://localhost:3000`
- Backend runs on `http://localhost:3001`
- Backend API health check: `http://localhost:3001/health`

## Next Steps

1. Configure your Supabase credentials in `backend/.env`
2. Create database entities in `backend/src/entities/`
3. Build your API endpoints in `backend/src/modules/`
4. Create frontend pages in `frontend/app/`
5. Connect frontend to backend API

## Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Turbopack (for faster builds)

### Backend
- NestJS
- TypeORM
- PostgreSQL (via Supabase)
- Supabase SDK
- TypeScript
