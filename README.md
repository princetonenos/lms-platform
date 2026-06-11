# Multi-Tenant LMS Platform

A production-grade, enterprise-level Multi-Tenant Learning Management System (LMS) built with Next.js 15, NestJS, PostgreSQL, and Prisma.

[![CI](https://github.com/YOUR_USERNAME/lms-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/lms-platform/actions/workflows/ci.yml)

**[🚀 Live Demo](https://your-vercel-url.vercel.app)** | **[📚 API Docs](https://your-render-url.onrender.com/docs)** | **[📖 Deploy Guide](./DEPLOY.md)**

## Architecture

- **Frontend**: Next.js 15 + React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: NestJS + TypeScript + Prisma ORM
- **Database**: PostgreSQL 16 with multi-schema design
- **Cache/Queue**: Redis + BullMQ
- **Real-Time**: Socket.IO
- **Auth**: JWT + Refresh Tokens + MFA

## Project Structure

```
learn-online/
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── common/          # Guards, interceptors, filters, decorators
│   │   ├── config/          # Environment configuration
│   │   ├── database/        # Prisma service
│   │   └── modules/         # Feature modules
│   │       ├── auth/        # Authentication
│       │   ├── users/       # User management
│       │   ├── institutions/# Tenant management
│       │   ├── academic/    # Academic structure
│       │   ├── learning/    # Courses & content
│       │   ├── assessment/  # Quizzes & grades
│       │   ├── attendance/  # Attendance tracking
│       │   ├── communication/# Messages & forums
│       │   ├── finance/     # Fees & payments
│       │   ├── notifications/
│       │   ├── analytics/   # Reports & insights
│       │   └── realtime/    # WebSocket gateway
│   └── prisma/
│       └── schema.prisma    # Database schema
│
├── frontend/                # Next.js App
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   ├── components/
│   │   │   └── ui/          # shadcn/ui components
│   │   ├── lib/             # API client, utils
│   │   ├── store/           # Zustand stores
│   │   └── types/           # TypeScript types
│   └── public/
│
└── docs/                    # Architecture & Design docs
    ├── 01-architecture.md
    ├── 02-ui-ux-design.md
    └── 03-database-design.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis 7+

### Backend Setup

```bash
cd backend
npm install

# Set up environment
cp .env.example .env
# Edit .env with your database and Redis URLs

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:deploy

# Seed database
npm run db:seed

# Start development server
npm run start:dev
```

The API will be available at `http://localhost:3001` with Swagger docs at `/docs`.

### Frontend Setup

```bash
cd frontend
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`.

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@lms.local | SuperAdmin123! |
| Institution Admin | admin@demo-school.edu | Admin123! |
| Teacher | teacher@demo-school.edu | Teacher123! |
| Student | student@demo-school.edu | Student123! |
| Parent | parent@demo-school.edu | Parent123! |

## Features Implemented

### Backend
- ✅ Modular NestJS architecture with 11 modules
- ✅ JWT authentication with refresh tokens
- ✅ Role-based access control (RBAC)
- ✅ Multi-tenant middleware with soft deletes
- ✅ Prisma ORM with 10 PostgreSQL schemas
- ✅ Swagger API documentation
- ✅ Socket.IO real-time gateway
- ✅ Comprehensive error handling & logging
- ✅ Password reset & MFA support

### Frontend
- ✅ Next.js 15 App Router
- ✅ TypeScript with strict mode
- ✅ Tailwind CSS + shadcn/ui components
- ✅ Zustand auth store with persistence
- ✅ Axios API client with automatic token refresh
- ✅ Landing page with marketing sections
- ✅ Authentication pages (login, register, forgot/reset password)
- ✅ Dashboard layouts for all 5 portals
- ✅ Responsive sidebar navigation
- ✅ Portal-specific dashboard widgets

### Database
- ✅ 67 Prisma models across 10 schemas
- ✅ 24 PostgreSQL enums
- ✅ Multi-tenant design with `tenant_id`
- ✅ Soft delete pattern
- ✅ Partitioning strategy for high-volume tables
- ✅ Comprehensive indexes and constraints
- ✅ Seed script with demo data

## Next Steps

- **Deployment**: See [`DEPLOY.md`](./DEPLOY.md) for a step-by-step guide to deploy on Vercel + Render + Neon.
- Phase 4: Design System (component documentation & Storybook)
- Phase 7: Advanced Features (AI assistant, analytics engine)
- Phase 8: Security Hardening (automated tests for isolation)
- Phase 9: Testing (unit, integration, E2E)
- Phase 10: Monitoring (logging, alerting, dashboards)

## License

UNLICENSED - Proprietary software
