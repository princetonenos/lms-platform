# Phase 1: System Architecture Analysis & Technical Decision Document

## 1. High-Level Architecture

### 1.1 Architectural Pattern: Modular Monolith → Microservices

The system follows a **Modular Monolith** architecture with clear service boundaries that can be extracted into microservices when specific modules hit scaling limits. This approach provides:

- **Development velocity**: Single codebase, shared types, easier refactoring
- **Operational simplicity**: One deploy unit initially
- **Migration path**: Clear module boundaries allow extraction to microservices later

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │  Next.js Web  │  │  Mobile App │  │  Admin Web  │  │  Public Web  │   │
│  │  (Students)   │  │  (Future)   │  │  (Internal) │  │  (Marketing) │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘   │
└─────────┼──────────────────┼──────────────────┼──────────────────┼───────────┘
          │                │                  │                  │
          └────────────────┴──────────────────┴──────────────────┘
                                    │
                          ┌─────────┴─────────┐
                          │   Cloudflare CDN  │
                          │   + WAF + DDoS    │
                          └─────────┬─────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY LAYER                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  NestJS API Gateway                                                    ││
│  │  - Rate Limiting (Redis)                                               ││
│  │  - JWT Validation                                                      ││
│  │  - Tenant Resolution                                                   ││
│  │  - Request Routing                                                     ││
│  │  - API Versioning                                                      ││
│  └────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────────┐
│                          APPLICATION LAYER                                   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │  Auth Module │ │  User Module │ │ Institution  │ │   Learning   │        │
│  │  - JWT/OAuth │ │  - RBAC      │ │   Module     │ │   Module     │        │
│  │  - MFA       │ │  - Profiles  │ │  - Tenancy   │ │  - Courses   │        │
│  │  - Sessions  │ │  - Roles     │ │  - Billing   │ │  - Lessons   │        │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │  Assessment  │ │ Notification │ │   Finance    │ │   Analytics  │        │
│  │   Module     │ │   Module     │ │   Module     │ │   Module     │        │
│  │  - Quizzes   │ │  - Email     │ │  - Fees      │ │  - Reports   │        │
│  │  - Grading   │ │  - SMS       │ │  - Invoices  │ │  - Insights  │        │
│  │  - Rubrics   │ │  - Socket.IO │ │  - Payments  │ │  - Trends    │        │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                        │
│  │   School     │ │ Communication│ │     AI       │                        │
│  │   Mgmt Mod   │ │   Module     │ │   Module     │                        │
│  │  - Classes   │ │  - Chat      │ │  - Assistant │                        │
│  │  - Attendance│ │  - Forums    │ │  - Content   │                        │
│  │  - Timetable │ │  - Announce  │ │  - Analytics │                        │
│  └──────────────┘ └──────────────┘ └──────────────┘                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATA & INFRASTRUCTURE LAYER                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │
│  │  PostgreSQL  │ │    Redis     │ │    BullMQ    │ │     S3       │      │
│  │  (Primary)   │ │   (Cache)    │ │  (Queues)    │ │  (Files)     │      │
│  │  - Multi-ten │ │  - Sessions  │ │  - Jobs      │ │  - Videos    │      │
│  │  - Partition │ │  - Rate Lim  │ │  - Emails    │ │  - Docs      │      │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘      │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐                      │
│  │ Elasticsearch│ │  Prometheus  │ │    Sentry    │                      │
│  │   (Search)   │ │  + Grafana   │ │  (Errors)    │                      │
│  │  (Future)    │ │  (Metrics)   │ │              │                      │
│  └──────────────┘ └──────────────┘ └──────────────┘                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Core Principles

1. **Multi-Tenancy at the Database Layer**: Row-level isolation with `tenant_id` on all tenant-scoped tables
2. **API-First Design**: All functionality exposed via REST APIs; frontend is a consumer
3. **Event-Driven Where Appropriate**: Async processing for notifications, reports, bulk operations
4. **Horizontal Scaling**: Stateless API layer; state lives in Redis/PostgreSQL
5. **Defense in Depth**: Security at every layer (CDN, Gateway, API, Database)

---

## 2. System Modules

| Module | Responsibility | Scale Impact | Extraction Priority |
|--------|---------------|--------------|---------------------|
| **Auth** | Authentication, MFA, sessions, tokens | High (all requests) | Low (needs to be central) |
| **User** | User profiles, roles, permissions | High | Low |
| **Institution** | Tenant management, subscriptions, billing | Medium | Medium |
| **Learning** | Courses, lessons, content, resources | Very High | High |
| **Assessment** | Quizzes, assignments, submissions, grading | Very High | High |
| **School Mgmt** | Classes, attendance, timetables | High | Medium |
| **Notification** | Email, SMS, push, in-app | Very High | High |
| **Finance** | Fees, invoices, payments | Medium | Medium |
| **Communication** | Chat, forums, announcements | Very High | High |
| **Analytics** | Reports, dashboards, AI insights | High | High |
| **AI** | Content generation, tutoring | Medium | Medium |

---

## 3. Services Architecture

### 3.1 API Gateway Pattern

The NestJS application acts as its own gateway. Each request flows through:

1. **Tenant Resolution Middleware**: Extracts `X-Tenant-ID` from header or subdomain, validates subscription status
2. **Authentication Guard**: Validates JWT access token
3. **Authorization Guard**: Checks RBAC permissions against required action
4. **Rate Limiting**: Per-tenant and per-user limits via Redis
5. **Audit Middleware**: Logs request metadata to audit queue

### 3.2 Background Job Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│   API       │────▶│  BullMQ     │────▶│  Worker Process │
│  (Producers)│     │  (Redis)    │     │  (Consumers)    │
└─────────────┘     └─────────────┘     └─────────────────┘
                                              │
                    ┌─────────────────────────┼─────────────────────────┐
                    ▼                         ▼                         ▼
              ┌─────────┐              ┌─────────┐              ┌─────────┐
              │  Email  │              │  Report │              │  Bulk   │
              │  Queue  │              │  Queue  │              │  Op     │
              └─────────┘              └─────────┘              └─────────┘
```

**Queue Design**:
- `email`: Send transactional and bulk emails
- `notifications`: Push notifications, SMS
- `reports`: Long-running report generation
- `exports`: CSV/Excel bulk exports
- `ai-tasks`: AI content generation (rate-limited by provider)
- `imports`: Bulk student/teacher imports
- `media-processing`: Video transcoding, document preview generation

### 3.3 Real-Time Architecture

```
Client ──WebSocket──▶ Socket.IO Gateway ──▶ Redis Adapter ──▶ Other Nodes
                                         
                         │
                         ▼
                  ┌─────────────┐
                  │ Room-based  │
                  │ Broadcasting│
                  │ - tenant:*  │
                  │ - class:*   │
                  │ - user:*    │
                  └─────────────┘
```

**Socket.IO Room Strategy**:
- `tenant:{tenantId}`: Institution-wide announcements
- `class:{classId}`: Classroom-specific updates
- `user:{userId}`: Private notifications
- `role:{role}:{tenantId}`: Role-based broadcasts (e.g., all teachers)

---

## 4. Scalability Strategy

### 4.1 Traffic Projections

| Metric | Year 1 | Year 3 | Year 5 |
|--------|--------|--------|--------|
| Institutions | 50 | 500 | 2,000+ |
| Active Users | 10,000 | 150,000 | 500,000+ |
| Peak RPS | 500 | 5,000 | 20,000+ |
| Database Records | 10M | 200M | 1B+ |
| File Storage | 5 TB | 100 TB | 500 TB+ |

### 4.2 Scaling Dimensions

**Vertical Scaling (First)**:
- Database: RDS/db instance sizing
- API: Container CPU/memory limits

**Horizontal Scaling**:
- API servers: Stateless, behind load balancer
- Read replicas: PostgreSQL read replicas for reporting queries
- Caching layer: Redis Cluster for session/cache distribution

**Data Partitioning**:
- **Time-based partitioning**: `attendance`, `audit_logs`, `activity_logs` partitioned by academic year
- **Tenant-based partitioning (Future)**: When a tenant exceeds 10M rows, dedicated schema or database
- **Archive strategy**: Move records older than 2 academic years to cold storage

### 4.3 Database Scaling Roadmap

| Phase | Trigger | Strategy |
|-------|---------|----------|
| 1 | 0-10M rows | Single PostgreSQL instance, proper indexes |
| 2 | 10M-100M rows | Read replicas, connection pooling (PgBouncer), query optimization |
| 3 | 100M-500M rows | Table partitioning, dedicated read replica for analytics |
| 4 | 500M+ rows | Tenant sharding (big tenants to dedicated databases), CQRS for analytics |

---

## 5. Multi-Tenant Strategy

### 5.1 Model: Shared Database, Shared Schema with Row-Level Security

**Approach**: Single PostgreSQL database, shared schema, `tenant_id` column on every tenant-scoped table.

**Why not schema-per-tenant or database-per-tenant?**

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Shared Schema** | Easy migrations, shared resources, simple backup | Risk of data leakage if queries miss tenant filter | **Chosen** - mitigate with RLS + middleware |
| Schema-per-tenant | Better isolation, easier tenant export | Migration complexity, connection overhead | Rejected - too complex at scale |
| Database-per-tenant | Maximum isolation | Operational nightmare, resource waste | Rejected - not viable for 1000+ tenants |

### 5.2 Tenant Isolation Mechanisms

1. **Application-Level Filtering**: Prisma middleware automatically injects `tenant_id` WHERE clauses
2. **PostgreSQL RLS (Row-Level Security)**: Database policy enforces tenant isolation as safety net
3. **Tenant Context**: AsyncLocalStorage maintains current tenant in request context
4. **Strict Validation**: All queries validated in code review for tenant scoping

### 5.3 Tenant Data Model

```
institution
├── id (UUID)
├── slug (unique subdomain)
├── name
├── subscription_tier (free/basic/premium/enterprise)
├── subscription_status (active/trial/suspended/cancelled)
├── settings (JSONB - customizable features)
├── storage_quota_mb
├── user_quota
├── created_at
└── deleted_at (soft delete)
```

### 5.4 Cross-Tenant Boundaries

**Strictly Forbidden**:
- Any user cannot access data from another tenant
- Queries without tenant_id filters (blocked by RLS)
- Global search across tenants (except Super Admin with explicit context switch)

**Super Admin Exception**:
- Super admins operate in "global context"
- Super admin endpoints are separate from tenant endpoints
- Super admin UI is a separate deployment (or strictly route-guarded)

---

## 6. Database Strategy

### 6.1 PostgreSQL Configuration

**Core Settings**:
- Version: PostgreSQL 16+
- Extensions: `pgcrypto`, `uuid-ossp`, `citext`, `pg_trgm` (search), `pg_stat_statements`
- Connection pooling via PgBouncer (transaction mode)
- WAL archiving for point-in-time recovery
- Automated backups: Continuous + nightly snapshots

### 6.2 Schema Organization

```
public          - Tenants, migrations, shared enums
auth            - Users, credentials, sessions, refresh tokens
core            - Profiles, roles, permissions, institutions
academic        - Years, terms, classes, streams, subjects
learning        - Courses, lessons, modules, resources
assessment      - Assignments, quizzes, questions, submissions, grades
attendance      - Attendance records, schedules
communication   - Messages, forums, announcements
finance         - Fees, invoices, payments, plans
audit           - Activity logs, audit trails
```

### 6.3 Key Indexing Strategy

Every tenant-scoped table gets:
- `PRIMARY KEY (id)`
- `UNIQUE (tenant_id, external_unique_field)` where applicable
- `INDEX (tenant_id, created_at)` for list queries
- `INDEX (tenant_id, user_id)` for user-scoped lookups
- `INDEX (tenant_id, status, updated_at)` for status-based filtering

High-cardinality tables (`attendance`, `submissions`, `activity_logs`) get:
- Partitioning by `academic_year_id` or `created_at` range
- Partial indexes for active records (`WHERE deleted_at IS NULL`)

### 6.4 Soft Deletes

All business entities use soft deletes (`deleted_at` timestamp) to:
- Preserve referential integrity for historical records
- Enable data recovery
- Maintain audit trail consistency

Hard deletes only for GDPR/data purge requests (admin-triggered, async job).

---

## 7. Security Strategy

### 7.1 Authentication Architecture

```
┌─────────────┐     ┌──────────────────────┐     ┌─────────────┐
│   Client    │────▶│   Auth Controller    │────▶│   User DB   │
└─────────────┘     └──────────────────────┘     └─────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌─────────┐  ┌─────────┐  ┌─────────┐
        │  JWT    │  │  MFA    │  │ OAuth   │
        │ Service │  │ Service │  │ Service │
        └─────────┘  └─────────┘  └─────────┘
```

**Token Strategy**:
- **Access Token**: Short-lived JWT (15 minutes), contains `user_id`, `tenant_id`, `roles[]`
- **Refresh Token**: Long-lived opaque token (7-30 days), stored hashed in database, rotatable
- **Token Storage**: HttpOnly cookies for web (with SameSite=Strict), secure storage for mobile
- **Revocation**: Refresh tokens invalidated on logout, password change, or security event

### 7.2 Authorization: RBAC + ABAC

**RBAC (Role-Based)**:
- `super_admin` - Platform administration
- `institution_admin` - School-level administration
- `teacher` - Instruction and grading
- `student` - Learning and submission
- `parent` - Viewing and communication
- `finance_officer` - Fee management
- `support_agent` - Ticket handling

**ABAC (Attribute-Based) Enhancements**:
- A teacher can only grade their own classes
- A parent can only view their linked students
- A student can only access enrolled courses

**Permission Matrix** (stored as structured permissions, not just roles):
```
permission: `resource:action:scope`

Examples:
- `course:read:own` - Read own courses
- `course:write:assigned` - Write to assigned courses
- `grade:write:class` - Write grades for own classes
- `user:read:institution` - Read any user in institution
```

### 7.3 Security Layers

| Layer | Measures |
|-------|----------|
| **Network** | HTTPS only, Cloudflare WAF, IP allowlisting for admin endpoints |
| **Application** | Input validation (Zod), parameterized queries (Prisma), output encoding |
| **Authentication** | bcrypt (passwords), Argon2 (future), MFA via TOTP/SMS, brute-force protection |
| **Authorization** | RBAC guards, resource ownership checks, tenant isolation |
| **File Upload** | Type whitelist, size limits, virus scanning (ClamAV), S3 private buckets |
| **API** | Rate limiting, CORS whitelist, request size limits, timeout enforcement |
| **Database** | RLS policies, encrypted connections, least-privilege DB users |
| **Infrastructure** | Secrets management (no env vars in code), Docker security scanning |

### 7.4 Rate Limiting Tiers

| Tier | Requests/Minute | Scope |
|------|-----------------|-------|
| Public (unauth) | 30 | IP-based |
| Authenticated | 300 | User-based |
| Premium | 1,000 | User-based |
| Enterprise | 5,000 | Institution-based |
| Internal/Super | 10,000 | Service account |

---

## 8. API Strategy

### 8.1 REST API Design

**Base URL**: `https://api.lms-platform.com/v1`

**Standards**:
- JSON:API or standard REST with consistent envelope
- HTTP methods: GET (read), POST (create), PATCH (update), DELETE (remove)
- Status codes: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500
- Pagination: Cursor-based for high-volume lists, offset for small static lists
- Sorting: `?sort=-created_at` (minus for descending)
- Filtering: `?filter[status]=active&filter[role]=teacher`
- Embedding: `?include=profile,classes` (related resources)

**Response Envelope**:
```json
{
  "data": { ... },
  "meta": {
    "page": { "cursor": "abc123", "has_more": true },
    "request_id": "req_12345"
  },
  "links": {
    "self": "...",
    "next": "..."
  }
}
```

**Error Envelope**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ],
    "request_id": "req_12345"
  }
}
```

### 8.2 API Versioning

- URL versioning: `/v1/`, `/v2/`
- Deprecation headers: `Sunset: <date>`
- Minimum 6 months support for old versions after new version release

### 8.3 WebSocket API (Socket.IO)

**Events**:
- `connection` → authenticate with token
- `join:tenant` → subscribe to tenant-wide updates
- `join:class:{id}` → subscribe to class updates
- `message:send` → send chat message
- `notification:read` → mark notification read
- `presence:update` → update online status

---

## 9. Deployment Strategy

### 9.1 Container Architecture

```dockerfile
# Production Dockerfile
# - Multi-stage build
# - Distroless or Alpine final image
# - Non-root user
# - Health check endpoint
```

**Services in Docker Compose (Local) / K8s (Production)**:
- `api`: NestJS application (3+ replicas)
- `web`: Next.js application (3+ replicas)
- `postgres`: PostgreSQL primary
- `redis`: Redis (caching + sessions + BullMQ)
- `worker`: BullMQ worker processes (2+ replicas)
- `nginx`: Reverse proxy / load balancer

### 9.2 Environment Strategy

| Environment | Purpose | Data |
|-------------|---------|------|
| `local` | Developer machines | Seeded fake data |
| `dev` | Feature testing | Staging-like, reset weekly |
| `staging` | Pre-production | Anonymized production snapshot |
| `production` | Live users | Real data, full backups |

### 9.3 CI/CD Pipeline (GitHub Actions)

```
Push/PR ──▶ Lint + Type Check ──▶ Unit Tests ──▶ Build ──▶ Integration Tests
                                                        │
                                    Merge to main ────────┼──▶ Deploy to Staging
                                                        │
                                    Tag release ───────────▶ Deploy to Production
```

**Production Deployment**:
- Blue-green deployment or rolling update with health checks
- Database migrations run as separate job (before app deployment)
- Automated rollback on error rate spike
- Post-deploy smoke tests

### 9.4 Backup & Disaster Recovery

**Backup Strategy**:
- PostgreSQL: Continuous WAL archiving to S3 + daily snapshots
- Redis: RDB snapshots every 6 hours
- S3 Files: Cross-region replication, versioning enabled
- Configuration: Infrastructure as Code (Terraform/Pulumi) in version control

**RPO/RTO Targets**:
- RPO (Recovery Point Objective): < 5 minutes for database, < 1 hour for files
- RTO (Recovery Time Objective): < 30 minutes for API, < 1 hour for full service

---

## 10. Technical Decision Document

### 10.1 Frontend: Next.js 15 + React 19 + TypeScript

**Decision**: Next.js 15 with App Router

**Why**:
- App Router enables Server Components, reducing client-side JavaScript
- Built-in API routes for serverless functions (or BFF pattern)
- Excellent TypeScript support
- Image optimization, font optimization out of the box
- Strong ecosystem (shadcn/ui built for it)

**Alternatives Considered**:
- **Remix**: Good, but Next.js has larger ecosystem, better image/font handling
- **Vue/Nuxt**: Good framework, but team expertise and ecosystem favor React
- **Plain React + Vite**: Misses SSR/SSG benefits critical for SEO and performance

**Future Considerations**:
- Next.js supports React Server Components which will reduce bundle sizes
- Partial Prerendering (PPR) in Next.js 15 enables dynamic content in static pages

### 10.2 UI Framework: Tailwind CSS + shadcn/ui

**Decision**: Tailwind CSS for styling, shadcn/ui for components

**Why**:
- Tailwind enables rapid development without context-switching to CSS files
- shadcn/ui provides accessible, well-designed primitives that are copy-paste (not a dependency)
- Easy to customize and theme for LMS needs
- No runtime CSS-in-JS overhead

**Alternatives Considered**:
- **Material UI**: Too opinionated, harder to customize for unique LMS branding
- **Chakra UI**: Good, but shadcn/ui + Tailwind is more popular and flexible
- **Bootstrap**: Outdated aesthetic, not suitable for modern SaaS

### 10.3 Backend: NestJS + TypeScript

**Decision**: NestJS with TypeScript

**Why**:
- Modular architecture maps perfectly to our module design
- Built-in DI container, guards, interceptors, pipes (perfect for tenant/auth)
- Excellent Prisma integration
- Enterprise-grade patterns (CQRS, microservices, WebSockets) available when needed
- Same language (TypeScript) as frontend enables shared DTOs/types

**Alternatives Considered**:
- **Express/Fastify plain**: Too low-level; we'd rebuild what NestJS provides
- **Django/Rails**: Good frameworks, but TypeScript consistency is valuable
- **Go**: Excellent for performance, but slower development velocity for complex domain
- **Spring Boot**: Heavy, slower startup, not ideal for container density

### 10.4 Database: PostgreSQL

**Decision**: PostgreSQL 16

**Why**:
- Best balance of relational integrity and JSON flexibility
- Excellent full-text search (can defer Elasticsearch initially)
- Row-Level Security for tenant isolation safety net
- Advanced indexing (GIN, GiST, partial)
- JSONB support for flexible institution settings
- Mature, well-supported, great managed options (RDS, Supabase, etc.)

**Alternatives Considered**:
- **MySQL**: Fine, but PostgreSQL has better JSON, RLS, and extensibility
- **MongoDB**: Flexible schema, but transactional integrity and relational data is core to LMS
- **PlanetScale (Vitess)**: Good for scaling, but adds complexity; revisit at 100M+ rows
- **CockroachDB/Yugabyte**: Distributed SQL, interesting for global scale, but overkill initially

**Future Path**:
- Start with single PostgreSQL instance
- Add read replicas at 10M+ rows
- Consider Citus or Yugabyte at 500M+ rows
- Use Elasticsearch alongside PostgreSQL for search when needed

### 10.5 ORM: Prisma

**Decision**: Prisma

**Why**:
- Type-safe database client generated from schema
- Excellent migration system (Prisma Migrate)
- Prisma Client handles connection pooling, query optimization
- Easy to inject tenant middleware
- Good raw query escape hatch when needed

**Alternatives Considered**:
- **TypeORM**: More mature, but less type-safe, migration issues reported
- **Drizzle**: Lightweight, SQL-like, but newer and less ecosystem
- **Kysely**: Query builder, great, but requires more manual work
- **Raw SQL**: Too error-prone at this scale

### 10.6 Cache & Sessions: Redis

**Decision**: Redis (Valkey or KeyDB for open-source alternatives)

**Why**:
- Multi-purpose: sessions, caching, rate limiting, Pub/Sub for Socket.IO
- BullMQ requires Redis
- Sub-millisecond latency
- Supports TTL (perfect for session expiry)

**Usage**:
- Sessions: JWT refresh token metadata, Socket.IO session mapping
- Cache: Query results, user permissions, institution settings
- Rate Limiting: Sliding window counters
- BullMQ: Job queues

### 10.7 Background Jobs: BullMQ

**Decision**: BullMQ with Redis

**Why**:
- Native TypeScript support
- Job priorities, delays, retries, rate limiting
- Job progress tracking, event-based
- Built-in dashboard (bull-board / bullmq-pro)
- Works with NestJS Queue module

**Alternatives Considered**:
- **Bull** (v4): Older, BullMQ is the modern successor
- **Agenda**: MongoDB-based, not suitable
- **PgBoss**: Postgres-based, interesting but less mature
- **Temporal/Cadence**: Workflow engines, too complex for basic jobs

### 10.8 Real-Time: Socket.IO

**Decision**: Socket.IO with Redis Adapter

**Why**:
- Reliable fallback (WebSocket → long-polling)
- Room-based broadcasting perfect for tenant/class isolation
- Middleware support for authentication
- Excellent debugging and monitoring

**Alternatives Considered**:
- **Raw WebSockets**: Too low-level, no fallback, no rooms
- **Server-Sent Events (SSE)**: Good for one-way, but we need bidirectional (chat)
- **Ably/Pusher**: Excellent managed options, but adds cost; can migrate later
- **Centrifugo**: Good self-hosted alternative, but Socket.IO has better NestJS integration

### 10.9 File Storage: S3-Compatible (R2/MinIO/S3)

**Decision**: S3-compatible API with Cloudflare R2 (or AWS S3)

**Why**:
- Cloudflare R2: Zero egress fees, CDN integration
- AWS S3: Industry standard, maximum compatibility
- MinIO: Self-hosted option for on-premise deployments
- Same API means any S3 SDK works

**Storage Strategy**:
- Private buckets for all user content
- Pre-signed URLs for access (time-limited, tenant-scoped)
- File metadata in PostgreSQL (ownership, type, size, virus scan status)
- Separate buckets per environment

### 10.10 Authentication: JWT + Refresh Tokens

**Decision**: JWT access tokens + opaque refresh tokens

**Why**:
- JWTs enable stateless validation (fast, scalable)
- Short-lived access tokens limit breach impact
- Refresh tokens enable "remember me" without long JWT exposure
- Opague refresh tokens allow server-side revocation

**MFA Strategy**:
- TOTP (Google Authenticator, Authy) as primary MFA
- SMS as backup (with rate limiting)
- WebAuthn/FIDO2 for enterprise tiers (future)

### 10.11 Monitoring: Sentry + Prometheus + Grafana

**Decision**: Sentry for errors, Prometheus/Grafana for metrics

**Why**:
- Sentry: Best-in-class error tracking with source maps, user impact
- Prometheus: Time-series metrics, queryable, alerting
- Grafana: Visualization, dashboards, alert management

**Metrics to Track**:
- API response times (p50, p95, p99)
- Error rates by endpoint
- Tenant-level resource usage
- Queue depths and processing times
- Database query performance
- Active WebSocket connections

---

## 11. Expected System Limits & Growth Plan

### 11.1 Single Instance Limits (Initial)

| Resource | Limit | Action at Limit |
|----------|-------|-----------------|
| PostgreSQL | ~10M rows per major table | Read replicas, partitioning |
| API Server | ~1,000 RPS per container | Scale containers |
| Redis | ~100K active sessions | Redis Cluster |
| File Storage | 1 TB per tenant | Quota enforcement, archive old content |
| WebSocket | ~10K connections per node | Scale Socket.IO nodes |

### 11.2 Technology Evolution Path

| Timeline | Infrastructure Evolution |
|----------|-------------------------|
| **MVP** | Docker Compose local, single VPS staging |
| **Launch** | Docker Swarm or K8s, managed PostgreSQL, managed Redis |
| **Growth** | Read replicas, CDN for static assets, dedicated worker nodes |
| **Scale** | PostgreSQL partitioning, Elasticsearch for search, Redis Cluster |
| **Enterprise** | Multi-region, dedicated tenant databases (selective), CQRS |

### 11.3 Cost Projections (Monthly, at Scale)

| Component | Small (50 schools) | Medium (500 schools) | Large (2000+ schools) |
|-----------|-------------------|----------------------|----------------------|
| Compute (API + Web) | $200 | $1,500 | $6,000 |
| PostgreSQL | $150 | $800 | $3,000 |
| Redis | $50 | $300 | $800 |
| Storage (R2/S3) | $100 | $1,000 | $5,000 |
| CDN | $50 | $500 | $2,000 |
| Monitoring | $50 | $200 | $500 |
| **Total** | **~$600** | **~$4,300** | **~$17,300** |

---

## 12. Development Standards

### 12.1 Code Organization

```
backend/
  src/
    common/           - Guards, interceptors, pipes, decorators, filters
    config/           - Environment configuration
    database/         - Prisma schema, seeders
    modules/
      auth/           - Module boundary
      users/
      institutions/
      learning/
      assessment/
      ...
    app.module.ts
    main.ts

frontend/
  src/
    app/              - Next.js App Router
      (dashboard)/    - Dashboard layout group
      (auth)/         - Auth layout group
      (public)/       - Marketing pages
    components/
      ui/             - shadcn/ui primitives
      shared/         - Reusable components
      forms/          - Form-specific components
    lib/
      api/            - API client, React Query hooks
      utils/          - Helpers
    hooks/            - Custom React hooks
    types/            - Shared TypeScript types
```

### 12.2 API Module Structure (NestJS)

```
modules/auth/
  ├── controllers/
  │   └── auth.controller.ts
  ├── services/
  │   ├── auth.service.ts
  │   ├── token.service.ts
  │   └── mfa.service.ts
  ├── guards/
  │   ├── jwt-auth.guard.ts
  │   └── roles.guard.ts
  ├── strategies/
  │   └── jwt.strategy.ts
  ├── dto/
  │   ├── login.dto.ts
  │   └── refresh.dto.ts
  ├── entities/
  │   └── refresh-token.entity.ts
  └── auth.module.ts
```

### 12.3 Key Conventions

1. **Strict TypeScript**: `strict: true`, no `any` without justification
2. **Dependency Injection**: Use NestJS DI; no manual service instantiation
3. **Database Access**: Always through Prisma service; no raw SQL without review
4. **Error Handling**: Custom exception filters, consistent error codes
5. **Logging**: Structured JSON logs (Winston/Pino), correlation IDs
6. **Testing**: Unit tests for services, integration tests for controllers, E2E for critical flows
7. **Documentation**: OpenAPI/Swagger auto-generated from DTOs

---

*Document Version*: 1.0
*Status*: Architecture Plan - Pending Approval
*Next Step*: Upon approval, proceed to Phase 2 (UI/UX Design)
