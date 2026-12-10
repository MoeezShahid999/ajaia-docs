# Database Schema

## ERD (Entity Relationship Diagram)

```
┌─────────────────────────┐
│        users            │
├─────────────────────────┤
│ id (UUID, PK)          │
│ name (VARCHAR)         │
│ email (VARCHAR, UNIQUE)│
│ created_at (TIMESTAMP) │
│ updated_at (TIMESTAMP) │
└─────────────────────────┘
          │
          │ 1
          │
          │ owner_id (FK)
          ▼ *
┌─────────────────────────┐
│      documents          │
├─────────────────────────┤
│ id (UUID, PK)          │
│ title (VARCHAR)        │
│ content (JSONB)        │
│ owner_id (UUID, FK)    │◄─── INDEX: IDX_DOCUMENT_OWNER_ID
│ created_at (TIMESTAMP) │
│ updated_at (TIMESTAMP) │
└─────────────────────────┘
          │
          │ 1
          │
          │ document_id (FK)
          ▼ *
┌─────────────────────────┐
│   document_shares       │
├─────────────────────────┤
│ id (UUID, PK)          │
│ document_id (UUID, FK) │◄─── INDEX: IDX_DOCUMENT_SHARE_DOCUMENT_ID
│ user_id (UUID, FK)     │◄─── INDEX: IDX_DOCUMENT_SHARE_USER_ID
│ permission (ENUM)      │      ['viewer', 'editor']
│ created_at (TIMESTAMP) │
│ updated_at (TIMESTAMP) │
└─────────────────────────┘
          │
          │ user_id (FK)
          │
          ▼ *
┌─────────────────────────┐
│        users            │
│   (reference back)      │
└─────────────────────────┘
```

## Tables Overview

### **users**
Stores user accounts who can own and access documents.

| Column     | Type      | Constraints | Description              |
|------------|-----------|-------------|--------------------------|
| id         | UUID      | PRIMARY KEY | Unique user identifier   |
| name       | VARCHAR   | NOT NULL    | User's display name      |
| email      | VARCHAR   | UNIQUE, NOT NULL | User's email address |
| created_at | TIMESTAMP | DEFAULT NOW | Account creation time    |
| updated_at | TIMESTAMP | DEFAULT NOW | Last update time         |

### **documents**
Stores collaborative documents with rich text content.

| Column     | Type      | Constraints | Description                    |
|------------|-----------|-------------|--------------------------------|
| id         | UUID      | PRIMARY KEY | Unique document identifier     |
| title      | VARCHAR   | NOT NULL    | Document title                 |
| content    | JSONB     | NOT NULL    | Rich text content (Tiptap JSON)|
| owner_id   | UUID      | FK → users.id | Document owner            |
| created_at | TIMESTAMP | DEFAULT NOW | Document creation time         |
| updated_at | TIMESTAMP | DEFAULT NOW | Last modification time         |

**Indexes:**
- `IDX_DOCUMENT_OWNER_ID` on `owner_id`

**Foreign Keys:**
- `owner_id` references `users(id)` ON DELETE CASCADE

### **document_shares**
Manages document sharing permissions between users.

| Column      | Type            | Constraints | Description                      |
|-------------|-----------------|-------------|----------------------------------|
| id          | UUID            | PRIMARY KEY | Unique share identifier          |
| document_id | UUID            | FK → documents.id | Shared document        |
| user_id     | UUID            | FK → users.id | User with access           |
| permission  | permission_enum | DEFAULT 'viewer' | Access level            |
| created_at  | TIMESTAMP       | DEFAULT NOW | Share creation time              |
| updated_at  | TIMESTAMP       | DEFAULT NOW | Last permission update           |

**Enum Values:**
- `viewer` - Can only view the document
- `editor` - Can view and edit the document

**Indexes:**
- `IDX_DOCUMENT_SHARE_DOCUMENT_ID` on `document_id`
- `IDX_DOCUMENT_SHARE_USER_ID` on `user_id`

**Foreign Keys:**
- `document_id` references `documents(id)` ON DELETE CASCADE
- `user_id` references `users(id)` ON DELETE CASCADE

## Relationships

### User → Documents (One-to-Many)
- A user can own multiple documents
- A document has exactly one owner
- Deleting a user cascades to delete all their owned documents

### User → Document Shares (One-to-Many)
- A user can have multiple document shares (documents shared with them)
- A share belongs to exactly one user
- Deleting a user cascades to delete all shares granted to them

### Document → Document Shares (One-to-Many)
- A document can be shared with multiple users
- A share belongs to exactly one document
- Deleting a document cascades to delete all its shares

## Use Cases

### 1. **Create a New Document**
```sql
-- User creates a new document
INSERT INTO documents (id, title, content, owner_id)
VALUES (
  uuid_generate_v4(),
  'My First Document',
  '{"type":"doc","content":[]}',
  'user-uuid-here'
);
```

### 2. **Share a Document**
```sql
-- Owner shares document with another user as editor
INSERT INTO document_shares (id, document_id, user_id, permission)
VALUES (
  uuid_generate_v4(),
  'document-uuid-here',
  'recipient-user-uuid-here',
  'editor'
);
```

### 3. **Get All Documents a User Can Access**
```sql
-- Get all documents owned by user OR shared with user
SELECT DISTINCT d.*
FROM documents d
LEFT JOIN document_shares ds ON d.id = ds.document_id
WHERE d.owner_id = 'user-uuid-here'
   OR ds.user_id = 'user-uuid-here';
```

### 4. **Check User Permission on Document**
```sql
-- Check if user is owner or has share permission
SELECT 
  CASE
    WHEN d.owner_id = 'user-uuid-here' THEN 'owner'
    WHEN ds.permission IS NOT NULL THEN ds.permission
    ELSE NULL
  END as access_level
FROM documents d
LEFT JOIN document_shares ds 
  ON d.id = ds.document_id 
  AND ds.user_id = 'user-uuid-here'
WHERE d.id = 'document-uuid-here';
```

### 5. **Get All Users with Access to a Document**
```sql
-- Get owner + all users with shares
SELECT u.id, u.name, u.email, 'owner' as permission
FROM users u
JOIN documents d ON u.id = d.owner_id
WHERE d.id = 'document-uuid-here'
UNION
SELECT u.id, u.name, u.email, ds.permission
FROM users u
JOIN document_shares ds ON u.id = ds.user_id
WHERE ds.document_id = 'document-uuid-here';
```

## Index Strategy

All foreign key columns are indexed to optimize:
- **JOIN operations** when fetching related data
- **WHERE clauses** when filtering by relationships
- **CASCADE operations** when deleting parent records

### Query Performance Benefits:

1. **Finding documents by owner:** `IDX_DOCUMENT_OWNER_ID`
2. **Finding shares by document:** `IDX_DOCUMENT_SHARE_DOCUMENT_ID`
3. **Finding shares by user:** `IDX_DOCUMENT_SHARE_USER_ID`

## Cascade Behavior

### Deleting a User:
- ✅ All documents owned by the user are deleted
- ✅ All shares granted to the user are deleted
- ✅ Shares of documents owned by the user are deleted (via document cascade)

### Deleting a Document:
- ✅ All shares of the document are deleted

This ensures referential integrity and prevents orphaned records.

## Content Storage (JSONB)

The `documents.content` column stores Tiptap editor content in JSONB format:

```json
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "Hello World"
        }
      ]
    }
  ]
}
```

**Benefits of JSONB:**
- ✅ Flexible schema for rich text
- ✅ Queryable with PostgreSQL JSON operators
- ✅ Indexable for specific fields if needed
- ✅ Native support in Supabase/PostgreSQL

## Security Considerations

1. **Row Level Security (RLS)** - Should be enabled in Supabase for all tables
2. **Permission checks** - Always verify user has access before read/write
3. **Owner validation** - Only document owner can delete or change ownership
4. **Share validation** - Only document owner can create/modify shares
5. **Email uniqueness** - Enforced at database level

## Next Steps

1. Enable Row Level Security (RLS) policies in Supabase
2. Create API endpoints for CRUD operations
3. Implement real-time collaboration with Supabase Realtime
4. Add full-text search on document content
5. Implement document versioning/history
