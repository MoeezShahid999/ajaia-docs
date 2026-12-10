# Backend Architecture

## Overview

This backend follows a **clean architecture** pattern with clear separation of concerns across four main modules:

- **Auth** - Authentication and authorization
- **Users** - User management
- **Documents** - Document CRUD operations
- **Sharing** - Document sharing and permissions

## 🏗️ Architecture Pattern

Each module follows a **three-layer architecture**:

```
Module/
├── api/                    # Presentation Layer
│   ├── request/           # Request DTOs (validation, transformation)
│   ├── response/          # Response DTOs (serialization)
│   └── *.controller.ts    # HTTP endpoints, routing
├── domain/                 # Business Logic Layer
│   ├── models/            # Domain models (business entities)
│   └── *.service.ts       # Business logic, orchestration
├── repository/             # Data Access Layer
│   └── *.repository.ts    # Database operations, queries
└── *.module.ts            # Module definition and DI
```

### Layer Responsibilities

#### 🌐 API Layer (Presentation)
- HTTP request/response handling
- Route definitions and HTTP methods
- Request validation (DTOs)
- Response formatting
- Error handling at HTTP level
- Authentication/Authorization decorators

**Example:**
```typescript
@Controller('users')
export class UsersController {
  @Get(':id')
  async getUser(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
```

#### 💼 Domain Layer (Business Logic)
- Core business logic
- Business rules and validation
- Orchestration between repositories
- Complex operations
- Domain models and interfaces

**Example:**
```typescript
@Injectable()
export class UsersService {
  async findById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) throw new NotFoundException();
    return user;
  }
}
```

#### 🗄️ Repository Layer (Data Access)
- Database queries (TypeORM)
- CRUD operations
- Complex queries and joins
- Raw SQL when needed
- Data persistence

**Example:**
```typescript
@Injectable()
export class UsersRepository {
  async findById(id: string) {
    return this.userRepository.findOne({ where: { id } });
  }
}
```

## 📁 Complete Structure

```
backend/src/
├── auth/
│   ├── api/
│   │   ├── request/
│   │   │   └── login.dto.ts
│   │   │   └── register.dto.ts
│   │   ├── response/
│   │   │   └── auth-response.dto.ts
│   │   └── auth.controller.ts
│   ├── domain/
│   │   ├── models/
│   │   │   └── token-payload.model.ts
│   │   └── auth.service.ts
│   ├── repository/
│   │   └── auth.repository.ts
│   └── auth.module.ts
│
├── users/
│   ├── api/
│   │   ├── request/
│   │   │   └── update-user.dto.ts
│   │   ├── response/
│   │   │   └── user-response.dto.ts
│   │   └── users.controller.ts
│   ├── domain/
│   │   ├── models/
│   │   │   └── user-profile.model.ts
│   │   └── users.service.ts
│   ├── repository/
│   │   └── users.repository.ts
│   └── users.module.ts
│
├── documents/
│   ├── api/
│   │   ├── request/
│   │   │   └── create-document.dto.ts
│   │   │   └── update-content.dto.ts
│   │   ├── response/
│   │   │   └── document-response.dto.ts
│   │   └── documents.controller.ts
│   ├── domain/
│   │   ├── models/
│   │   │   └── document-access.model.ts
│   │   └── documents.service.ts
│   ├── repository/
│   │   └── documents.repository.ts
│   └── documents.module.ts
│
├── sharing/
│   ├── api/
│   │   ├── request/
│   │   │   └── share-document.dto.ts
│   │   ├── response/
│   │   │   └── share-response.dto.ts
│   │   └── sharing.controller.ts
│   ├── domain/
│   │   ├── models/
│   │   │   └── permission.model.ts
│   │   └── sharing.service.ts
│   ├── repository/
│   │   └── sharing.repository.ts
│   └── sharing.module.ts
│
├── entities/                # TypeORM entities (shared)
│   ├── user.entity.ts
│   ├── document.entity.ts
│   └── document-share.entity.ts
│
├── config/                  # Configuration
│   ├── typeorm.config.ts
│   └── supabase.config.ts
│
├── migrations/              # Database migrations
├── seeders/                 # Database seeders
└── app.module.ts           # Root module
```

## 🔗 Module Dependencies

```
app.module.ts
  ├── AuthModule
  │     └── (standalone)
  │
  ├── UsersModule
  │     └── TypeOrmModule.forFeature([User])
  │
  ├── DocumentsModule
  │     └── TypeOrmModule.forFeature([Document])
  │
  └── SharingModule
        └── TypeOrmModule.forFeature([DocumentShare])
```

## 📋 Module Descriptions

### 🔐 Auth Module

**Purpose:** Handle authentication and authorization

**Planned Endpoints:**
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Get current user profile

**Responsibilities:**
- User registration and login
- JWT token generation and validation
- Password hashing (bcrypt)
- Session management
- Supabase Auth integration

---

### 👤 Users Module

**Purpose:** Manage user accounts and profiles

**Planned Endpoints:**
- `GET /users` - List all users
- `GET /users/:id` - Get user by ID
- `GET /users/email/:email` - Get user by email
- `PUT /users/:id` - Update user profile
- `DELETE /users/:id` - Delete user account

**Responsibilities:**
- User CRUD operations
- User profile management
- User search and filtering
- User statistics

---

### 📄 Documents Module

**Purpose:** Manage document lifecycle and content

**Planned Endpoints:**
- `POST /documents` - Create new document
- `GET /documents` - List user's documents
- `GET /documents/:id` - Get document by ID
- `PUT /documents/:id` - Update document metadata
- `PATCH /documents/:id/content` - Update document content
- `DELETE /documents/:id` - Delete document
- `GET /documents/:id/collaborators` - List document collaborators

**Responsibilities:**
- Document creation and deletion
- Document content management (Tiptap JSON)
- Document metadata (title, timestamps)
- Access control checks
- Document ownership management

---

### 🤝 Sharing Module

**Purpose:** Manage document sharing and permissions

**Planned Endpoints:**
- `POST /sharing/documents/:documentId/share` - Share document
- `GET /sharing/documents/:documentId/shares` - List document shares
- `PUT /sharing/:shareId/permission` - Update share permission
- `DELETE /sharing/:shareId` - Revoke share
- `GET /sharing/shared-with-me` - Get shared documents

**Responsibilities:**
- Document sharing logic
- Permission management (viewer/editor)
- Share creation and revocation
- Access validation
- Collaboration management

## 🔄 Data Flow Example

### Creating and Sharing a Document

```
1. User creates document:
   POST /documents
   → DocumentsController.create()
   → DocumentsService.create()
   → DocumentsRepository.create()
   → Database INSERT

2. User shares document:
   POST /sharing/documents/:id/share
   → SharingController.shareDocument()
   → SharingService.shareWithUser()
   → DocumentsService.checkOwnership()  # Verify user is owner
   → UsersService.findByEmail()         # Find recipient
   → SharingRepository.create()         # Create share
   → Database INSERT

3. Recipient views document:
   GET /documents/:id
   → DocumentsController.getById()
   → DocumentsService.findById()
   → SharingService.checkAccess()       # Verify permission
   → DocumentsRepository.findById()
   → Database SELECT with joins
```

## 🎯 Design Principles

### 1. **Separation of Concerns**
Each layer has a single, well-defined responsibility:
- Controllers handle HTTP
- Services handle business logic
- Repositories handle data access

### 2. **Dependency Injection**
All dependencies are injected via constructor:
```typescript
constructor(
  private readonly usersService: UsersService,
  private readonly sharingService: SharingService,
) {}
```

### 3. **Single Responsibility**
Each class does one thing well:
- `UsersController` - HTTP endpoints for users
- `UsersService` - Business logic for users
- `UsersRepository` - Database queries for users

### 4. **Dependency Rule**
Dependencies point inward:
- API → Domain → Repository
- Never Repository → Domain
- Domain layer is framework-independent

### 5. **DRY (Don't Repeat Yourself)**
Shared logic is extracted:
- Common entities in `entities/`
- Shared utilities in `common/`
- Reusable guards and decorators

## 🛠️ Development Workflow

### Adding a New Endpoint

1. **Create Request DTO** (`api/request/`)
```typescript
export class CreateDocumentDto {
  @IsString()
  title: string;

  @IsObject()
  content: any;
}
```

2. **Create Response DTO** (`api/response/`)
```typescript
export class DocumentResponseDto {
  id: string;
  title: string;
  owner_id: string;
  created_at: Date;
}
```

3. **Add Controller Method** (`api/*.controller.ts`)
```typescript
@Post()
async create(@Body() dto: CreateDocumentDto) {
  return this.documentsService.create(dto);
}
```

4. **Implement Service Logic** (`domain/*.service.ts`)
```typescript
async create(dto: CreateDocumentDto) {
  return this.documentsRepository.create({
    ...dto,
    owner_id: getCurrentUserId(),
  });
}
```

5. **Add Repository Method** (`repository/*.repository.ts`)
```typescript
async create(data: CreateDocumentData) {
  const document = this.documentRepository.create(data);
  return this.documentRepository.save(document);
}
```

## 🧪 Testing Strategy

### Unit Tests
- Test services with mocked repositories
- Test repositories with in-memory database
- Test DTOs validation

### Integration Tests
- Test controllers with real services
- Test full request/response cycle
- Test database operations

### E2E Tests
- Test complete user workflows
- Test cross-module interactions
- Test authentication flow

## 📦 Module Exports

Each module exports what others might need:

```typescript
@Module({
  // ...
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
```

This allows:
```typescript
// In DocumentsModule
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  // Now can inject UsersService
})
```

## 🚀 Next Steps

1. **Implement DTOs** in `request/` and `response/` folders
2. **Add validation** using `class-validator`
3. **Implement business logic** in services
4. **Add database queries** in repositories
5. **Create guards** for authentication
6. **Add decorators** for authorization
7. **Write tests** for each layer
8. **Add Swagger** documentation
9. **Implement error handling**
10. **Add logging and monitoring**

## 📚 Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [TypeORM Best Practices](https://typeorm.io)
- [DTO Validation](https://github.com/typestack/class-validator)

---

**Architecture is complete and ready for implementation!** 🎉
