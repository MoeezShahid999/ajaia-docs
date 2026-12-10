# Database Migrations Guide

## ✅ What's Been Created

Three database migrations have been created for your document collaboration system:

### 1. **CreateUsersTable** (1733849600000)
Creates the `users` table with:
- `id` (UUID, Primary Key)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### 2. **CreateDocumentsTable** (1733849700000)
Creates the `documents` table with:
- `id` (UUID, Primary Key)
- `title` (VARCHAR)
- `content` (JSONB) - Stores rich text content from Tiptap
- `owner_id` (UUID, Foreign Key → users.id)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `IDX_DOCUMENT_OWNER_ID` on `owner_id`

**Foreign Keys:**
- `owner_id` → `users.id` (CASCADE on delete)

### 3. **CreateDocumentSharesTable** (1733849800000)
Creates the `document_shares` table with:
- `id` (UUID, Primary Key)
- `document_id` (UUID, Foreign Key → documents.id)
- `user_id` (UUID, Foreign Key → users.id)
- `permission` (ENUM: 'viewer' | 'editor')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

**Indexes:**
- `IDX_DOCUMENT_SHARE_DOCUMENT_ID` on `document_id`
- `IDX_DOCUMENT_SHARE_USER_ID` on `user_id`

**Foreign Keys:**
- `document_id` → `documents.id` (CASCADE on delete)
- `user_id` → `users.id` (CASCADE on delete)

## 🚀 Running Migrations

### Prerequisites

Make sure your `.env` file is configured with valid Supabase database credentials:

```env
DB_HOST=db.your-project.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=postgres
DB_SCHEMA=public
```

### Available Commands

```bash
# Show migration status
npm run migration:show

# Run pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert

# Generate a new migration from entity changes
npm run migration:generate -- src/migrations/MigrationName

# Create a blank migration file
npm run migration:create -- src/migrations/MigrationName
```

### First Time Setup

1. **Ensure your database connection is working:**
```bash
# Test by trying to show migrations
npm run migration:show
```

2. **Run all three migrations in order:**
```bash
npm run migration:run
```

This will execute:
1. CreateUsersTable
2. CreateDocumentsTable
3. CreateDocumentSharesTable

3. **Verify migrations ran successfully:**
```bash
npm run migration:show
```

You should see all three migrations marked as executed.

## 📁 Project Structure

```
backend/
├── src/
│   ├── entities/
│   │   ├── user.entity.ts              # User entity
│   │   ├── document.entity.ts          # Document entity
│   │   └── document-share.entity.ts    # DocumentShare entity
│   ├── migrations/
│   │   ├── 1733849600000-CreateUsersTable.ts
│   │   ├── 1733849700000-CreateDocumentsTable.ts
│   │   └── 1733849800000-CreateDocumentSharesTable.ts
│   └── data-source.ts                  # TypeORM data source config
└── package.json
```

## 🔧 Entity Relationships

```
User
  ├─ documents (One-to-Many → Document)
  └─ shares (One-to-Many → DocumentShare)

Document
  ├─ owner (Many-to-One → User)
  └─ shares (One-to-Many → DocumentShare)

DocumentShare
  ├─ document (Many-to-One → Document)
  └─ user (Many-to-One → User)
```

## 💾 Working with Entities

### Creating a User
```typescript
import { User } from './entities/user.entity';

const user = new User();
user.name = 'John Doe';
user.email = 'john@example.com';
await userRepository.save(user);
```

### Creating a Document
```typescript
import { Document } from './entities/document.entity';

const document = new Document();
document.title = 'My Document';
document.content = {
  type: 'doc',
  content: [/* Tiptap JSON content */]
};
document.owner_id = user.id;
await documentRepository.save(document);
```

### Sharing a Document
```typescript
import { DocumentShare, Permission } from './entities/document-share.entity';

const share = new DocumentShare();
share.document_id = document.id;
share.user_id = anotherUser.id;
share.permission = Permission.EDITOR;
await shareRepository.save(share);
```

## 🔄 Migration Workflow

### When You Modify Entities

1. **Make changes to your entity files**
   - Add/remove columns
   - Change types
   - Add relationships

2. **Generate a migration:**
```bash
npm run migration:generate -- src/migrations/YourMigrationName
```

3. **Review the generated migration file**
   - TypeORM will create a migration with the detected changes
   - Verify the SQL is correct

4. **Run the migration:**
```bash
npm run migration:run
```

### Rolling Back Changes

If you need to undo the last migration:

```bash
npm run migration:revert
```

This will execute the `down()` method of the last migration, which:
- Drops tables
- Removes indexes
- Drops foreign keys
- Removes enum types

## ⚠️ Important Notes

1. **Never run migrations manually in production** - Use a deployment pipeline
2. **Always backup your database** before running migrations in production
3. **Test migrations** in a development environment first
4. **Synchronize is disabled** - We're using migrations for all schema changes
5. **UUID extension** - Supabase has `uuid_generate_v4()` enabled by default
6. **Cascade deletes** - Deleting a user will delete their documents and shares
7. **Permission enum** - The enum is created as a PostgreSQL type `permission_enum`

## 🧪 Testing Migrations

After running migrations, you can test the schema:

```bash
# Connect to your Supabase database via psql or SQL editor
# Check if tables exist:
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('users', 'documents', 'document_shares');

# Check indexes:
SELECT indexname FROM pg_indexes 
WHERE tablename IN ('documents', 'document_shares');

# Check foreign keys:
SELECT
    tc.table_name, 
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY';
```

## 📚 Resources

- [TypeORM Migrations Documentation](https://typeorm.io/migrations)
- [NestJS TypeORM Integration](https://docs.nestjs.com/techniques/database)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [Supabase Database](https://supabase.com/docs/guides/database)

## 🌱 Next: Seeding Data

After running migrations, you can populate your database with test data:

```bash
npm run seed:users  # Creates 10 random users
```

See [SEEDING.md](./SEEDING.md) for complete seeding documentation.

---

**Ready to run migrations!** 🎉

Execute `npm run migration:run` once your database credentials are configured.
