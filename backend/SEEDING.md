# Database Seeding Guide

## Overview

Database seeders populate your database with initial or test data. This is useful for:
- Development and testing
- Demo environments
- Setting up initial application state

## 🌱 Available Seeders

### User Seeder
Seeds 10 random users with realistic names and email addresses.

**What it creates:**
- 10 unique users
- Random combinations of first and last names
- Unique email addresses (firstname.lastname###@example.com)
- Automatic timestamps (created_at, updated_at)

## 🚀 Running Seeders

### Prerequisites

1. **Migrations must be run first:**
```bash
npm run migration:run
```

2. **Database connection configured in `.env`:**
```env
DB_HOST=db.your-project.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=postgres
```

### Run User Seeder

```bash
# Seed users
npm run seed:users

# Or use the general seed command (runs all seeders)
npm run seed
```

### Expected Output

```
🌱 Starting user seeding...
✓ Database connection established
📝 Generating 10 random users...
✅ Successfully seeded 10 users:

  1. James Smith (james.smith123@example.com)
  2. Mary Johnson (mary.johnson456@example.com)
  3. John Williams (john.williams789@example.com)
  4. Patricia Brown (patricia.brown234@example.com)
  5. Robert Jones (robert.jones567@example.com)
  6. Jennifer Garcia (jennifer.garcia890@example.com)
  7. Michael Miller (michael.miller345@example.com)
  8. Linda Davis (linda.davis678@example.com)
  9. William Rodriguez (william.rodriguez901@example.com)
  10. Elizabeth Martinez (elizabeth.martinez432@example.com)

🎉 Seeding complete!
```

## 🔄 Re-seeding

The seeder is **idempotent** - it checks if users already exist before seeding:

```
⚠️  Found 10 existing users. Skipping seed.
💡 To re-seed, truncate the users table first.
```

### To Re-seed:

**Option 1: Truncate via SQL**
```sql
-- Connect to Supabase SQL Editor
TRUNCATE TABLE users CASCADE;
```

**Option 2: Revert and Re-run Migrations**
```bash
# Revert all migrations
npm run migration:revert  # Run 3 times for 3 migrations

# Re-run migrations
npm run migration:run

# Seed again
npm run seed:users
```

## 📊 Seeder Data

### Names Pool

**First Names (24):**
James, Mary, John, Patricia, Robert, Jennifer, Michael, Linda, William, Elizabeth, David, Barbara, Richard, Susan, Joseph, Jessica, Thomas, Sarah, Christopher, Karen, Daniel, Nancy, Matthew, Lisa

**Last Names (24):**
Smith, Johnson, Williams, Brown, Jones, Garcia, Miller, Davis, Rodriguez, Martinez, Hernandez, Lopez, Gonzalez, Wilson, Anderson, Thomas, Taylor, Moore, Jackson, Martin, Lee, Thompson, White, Harris

**Email Format:**
`{firstname}.{lastname}{random_number}@example.com`

Example: `james.smith123@example.com`

## 🛠️ Creating Additional Seeders

### Document Seeder Example

Create `src/seeders/document.seeder.ts`:

```typescript
import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';
import { Document } from '../entities/document.entity';

export async function seedDocuments() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const userRepository = AppDataSource.getRepository(User);
  const documentRepository = AppDataSource.getRepository(Document);

  // Get all users
  const users = await userRepository.find();

  if (users.length === 0) {
    console.log('⚠️  No users found. Run user seeder first.');
    return;
  }

  // Create 5 documents per user
  for (const user of users) {
    for (let i = 1; i <= 5; i++) {
      const document = documentRepository.create({
        title: `Document ${i} by ${user.name}`,
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: `This is document ${i} created by ${user.name}`,
                },
              ],
            },
          ],
        },
        owner_id: user.id,
      });

      await documentRepository.save(document);
    }
  }

  console.log(`✅ Seeded ${users.length * 5} documents`);
  await AppDataSource.destroy();
}

if (require.main === module) {
  seedDocuments();
}
```

### Document Share Seeder Example

Create `src/seeders/document-share.seeder.ts`:

```typescript
import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';
import { Document } from '../entities/document.entity';
import { DocumentShare, Permission } from '../entities/document-share.entity';

export async function seedDocumentShares() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  const userRepository = AppDataSource.getRepository(User);
  const documentRepository = AppDataSource.getRepository(Document);
  const shareRepository = AppDataSource.getRepository(DocumentShare);

  const users = await userRepository.find();
  const documents = await documentRepository.find();

  if (users.length < 2 || documents.length === 0) {
    console.log('⚠️  Need at least 2 users and some documents.');
    return;
  }

  let shareCount = 0;

  // Share each document with 2-3 random users
  for (const document of documents) {
    const numShares = Math.floor(Math.random() * 2) + 2; // 2 or 3 shares
    const availableUsers = users.filter(u => u.id !== document.owner_id);

    for (let i = 0; i < Math.min(numShares, availableUsers.length); i++) {
      const randomUser = availableUsers[Math.floor(Math.random() * availableUsers.length)];
      const permission = Math.random() > 0.5 ? Permission.EDITOR : Permission.VIEWER;

      // Check if share already exists
      const existingShare = await shareRepository.findOne({
        where: {
          document_id: document.id,
          user_id: randomUser.id,
        },
      });

      if (!existingShare) {
        const share = shareRepository.create({
          document_id: document.id,
          user_id: randomUser.id,
          permission,
        });

        await shareRepository.save(share);
        shareCount++;
      }

      // Remove user from available pool
      const index = availableUsers.indexOf(randomUser);
      if (index > -1) {
        availableUsers.splice(index, 1);
      }
    }
  }

  console.log(`✅ Seeded ${shareCount} document shares`);
  await AppDataSource.destroy();
}

if (require.main === module) {
  seedDocumentShares();
}
```

### Add to package.json:

```json
{
  "scripts": {
    "seed:documents": "ts-node -r tsconfig-paths/register src/seeders/document.seeder.ts",
    "seed:shares": "ts-node -r tsconfig-paths/register src/seeders/document-share.seeder.ts",
    "seed:all": "npm run seed:users && npm run seed:documents && npm run seed:shares"
  }
}
```

## 🧪 Testing Seeded Data

### View Seeded Users

```sql
-- In Supabase SQL Editor
SELECT id, name, email, created_at 
FROM users 
ORDER BY created_at;
```

### Via API

Once your backend is running, you can query:

```bash
# Example endpoint (you'll need to create this)
curl http://localhost:3001/users
```

## ⚠️ Best Practices

1. **Run migrations first** - Seeders depend on schema being set up
2. **Check for existing data** - Prevent duplicate seeding
3. **Use transactions** - For atomic seeding operations
4. **Environment-specific** - Only seed in development/staging
5. **Document dependencies** - If seeders depend on each other
6. **Reset between tests** - Truncate before re-seeding

## 🔐 Production Considerations

**⚠️ NEVER run seeders in production unless:**
- You're setting up initial required data
- You have explicit backups
- You understand the implications

For production initial data, consider:
- Migration-based seeding
- Manual data import scripts
- Admin panels for data setup

## 📝 Seeder Checklist

Before running seeders:
- [ ] Migrations are up to date (`npm run migration:show`)
- [ ] Database connection is configured (`.env`)
- [ ] You understand what data will be created
- [ ] Existing data won't conflict
- [ ] You're not in production

## 🎯 Common Use Cases

### Development Setup
```bash
npm run migration:run
npm run seed:users
npm run seed:documents
npm run seed:shares
```

### Testing
```bash
# Reset database
npm run migration:revert  # Run 3 times
npm run migration:run

# Seed test data
npm run seed:all
```

### Demo Environment
```bash
# Full setup with realistic data
npm run migration:run
npm run seed:users
# Add more seeders as needed
```

## 📚 Resources

- [TypeORM Documentation](https://typeorm.io)
- [Database Seeding Best Practices](https://en.wikipedia.org/wiki/Database_seeding)

---

**Happy Seeding!** 🌱
