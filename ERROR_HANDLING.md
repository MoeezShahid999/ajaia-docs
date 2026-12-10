# Global Error Handling

## Overview

The application uses a global exception filter that catches all errors and returns consistent, structured error responses.

## Error Response Format

All errors return a consistent JSON structure:

```json
{
  "statusCode": 500,
  "message": "Error description",
  "error": "Error Type",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/documents/123"
}
```

## Handled Error Types

### 1. HTTP Exceptions (NestJS Built-in)

All standard NestJS HTTP exceptions are caught and formatted:

- `BadRequestException` (400)
- `UnauthorizedException` (401)
- `ForbiddenException` (403)
- `NotFoundException` (404)
- `ConflictException` (409)
- `InternalServerErrorException` (500)

**Example:**
```typescript
throw new NotFoundException('Document not found');
```

**Response:**
```json
{
  "statusCode": 404,
  "message": "Document not found",
  "error": "Not Found",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/documents/abc123"
}
```

### 2. Database Errors (TypeORM/PostgreSQL)

The filter automatically translates PostgreSQL error codes into user-friendly messages:

| Error Code | Type | Status | User Message |
|------------|------|--------|--------------|
| 23505 | Unique violation | 409 | A record with this information already exists |
| 23503 | Foreign key violation | 400 | Referenced record does not exist |
| 23502 | Not null violation | 400 | Required field is missing |
| 22P02 | Invalid format | 400 | Invalid data format |
| 42P01 | Undefined table | 500 | Database configuration error |

**Example:**
```typescript
// Trying to create duplicate share
await documentShareRepository.save({
  documentId: 'doc1',
  userId: 'user1', // Already exists
  permission: 'viewer'
});
```

**Response:**
```json
{
  "statusCode": 409,
  "message": "A record with this information already exists",
  "error": "Conflict",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/documents/doc1/shares"
}
```

### 3. Validation Errors

Automatic validation using `class-validator` decorators:

**Example:**
```typescript
// Invalid request body
POST /api/documents
{
  "title": "" // Empty title not allowed
}
```

**Response:**
```json
{
  "statusCode": 400,
  "message": [
    "title should not be empty",
    "title must be a string"
  ],
  "error": "Bad Request",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/documents"
}
```

### 4. Custom Exceptions

The application provides custom exception classes for common scenarios:

#### DocumentNotFoundException
```typescript
import { DocumentNotFoundException } from '@/common/exceptions';

throw new DocumentNotFoundException('doc123');
// Message: "Document with ID doc123 not found"
```

#### UserNotFoundException
```typescript
import { UserNotFoundException } from '@/common/exceptions';

throw new UserNotFoundException('user@example.com');
// Message: "User with identifier user@example.com not found"
```

#### UnauthorizedAccessException
```typescript
import { UnauthorizedAccessException } from '@/common/exceptions';

throw new UnauthorizedAccessException('document');
// Message: "You do not have permission to access this document"
```

#### InvalidFileException
```typescript
import { InvalidFileException } from '@/common/exceptions';

throw new InvalidFileException('File size exceeds 5 MB limit');
// Message: "File size exceeds 5 MB limit"
```

## Environment-Specific Behavior

### Development Mode
- Detailed error messages
- Stack traces logged to console
- Database error details visible

### Production Mode
- Generic error messages for 500 errors
- No sensitive information exposed
- Detailed logging to error tracking service (if configured)

## Logging

The global exception filter automatically logs errors:

### Warning Level (4xx errors)
```
WARN [GlobalExceptionFilter] GET /api/documents/invalid-id - 404 Not Found: Document not found
```

### Error Level (5xx errors)
```
ERROR [GlobalExceptionFilter] POST /api/documents - 500 Internal Server Error
Error: Cannot connect to database
    at DatabaseConnection.connect (...)
    ...
```

## Usage Examples

### In Services

```typescript
// documents.service.ts
async getDocument(id: string, userId: string) {
  const document = await this.documentRepository.findOne({
    where: { id },
    relations: { user: true },
  });

  if (!document) {
    throw new DocumentNotFoundException(id);
  }

  if (document.user.id !== userId) {
    throw new UnauthorizedAccessException('document');
  }

  return document;
}
```

### In Controllers

```typescript
// documents.controller.ts
@Post('import')
async importDocument(
  @UploadedFile() file: Express.Multer.File,
  @CurrentUser() user: User,
) {
  if (!file) {
    throw new InvalidFileException('No file provided');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new InvalidFileException('File size exceeds 5 MB limit');
  }

  return this.documentsService.importDocument(file, user.id);
}
```

### Generic Errors

For unexpected errors, the filter will catch them:

```typescript
async someMethod() {
  // Unhandled error
  throw new Error('Something went wrong');
}
```

**Response (Development):**
```json
{
  "statusCode": 500,
  "message": "Something went wrong",
  "error": "Internal Server Error",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/some-endpoint"
}
```

**Response (Production):**
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error",
  "timestamp": "2026-12-11T00:30:45.123Z",
  "path": "/api/some-endpoint"
}
```

## Testing Error Handling

You can test error handling by triggering various scenarios:

1. **404 Not Found**: Access non-existent document
   ```
   GET /api/documents/non-existent-id
   ```

2. **403 Forbidden**: Try to access someone else's document
   ```
   GET /api/documents/{someone-elses-document-id}
   ```

3. **409 Conflict**: Try to create duplicate share
   ```
   POST /api/documents/{id}/shares
   { "email": "already-shared@example.com", "permission": "viewer" }
   ```

4. **400 Bad Request**: Send invalid data
   ```
   POST /api/documents
   { "title": "" }
   ```

## Benefits

✅ **Consistency**: All errors follow the same format  
✅ **Security**: No sensitive information leaked in production  
✅ **Debugging**: Detailed logs for troubleshooting  
✅ **User-Friendly**: Clear error messages for clients  
✅ **Automatic**: No need to wrap every controller method in try-catch  
✅ **Type-Safe**: Custom exceptions are strongly typed  

## Implementation Details

The global exception filter is registered in `main.ts`:

```typescript
app.useGlobalFilters(new GlobalExceptionFilter());
```

This ensures it catches all exceptions across the entire application, including:
- Controller methods
- Service methods
- Guards
- Interceptors
- Pipes
- Middleware

No manual error handling needed in controllers!
