# School/Tuition Institute Management System Backend - Phase 1

This is the backend API for the School/Tuition Institute Management System. It is built using **NestJS (v11+)**, **TypeScript**, **PostgreSQL**, and **Prisma ORM**.

This phase establishes the foundational system architecture, user management, authentication, role-based authorization (RBAC), security controls, rate limiting, and Winston logging.

## Core Features Implemented

1. **Authentication System**:
   - Secure login using bcrypt password validation (12 salt rounds).
   - JWT-based authentication (15-minute Access Token, 7-day Refresh Token).
   - Refresh Token rotation and revocation.
   - Logout endpoint to revoke tokens.
   - Password reset via secure tokens (mock email logs ready for transport integration).
   - Email verification preparation.
2. **Authorization System (RBAC)**:
   - Built-in roles: `ADMIN`, `TEACHER`, `STUDENT`, `PARENT`.
   - Access control via custom `@Roles()` decorator and `RolesGuard`.
   - Admin-only User Management APIs.
3. **User Management**:
   - APIs to Create, Read, Update, Delete, Activate, and Deactivate users.
4. **Security & Validation**:
   - Input validation using `class-validator` and `class-transformer`.
   - Custom password strength validator.
   - HTTP header security using `Helmet`.
   - Rate limiting via `@nestjs/throttler` (protecting Login, Forgot Password, and Refresh endpoints).
   - Standard CORS policy configured.
5. **System Controls**:
   - Standardized API responses for both success and error payloads.
   - Winston logger writing requests, errors, and security events to console and file (`logs/error.log` & `logs/combined.log`).
   - Global Exception Filter formatting all database and HTTP exceptions.
   - API interactive documentation via Swagger at `/api/docs`.

---

## Folder Structure

```text
backend/
│
├── prisma/
│   ├── schema.prisma      # Prisma schema file
│   └── seed.ts            # Database seeding script (Roles & Admin account)
│
├── src/
│   ├── auth/              # JWT & Refresh strategies, Auth controller, and password management
│   ├── users/             # Admin-controlled User CRUD operations
│   ├── common/            # Custom filters, guards, interceptors, and decorators
│   ├── config/            # Typed Config loaders and class-validator env verification
│   ├── prisma/            # Global Prisma Client service
│   ├── mail/              # Mail utility and preparation services
│   ├── logger/            # Winston log service configurations
│   ├── app.module.ts      # Application entry module
│   └── main.ts            # Bootstrapping, CORS, helmet, validation pipes, and Swagger
│
├── test/                  # E2E integration test suites
├── .env.example           # Environment template file
├── docker-compose.yml     # PostgreSQL and App containers setup
├── package.json           # Node configuration and scripts
├── tsconfig.json          # TS compilation options
└── README.md
```

---

## Getting Started

### 1. Prerequisites
- Node.js (v24+ recommended)
- Docker & Docker Compose (optional, for database hosting)
- PostgreSQL (if running database locally)

### 2. Environment Variables Setup
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
Fill in the configuration details inside the `.env` file.

### 3. Running Database (via Docker)
Start the PostgreSQL database container:
```bash
docker-compose up -d db
```

### 4. Database Migrations & Seeding
Run the Prisma migrations to set up schema tables and run the seed script:
```bash
# Apply migrations
npx prisma migrate dev --name init

# Run seed script (Sets up default ADMIN role and admin@school.com / Admin@12345 user)
npx prisma db seed
```

### 5. Running the Application
Start the development server:
```bash
npm run start:dev
```

The server will start on `http://localhost:3001/api/v1`.
The interactive Swagger API docs will be available at `http://localhost:3001/api/docs`.

---

## Running Tests

### Unit Tests
```bash
npm run test
```

### E2E Integration Tests
```bash
npm run test:e2e
```

---

## API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /login` - Login using email and password. Returns access token, refresh token, and user object. (Rate-limited)
- `POST /logout` - Revokes and deletes the current refresh token. (Bearer Token required)
- `POST /refresh` - Generates a new access/refresh token pair. (Rate-limited, Refresh Token required)
- `POST /forgot-password` - Requests password reset link. (Rate-limited)
- `POST /reset-password` - Resets password using valid token.
- `POST /change-password` - Authenticated user password update. (Bearer Token required)
- `GET /verify-email` - Verifies user email using token.
- `POST /resend-verification` - Requests a new email verification token.
- `GET /profile` - Retrieve active user profile data. (Bearer Token required)

### User Management (`/api/v1/users` - Admin Only, Bearer Token required)
- `POST /` - Creates a new user (TEACHER, STUDENT, or PARENT).
- `GET /` - Fetches all registered users.
- `GET /:id` - Fetches a specific user by their numerical ID.
- `PATCH /:id` - Updates details of a user.
- `PATCH /:id/deactivate` - Deactivates user access.
- `PATCH /:id/activate` - Restores/activates user access.
- `DELETE /:id` - Permanently deletes a user from the system.
