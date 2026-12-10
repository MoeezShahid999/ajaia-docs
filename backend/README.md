# Backend - NestJS with TypeORM and Supabase

This is the backend service built with NestJS, TypeORM, and Supabase.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Update the `.env` file with your Supabase credentials:
   - Get your Supabase URL and keys from your Supabase project dashboard
   - Update the database connection details

## Configuration

### Environment Variables

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (for admin operations)
- `DB_HOST`: Database host (from Supabase connection settings)
- `DB_PORT`: Database port (default: 5432)
- `DB_USERNAME`: Database username (default: postgres)
- `DB_PASSWORD`: Database password
- `DB_DATABASE`: Database name (default: postgres)
- `DB_SCHEMA`: Database schema (default: public)
- `PORT`: Application port (default: 3001)

## Running the App

```bash
# development
npm run start:dev

# production mode
npm run build
npm run start:prod
```

## API Endpoints

- `GET /` - Welcome message
- `GET /health` - Health check endpoint

## Project Structure

```
src/
├── config/
│   ├── typeorm.config.ts    # TypeORM configuration
│   └── supabase.config.ts   # Supabase client setup
├── entities/                 # TypeORM entities
├── modules/                  # Feature modules
├── app.module.ts            # Root module
├── app.controller.ts        # Root controller
├── app.service.ts           # Root service
└── main.ts                  # Application entry point
```

## TypeORM

TypeORM is configured to work with your Supabase PostgreSQL database. Create entity files in the `src/entities/` directory with the `.entity.ts` suffix.

Example entity:
```typescript
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  email: string;
}
```

## Supabase Integration

The Supabase client is configured in `src/config/supabase.config.ts` and can be used for:
- Authentication
- Real-time subscriptions
- Storage
- Edge Functions

Import and use the client in your services:
```typescript
import { supabaseClient, supabaseAdmin } from './config/supabase.config';
```
