# Phase 3: Database Design Document

## 1. Design Principles

1. **Multi-Tenancy**: Every tenant-scoped table includes `tenant_id`. PostgreSQL RLS policies enforce isolation.
2. **Soft Deletes**: All business entities use `deleted_at` to preserve referential integrity and audit trails.
3. **UUID Primary Keys**: All tables use `uuid` for primary keys to prevent enumeration attacks and enable distributed ID generation.
4. **Timestamps**: `created_at` and `updated_at` on all tables. `created_by` and `updated_by` for audit context.
5. **JSONB Flexibility**: `settings`, `metadata`, and `config` fields use `JSONB` for extensibility without schema migrations.
6. **Partitioning**: High-volume tables (`attendance`, `submissions`, `activity_logs`) are partitioned by academic year or time range.
7. **Naming**: `snake_case` for all database objects. Table names are plural.
8. **Constraints**: Foreign keys with `ON DELETE RESTRICT` (prevent accidental deletion of referenced data) or `ON DELETE CASCADE` (for join tables and logs only).
9. **Indexes**: Covering indexes for common query patterns. Partial indexes for active records (`WHERE deleted_at IS NULL`).
10. **Enums**: PostgreSQL enums for static value sets with low cardinality. Separate lookup tables for dynamic sets.

---

## 2. Schema Organization

| Schema | Purpose |
|--------|---------|
| `public` | Migrations, enums, shared functions |
| `auth` | Authentication: users, credentials, sessions, refresh tokens, MFA |
| `core` | Tenants, profiles, roles, permissions, institutions |
| `academic` | Academic structure: years, terms, classes, streams, subjects, timetables |
| `learning` | Courses, lessons, modules, resources, enrollments |
| `assessment` | Assignments, quizzes, questions, submissions, grades, rubrics |
| `attendance` | Attendance records, schedules, holidays |
| `communication` | Messages, forums, threads, announcements |
| `finance` | Fee structures, invoices, payments, plans |
| `audit` | Activity logs, audit trails |

---

## 3. Entity-Relationship Diagram (Text)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                                         CORE / AUTH                                          │
│                                                                                              │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐   │
│   │   users      │       │ institutions │       │    roles     │       │ permissions  │   │
│   │──────────────│       │──────────────│       │──────────────│       │──────────────│   │
│   │ id (PK)      │◄──────┤ id (PK)      │       │ id (PK)      │       │ id (PK)      │   │
│   │ email        │       │ slug (UQ)    │       │ tenant_id    │◄─────┤ role_id (FK) │   │
│   │ password_hash│       │ name         │       │ name         │       │ resource     │   │
│   │ status       │       │ status       │       │ description  │       │ action       │   │
│   │ mfa_enabled  │       │ settings     │       │ is_system    │       │ scope        │   │
│   │ created_at   │       │ created_at   │       │ created_at   │       │ created_at   │   │
│   └──────────────┘       └──────────────┘       └──────────────┘       └──────────────┘   │
│          │                                                                                   │
│          │ 1:N                                                                              │
│          ▼                                                                                   │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐                          │
│   │ user_profiles│       │ user_roles   │       │ refresh_tokens│                         │
│   │──────────────│       │──────────────│       │──────────────│                          │
│   │ user_id (FK) │       │ user_id (FK) │       │ user_id (FK) │                          │
│   │ first_name   │       │ role_id (FK) │       │ token_hash   │                          │
│   │ last_name    │       │ tenant_id    │       │ expires_at   │                          │
│   │ avatar_url   │       │ created_at   │       │ created_at   │                          │
│   │ phone        │       └──────────────┘       └──────────────┘                          │
│   │ timezone     │                                                                            │
│   └──────────────┘                                                                            │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                       ACADEMIC                                                │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐      │
│   │academic_years│       │    terms     │       │   classes    │       │   streams    │      │
│   │──────────────│       │──────────────│       │──────────────│       │──────────────│      │
│   │ id (PK)      │◄──────┤ id (PK)      │       │ id (PK)      │◄──────┤ id (PK)      │      │
│   │ tenant_id    │       │ tenant_id    │       │ tenant_id    │       │ tenant_id    │      │
│   │ name         │       │ year_id (FK) │       │ year_id (FK) │       │ class_id (FK)│      │
│   │ start_date   │       │ name         │       │ name         │       │ name         │      │
│   │ end_date     │       │ start_date   │       │ level        │       │ capacity     │      │
│   │ is_current   │       │ end_date     │       │ created_at   │       │ created_at   │      │
│   └──────────────┘       └──────────────┘       └──────────────┘       └──────────────┘      │
│          │                                                                                    │
│          │                                                                                    │
│          ▼                                                                                    │
│   ┌──────────────┐       ┌──────────────┐                                                     │
│   │   subjects   │       │  class_subjects│                                                   │
│   │──────────────│       │──────────────│                                                    │
│   │ id (PK)      │◄──────┤ id (PK)      │                                                    │
│   │ tenant_id    │       │ tenant_id    │                                                    │
│   │ name         │       │ class_id (FK)│                                                    │
│   │ code         │       │ subject_id   │                                                    │
│   │ category     │       │ teacher_id   │                                                    │
│   │ created_at   │       │ created_at   │                                                    │
│   └──────────────┘       └──────────────┘                                                    │
│                                                                                               │
│   ┌──────────────┐                                                                            │
│   │  timetables  │                                                                            │
│   │──────────────│                                                                            │
│   │ id (PK)      │                                                                            │
│   │ tenant_id    │                                                                            │
│   │ year_id (FK) │                                                                            │
│   │ term_id (FK) │                                                                            │
│   │ class_id     │                                                                            │
│   │ stream_id    │                                                                            │
│   │ subject_id   │                                                                            │
│   │ teacher_id   │                                                                            │
│   │ day_of_week  │                                                                            │
│   │ start_time   │                                                                            │
│   │ end_time     │                                                                            │
│   │ room         │                                                                            │
│   └──────────────┘                                                                            │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                       LEARNING                                                │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐      │
│   │   courses    │       │   modules    │       │   lessons    │       │  resources   │      │
│   │──────────────│       │──────────────│       │──────────────│       │──────────────│      │
│   │ id (PK)      │◄──────┤ id (PK)      │◄──────┤ id (PK)      │◄──────┤ id (PK)      │      │
│   │ tenant_id    │       │ tenant_id    │       │ tenant_id    │       │ tenant_id    │      │
│   │ title        │       │ course_id    │       │ module_id    │       │ lesson_id    │      │
│   │ description  │       │ title        │       │ title        │       │ file_name    │      │
│   │ subject_id   │       │ position     │       │ content_type │     │ file_url     │      │
│   │ class_id     │       │ is_published │       │ content      │       │ file_size    │      │
│   │ teacher_id   │       │ created_at   │       │ position     │       │ mime_type    │      │
│   │ status       │       └──────────────┘       │ duration_min │       │ created_at   │      │
│   │ created_at   │                             │ created_at   │       └──────────────┘      │
│   └──────────────┘                             └──────────────┘                             │
│          │                                                                                    │
│          │                                                                                    │
│          ▼                                                                                    │
│   ┌──────────────┐                                                                            │
│   │  enrollments │                                                                            │
│   │──────────────│                                                                            │
│   │ id (PK)      │                                                                            │
│   │ tenant_id    │                                                                            │
│   │ course_id    │                                                                            │
│   │ student_id   │                                                                            │
│   │ status       │                                                                            │
│   │ enrolled_at  │                                                                            │
│   └──────────────┘                                                                            │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                      ASSESSMENT                                               │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐      │
│   │  assignments │       │   quizzes    │       │  questions   │       │ submissions  │      │
│   │──────────────│       │──────────────│       │──────────────│       │──────────────│      │
│   │ id (PK)      │       │ id (PK)      │       │ id (PK)      │       │ id (PK)      │      │
│   │ tenant_id    │       │ tenant_id    │       │ tenant_id    │       │ tenant_id    │      │
│   │ course_id    │       │ course_id    │       │ quiz_id      │◄──────┤ assignment_id│      │
│   │ title        │       │ title        │       │ type         │       │ quiz_id      │      │
│   │ instructions │       │ description  │       │ question     │       │ student_id   │      │
│   │ max_points   │       │ time_limit   │       │ options      │       │ answers      │      │
│   │ due_date     │       │ max_attempts │       │ correct_ans  │       │ score        │      │
│   │ rubric_id    │       │ due_date     │       │ points       │       │ feedback     │      │
│   │ created_at   │       │ created_at   │       │ position     │       │ submitted_at │      │
│   └──────────────┘       └──────────────┘       └──────────────┘       │ status       │      │
│          │                                                             │ graded_by    │      │
│          │                                                             │ graded_at    │      │
│          ▼                                                             └──────────────┘      │
│   ┌──────────────┐       ┌──────────────┐                                                    │
│   │   rubrics    │       │    grades    │                                                    │
│   │──────────────│       │──────────────│                                                    │
│   │ id (PK)      │       │ id (PK)      │                                                    │
│   │ tenant_id    │       │ tenant_id    │                                                    │
│   │ title        │       │ submission_id│                                                    │
│   │ criteria     │       │ student_id   │                                                    │
│   │ levels       │       │ total_score  │                                                    │
│   │ created_at   │       │ percentage   │                                                    │
│   └──────────────┘       │ grade_label  │                                                    │
│                          │ teacher_id   │                                                    │
│                          │ comments     │                                                    │
│                          │ created_at   │                                                    │
│                          └──────────────┘                                                    │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                      ATTENDANCE                                               │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐                                                    │
│   │  attendance  │       │  holidays    │                                                    │
│   │──────────────│       │──────────────│                                                    │
│   │ id (PK)      │       │ id (PK)      │                                                    │
│   │ tenant_id    │       │ tenant_id    │                                                    │
│   │ student_id   │       │ name         │                                                    │
│   │ class_id     │       │ date         │                                                    │
│   │ stream_id    │       │ type         │                                                    │
│   │ date         │       │ created_at   │                                                    │
│   │ status       │       └──────────────┘                                                    │
│   │ marked_by    │                                                                            │
│   │ remark       │                                                                            │
│   └──────────────┘                                                                            │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                     COMMUNICATION                                             │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐                            │
│   │announcements │       │   forums     │       │  messages    │                            │
│   │──────────────│       │──────────────│       │──────────────│                            │
│   │ id (PK)      │       │ id (PK)      │       │ id (PK)      │                            │
│   │ tenant_id    │       │ tenant_id    │       │ tenant_id    │                            │
│   │ title        │       │ name         │       │ sender_id    │                            │
│   │ content      │       │ description  │       │ recipient_id │                            │
│   │ audience     │       │ course_id    │       │ content      │                            │
│   │ priority     │       │ created_by   │       │ is_read      │                            │
│   │ created_by   │       │ created_at   │       │ created_at   │                            │
│   │ published_at │       └──────────────┘       └──────────────┘                            │
│   └──────────────┘                                                                            │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                       FINANCE                                                 │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐       ┌──────────────┐                            │
│   │fee_structures│       │   invoices   │       │   payments   │                            │
│   │──────────────│       │──────────────│       │──────────────│                            │
│   │ id (PK)      │◄──────┤ id (PK)      │◄──────┤ id (PK)      │                            │
│   │ tenant_id    │       │ tenant_id    │       │ tenant_id    │                            │
│   │ name         │       │ student_id   │       │ invoice_id   │                            │
│   │ class_id     │       │ fee_id       │       │ amount       │                            │
│   │ amount       │       │ total_amount │       │ method       │                            │
│   │ frequency    │       │ due_date     │       │ status       │                            │
│   │ is_mandatory │       │ status       │       │ reference    │                            │
│   └──────────────┘       │ paid_amount  │       │ created_at   │                            │
│                          │ created_at   │       └──────────────┘                            │
│                          └──────────────┘                                                     │
│                                                                                               │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│                                       AUDIT                                                   │
│                                                                                               │
│   ┌──────────────┐       ┌──────────────┐                                                    │
│   │activity_logs │       │ audit_trails │                                                    │
│   │──────────────│       │──────────────│                                                    │
│   │ id (PK)      │       │ id (PK)      │                                                    │
│   │ tenant_id    │       │ tenant_id    │                                                    │
│   │ user_id      │       │ user_id      │                                                    │
│   │ action       │       │ action       │                                                    │
│   │ resource     │       │ resource     │                                                    │
│   │ resource_id  │       │ resource_id  │                                                    │
│   │ details      │       │ old_values   │                                                    │
│   │ ip_address   │       │ new_values   │                                                    │
│   │ user_agent   │       │ ip_address   │                                                    │
│   │ created_at   │       │ created_at   │                                                    │
│   └──────────────┘       └──────────────┘                                                    │
│                                                                                               │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Detailed Schema Definition

### 4.1 Enums

```sql
-- Located in public schema

CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending_verification');
CREATE TYPE user_gender AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');
CREATE TYPE institution_status AS ENUM ('active', 'trial', 'suspended', 'cancelled');
CREATE TYPE subscription_tier AS ENUM ('free', 'basic', 'premium', 'enterprise');
CREATE TYPE academic_term_type AS ENUM ('semester', 'trimester', 'quarter', 'custom');
CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late', 'excused', 'half_day');
CREATE TYPE enrollment_status AS ENUM ('enrolled', 'completed', 'dropped', 'transferred');
CREATE TYPE course_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE assignment_status AS ENUM ('draft', 'published', 'closed');
CREATE TYPE submission_status AS ENUM ('not_submitted', 'submitted', 'late', 'graded', 'returned');
CREATE TYPE question_type AS ENUM ('multiple_choice', 'true_false', 'short_answer', 'essay', 'matching', 'fill_blank');
CREATE TYPE notification_type AS ENUM ('announcement', 'assignment', 'grade', 'attendance', 'fee', 'message', 'system');
CREATE TYPE notification_channel AS ENUM ('in_app', 'email', 'sms', 'push');
CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled');
CREATE TYPE payment_method AS ENUM ('cash', 'bank_transfer', 'card', 'mobile_money', 'cheque', 'other');
CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE announcement_priority AS ENUM ('low', 'normal', 'high', 'urgent');
CREATE TYPE announcement_audience AS ENUM ('all', 'teachers', 'students', 'parents', 'class', 'stream');
```

---

### 4.2 Auth Schema

#### `auth.users` (Authentication Identity)

All users across all tenants share a single identity. Tenant association is through `core.user_roles`.

```sql
CREATE TABLE auth.users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           CITEXT NOT NULL,
    password_hash   VARCHAR(255),
    status          user_status NOT NULL DEFAULT 'pending_verification',
    email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,
    mfa_enabled     BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_secret      VARCHAR(255),        -- Encrypted TOTP secret
    mfa_backup_codes VARCHAR(500),       -- JSON array of hashed backup codes
    last_login_at   TIMESTAMPTZ,
    last_login_ip   INET,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    reset_token     VARCHAR(255),
    reset_token_expires_at TIMESTAMPTZ,
    oauth_provider  VARCHAR(50),         -- google, microsoft, etc.
    oauth_id        VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_users_email UNIQUE (email) WHERE deleted_at IS NULL
);

CREATE INDEX idx_users_email ON auth.users(email);
CREATE INDEX idx_users_status ON auth.users(status);
CREATE INDEX idx_users_oauth ON auth.users(oauth_provider, oauth_id) WHERE oauth_provider IS NOT NULL;
CREATE INDEX idx_users_deleted_at ON auth.users(deleted_at) WHERE deleted_at IS NULL;
```

#### `auth.refresh_tokens`

```sql
CREATE TABLE auth.refresh_tokens (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    token_hash      VARCHAR(255) NOT NULL,
    device_info     VARCHAR(500),        -- JSON: {browser, os, device}
    ip_address      INET,
    expires_at      TIMESTAMPTZ NOT NULL,
    revoked_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_refresh_token_hash UNIQUE (token_hash)
);

CREATE INDEX idx_refresh_tokens_user ON auth.refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires ON auth.refresh_tokens(expires_at);
```

---

### 4.3 Core Schema

#### `core.institutions` (Tenant Root)

```sql
CREATE TABLE core.institutions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug                VARCHAR(100) NOT NULL,
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    status              institution_status NOT NULL DEFAULT 'trial',
    subscription_tier   subscription_tier NOT NULL DEFAULT 'free',
    subscription_status VARCHAR(50) NOT NULL DEFAULT 'trial',
    trial_ends_at       TIMESTAMPTZ,
    settings            JSONB NOT NULL DEFAULT '{}',
    -- Settings structure:
    -- {
    --   "timezone": "Africa/Nairobi",
    --   "date_format": "DD/MM/YYYY",
    --   "currency": "KES",
    --   "language": "en",
    --   "grading_system": "percentage",
    --   "attendance_mode": "daily",
    --   "features": {
    --     "ai_assistant": true,
    --     "parent_portal": true,
    --     "finance_module": true
    --   }
    -- }
    branding            JSONB NOT NULL DEFAULT '{}',
    -- {
    --   "primary_color": "#2563EB",
    --   "logo_url": "...",
    --   "favicon_url": "..."
    -- }
    storage_quota_mb    BIGINT NOT NULL DEFAULT 5120,      -- 5GB default
    storage_used_mb     BIGINT NOT NULL DEFAULT 0,
    user_quota          INTEGER NOT NULL DEFAULT 50,         -- Free tier
    max_teachers        INTEGER,
    max_students        INTEGER,
    max_classes         INTEGER,
    billing_email       CITEXT,
    billing_address     JSONB,
    tax_id              VARCHAR(100),
    domain_custom       VARCHAR(255),
    domain_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by          UUID REFERENCES auth.users(id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ,

    CONSTRAINT uq_institutions_slug UNIQUE (slug) WHERE deleted_at IS NULL,
    CONSTRAINT uq_institutions_domain UNIQUE (domain_custom) WHERE domain_custom IS NOT NULL AND deleted_at IS NULL
);

CREATE INDEX idx_institutions_status ON core.institutions(status);
CREATE INDEX idx_institutions_tier ON core.institutions(subscription_tier);
CREATE INDEX idx_institutions_deleted_at ON core.institutions(deleted_at) WHERE deleted_at IS NULL;
```

#### `core.user_profiles`

One profile per user. Contains PII and preferences.

```sql
CREATE TABLE core.user_profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    avatar_url      VARCHAR(500),
    phone           VARCHAR(30),
    gender          user_gender,
    date_of_birth   DATE,
    address         JSONB,
    timezone        VARCHAR(50) NOT NULL DEFAULT 'UTC',
    locale          VARCHAR(10) NOT NULL DEFAULT 'en',
    preferences     JSONB NOT NULL DEFAULT '{}',
    -- {
    --   "theme": "light",
    --   "notifications": {
    --     "email": true,
    --     "sms": false,
    --     "push": true
    --   },
    --   "digest_frequency": "daily"
    -- }
    emergency_contact JSONB,
    bio             TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_profiles_user UNIQUE (user_id)
);

CREATE INDEX idx_profiles_name ON core.user_profiles USING gin(
    to_tsvector('simple', COALESCE(first_name,'') || ' ' || COALESCE(last_name,''))
);
```

#### `core.roles` (RBAC Roles)

System roles are shared across all tenants (`is_system = true`). Institutions can create custom roles.

```sql
CREATE TABLE core.roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID REFERENCES core.institutions(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    is_system       BOOLEAN NOT NULL DEFAULT FALSE,
    system_key      VARCHAR(50),  -- super_admin, institution_admin, teacher, student, parent, finance_officer, support_agent
    permissions     JSONB NOT NULL DEFAULT '[]',
    -- Array of permission strings: ["course:read:own", "grade:write:class", ...]
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_roles_tenant_name UNIQUE (tenant_id, name) WHERE deleted_at IS NULL
);

CREATE INDEX idx_roles_tenant ON core.roles(tenant_id);
CREATE INDEX idx_roles_system ON core.roles(system_key) WHERE is_system = TRUE;
```

**System Roles (Seeded)**:
1. `super_admin` - Platform administration
2. `institution_admin` - Full institution control
3. `teacher` - Instruction and grading
4. `student` - Learning access
5. `parent` - View-only for linked students
6. `finance_officer` - Fee and payment management
7. `support_agent` - Ticket handling

#### `core.user_roles` (User ↔ Role Junction)

Links users to roles within specific tenants.

```sql
CREATE TABLE core.user_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    role_id         UUID NOT NULL REFERENCES core.roles(id) ON DELETE RESTRICT,
    assigned_by     UUID REFERENCES auth.users(id),
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ,
    is_primary      BOOLEAN NOT NULL DEFAULT FALSE,  -- Primary role for the user in this tenant
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_user_tenant_role UNIQUE (user_id, tenant_id, role_id)
);

CREATE INDEX idx_user_roles_user ON core.user_roles(user_id);
CREATE INDEX idx_user_roles_tenant ON core.user_roles(tenant_id);
CREATE INDEX idx_user_roles_lookup ON core.user_roles(user_id, tenant_id);
```

#### `core.invitations`

For inviting users to institutions or linking parents to students.

```sql
CREATE TABLE core.invitations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    email           CITEXT NOT NULL,
    role_id         UUID NOT NULL REFERENCES core.roles(id) ON DELETE RESTRICT,
    invited_by      UUID NOT NULL REFERENCES auth.users(id),
    token           VARCHAR(255) NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    accepted_at     TIMESTAMPTZ,
    accepted_by     UUID REFERENCES auth.users(id),
    metadata        JSONB NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_invitations_token UNIQUE (token)
);

CREATE INDEX idx_invitations_tenant ON core.invitations(tenant_id);
CREATE INDEX idx_invitations_email ON core.invitations(email);
```

---

### 4.4 Academic Schema

#### `academic.academic_years`

```sql
CREATE TABLE academic.academic_years (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    is_current      BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(20) NOT NULL DEFAULT 'active', -- active, archived
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_academic_years_tenant_name UNIQUE (tenant_id, name) WHERE deleted_at IS NULL,
    CONSTRAINT chk_year_dates CHECK (end_date > start_date)
);

CREATE INDEX idx_academic_years_tenant ON academic.academic_years(tenant_id);
CREATE INDEX idx_academic_years_current ON academic.academic_years(tenant_id, is_current) WHERE is_current = TRUE;
```

#### `academic.terms`

```sql
CREATE TABLE academic.terms (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    type            academic_term_type NOT NULL DEFAULT 'semester',
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    is_current      BOOLEAN NOT NULL DEFAULT FALSE,
    weight          NUMERIC(3,2) NOT NULL DEFAULT 1.00,  -- Contribution to final grade
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_terms_year_name UNIQUE (year_id, name) WHERE deleted_at IS NULL,
    CONSTRAINT chk_term_dates CHECK (end_date > start_date)
);

CREATE INDEX idx_terms_year ON academic.terms(year_id);
CREATE INDEX idx_terms_tenant ON academic.terms(tenant_id);
```

#### `academic.classes`

```sql
CREATE TABLE academic.classes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    level           INTEGER,  -- Numeric level for ordering (1, 2, 3...)
    capacity        INTEGER,
    room            VARCHAR(50),
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_classes_tenant_name UNIQUE (tenant_id, name) WHERE deleted_at IS NULL
);

CREATE INDEX idx_classes_tenant ON academic.classes(tenant_id);
CREATE INDEX idx_classes_year ON academic.classes(year_id);
```

#### `academic.streams`

```sql
CREATE TABLE academic.streams (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    capacity        INTEGER,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_streams_class_name UNIQUE (class_id, name) WHERE deleted_at IS NULL
);

CREATE INDEX idx_streams_class ON academic.streams(class_id);
CREATE INDEX idx_streams_tenant ON academic.streams(tenant_id);
```

#### `academic.subjects`

```sql
CREATE TABLE academic.subjects (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    code            VARCHAR(20),
    category        VARCHAR(50),  -- sciences, arts, languages, etc.
    description     TEXT,
    color           VARCHAR(7) DEFAULT '#2563EB',
    icon            VARCHAR(50),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_subjects_tenant_code UNIQUE (tenant_id, code) WHERE deleted_at IS NULL AND code IS NOT NULL
);

CREATE INDEX idx_subjects_tenant ON academic.subjects(tenant_id);
CREATE INDEX idx_subjects_active ON academic.subjects(tenant_id, is_active);
```

#### `academic.class_subjects`

Links subjects to classes with assigned teachers.

```sql
CREATE TABLE academic.class_subjects (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    subject_id      UUID NOT NULL REFERENCES academic.subjects(id) ON DELETE CASCADE,
    teacher_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_optional     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_class_subject_stream UNIQUE (class_id, stream_id, subject_id) WHERE deleted_at IS NULL
);

CREATE INDEX idx_class_subjects_class ON academic.class_subjects(class_id);
CREATE INDEX idx_class_subjects_teacher ON academic.class_subjects(teacher_id);
CREATE INDEX idx_class_subjects_tenant ON academic.class_subjects(tenant_id);
```

#### `academic.timetables`

```sql
CREATE TABLE academic.timetables (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    term_id         UUID REFERENCES academic.terms(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    subject_id      UUID NOT NULL REFERENCES academic.subjects(id) ON DELETE CASCADE,
    teacher_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    day_of_week     SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sunday
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    room            VARCHAR(50),
    is_recurring    BOOLEAN NOT NULL DEFAULT TRUE,
    specific_date   DATE,  -- For non-recurring events
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT chk_timetable_times CHECK (end_time > start_time)
);

CREATE INDEX idx_timetables_class ON academic.timetables(class_id);
CREATE INDEX idx_timetables_teacher ON academic.timetables(teacher_id);
CREATE INDEX idx_timetables_day ON academic.timetables(day_of_week);
CREATE INDEX idx_timetables_tenant ON academic.timetables(tenant_id);
```

#### `academic.holidays`

```sql
CREATE TABLE academic.holidays (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    date            DATE NOT NULL,
    type            VARCHAR(20) NOT NULL DEFAULT 'holiday', -- holiday, event, exam_week, break
    description     TEXT,
    is_recurring    BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_holidays_tenant_date ON academic.holidays(tenant_id, date);
```

---

### 4.5 Learning Schema

#### `learning.courses`

A course is a subject taught to a specific class/stream by a teacher in an academic year.

```sql
CREATE TABLE learning.courses (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    subject_id      UUID NOT NULL REFERENCES academic.subjects(id) ON DELETE CASCADE,
    teacher_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    status          course_status NOT NULL DEFAULT 'draft',
    thumbnail_url   VARCHAR(500),
    syllabus        TEXT,
    prerequisites   JSONB DEFAULT '[]',
    settings        JSONB NOT NULL DEFAULT '{}',
    -- { "allow_self_enroll": false, "completion_rules": [...] }
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_course_class_stream_subject UNIQUE (class_id, stream_id, subject_id, year_id) WHERE deleted_at IS NULL
);

CREATE INDEX idx_courses_teacher ON learning.courses(teacher_id);
CREATE INDEX idx_courses_class ON learning.courses(class_id);
CREATE INDEX idx_courses_tenant_status ON learning.courses(tenant_id, status);
```

#### `learning.enrollments`

```sql
CREATE TABLE learning.enrollments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES learning.courses(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status          enrollment_status NOT NULL DEFAULT 'enrolled',
    enrolled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    enrolled_by     UUID REFERENCES auth.users(id),
    completed_at    TIMESTAMPTZ,
    progress_pct    NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (progress_pct BETWEEN 0 AND 100),
    last_accessed_at TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_enrollment_course_student UNIQUE (course_id, student_id) WHERE deleted_at IS NULL
);

CREATE INDEX idx_enrollments_course ON learning.enrollments(course_id);
CREATE INDEX idx_enrollments_student ON learning.enrollments(student_id);
CREATE INDEX idx_enrollments_tenant ON learning.enrollments(tenant_id);
```

#### `learning.modules`

```sql
CREATE TABLE learning.modules (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES learning.courses(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    position        INTEGER NOT NULL DEFAULT 0,
    is_published    BOOLEAN NOT NULL DEFAULT FALSE,
    prerequisites   JSONB DEFAULT '[]',  -- Array of module IDs
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_modules_course ON learning.modules(course_id);
CREATE INDEX idx_modules_position ON learning.modules(course_id, position);
```

#### `learning.lessons`

```sql
CREATE TABLE learning.lessons (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    module_id       UUID NOT NULL REFERENCES learning.modules(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    content_type    VARCHAR(50) NOT NULL DEFAULT 'text',  -- text, video, document, quiz, external
    content         TEXT,  -- HTML or markdown for text
    content_url     VARCHAR(500),  -- For video/document embeds
    external_url    VARCHAR(500),
    duration_min    INTEGER,
    position        INTEGER NOT NULL DEFAULT 0,
    is_published    BOOLEAN NOT NULL DEFAULT FALSE,
    allow_comments  BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_lessons_module ON learning.lessons(module_id);
CREATE INDEX idx_lessons_position ON learning.lessons(module_id, position);
```

#### `learning.resources`

Files attached to lessons or courses.

```sql
CREATE TABLE learning.resources (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID REFERENCES learning.courses(id) ON DELETE CASCADE,
    module_id       UUID REFERENCES learning.modules(id) ON DELETE CASCADE,
    lesson_id       UUID REFERENCES learning.lessons(id) ON DELETE CASCADE,
    file_name       VARCHAR(255) NOT NULL,
    original_name   VARCHAR(255) NOT NULL,
    file_url        VARCHAR(500) NOT NULL,
    file_size       BIGINT NOT NULL,
    mime_type       VARCHAR(100) NOT NULL,
    checksum        VARCHAR(64),
    virus_scanned   BOOLEAN NOT NULL DEFAULT FALSE,
    scan_status     VARCHAR(20) DEFAULT 'pending', -- pending, clean, infected
    uploaded_by     UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_resources_lesson ON learning.resources(lesson_id);
CREATE INDEX idx_resources_course ON learning.resources(course_id);
CREATE INDEX idx_resources_tenant ON learning.resources(tenant_id);
```

#### `learning.lesson_progress`

Tracks student progress through lessons.

```sql
CREATE TABLE learning.lesson_progress (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    lesson_id       UUID NOT NULL REFERENCES learning.lessons(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status          VARCHAR(20) NOT NULL DEFAULT 'not_started', -- not_started, in_progress, completed
    progress_pct    NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    time_spent_sec  INTEGER NOT NULL DEFAULT 0,
    completed_at    TIMESTAMPTZ,
    last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_lesson_progress UNIQUE (lesson_id, student_id)
);

CREATE INDEX idx_lesson_progress_student ON learning.lesson_progress(student_id);
CREATE INDEX idx_lesson_progress_lesson ON learning.lesson_progress(lesson_id);
```

---

### 4.6 Assessment Schema

#### `learning.assignments`

```sql
CREATE TABLE learning.assignments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES learning.courses(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    instructions    TEXT,
    max_points      NUMERIC(8,2) NOT NULL DEFAULT 100,
    rubric_id       UUID,
    due_date        TIMESTAMPTZ,
    allow_late      BOOLEAN NOT NULL DEFAULT FALSE,
    late_penalty_pct NUMERIC(5,2) DEFAULT 0.00,  -- Percentage deduction
    status          assignment_status NOT NULL DEFAULT 'draft',
    settings        JSONB NOT NULL DEFAULT '{}',
    -- { "allow_multiple_submissions": false, "max_file_size_mb": 50, "allowed_extensions": [".pdf",".doc"] }
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_assignments_course ON learning.assignments(course_id);
CREATE INDEX idx_assignments_due ON learning.assignments(due_date);
CREATE INDEX idx_assignments_tenant_status ON learning.assignments(tenant_id, status);
```

#### `assessment.rubrics`

```sql
CREATE TABLE assessment.rubrics (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    criteria        JSONB NOT NULL,
    -- [
    --   { "name": "Content", "weight": 40, "levels": [
    --     { "score": 4, "label": "Excellent", "description": "..." },
    --     { "score": 3, "label": "Good", "description": "..." }
    --   ]}
    -- ]
    total_points    NUMERIC(8,2) NOT NULL DEFAULT 100,
    is_template     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_rubrics_tenant ON assessment.rubrics(tenant_id);
CREATE INDEX idx_rubrics_template ON assessment.rubrics(is_template) WHERE is_template = TRUE;
```

**Add FK from assignments to rubrics**:
```sql
ALTER TABLE learning.assignments
ADD CONSTRAINT fk_assignments_rubric
FOREIGN KEY (rubric_id) REFERENCES assessment.rubrics(id) ON DELETE SET NULL;
```

#### `assessment.quizzes`

```sql
CREATE TABLE assessment.quizzes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID NOT NULL REFERENCES learning.courses(id) ON DELETE CASCADE,
    lesson_id       UUID REFERENCES learning.lessons(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    instructions    TEXT,
    time_limit_min  INTEGER,  -- NULL = untimed
    max_attempts    INTEGER NOT NULL DEFAULT 1,
    shuffle_questions BOOLEAN NOT NULL DEFAULT FALSE,
    show_correct_answers BOOLEAN NOT NULL DEFAULT FALSE,
    passing_score   NUMERIC(5,2),  -- Percentage
    due_date        TIMESTAMPTZ,
    status          assignment_status NOT NULL DEFAULT 'draft',
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_quizzes_course ON assessment.quizzes(course_id);
CREATE INDEX idx_quizzes_lesson ON assessment.quizzes(lesson_id);
```

#### `assessment.questions`

```sql
CREATE TABLE assessment.questions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    quiz_id         UUID NOT NULL REFERENCES assessment.quizzes(id) ON DELETE CASCADE,
    type            question_type NOT NULL DEFAULT 'multiple_choice',
    question        TEXT NOT NULL,
    options         JSONB,  -- [{ "id": "a", "text": "...", "is_correct": true }, ...]
    correct_answer  TEXT,  -- For short answer/fill blank
    explanation     TEXT,  -- Explanation shown after answering
    points          NUMERIC(6,2) NOT NULL DEFAULT 1,
    position        INTEGER NOT NULL DEFAULT 0,
    media_url       VARCHAR(500),
    settings        JSONB NOT NULL DEFAULT '{}',
    -- { "case_sensitive": false, "tolerance": 0.01 }
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_questions_quiz ON assessment.questions(quiz_id);
CREATE INDEX idx_questions_position ON assessment.questions(quiz_id, position);
```

#### `assessment.submissions`

Unified table for both assignment and quiz submissions.

```sql
CREATE TABLE assessment.submissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    assignment_id   UUID REFERENCES learning.assignments(id) ON DELETE CASCADE,
    quiz_id         UUID REFERENCES assessment.quizzes(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    answers         JSONB,  -- Quiz answers: { "question_id": "selected_option", ... }
    -- Assignment submission includes file references and text content
    text_content    TEXT,
    files           JSONB,  -- [{ "resource_id": "...", "file_name": "..." }]
    score           NUMERIC(8,2),
    percentage      NUMERIC(5,2),
    grade_label     VARCHAR(10),
    feedback        TEXT,
    rubric_scores   JSONB,  -- { "criteria_id": { "score": 3, "comment": "..." } }
    status          submission_status NOT NULL DEFAULT 'not_submitted',
    attempt_number  INTEGER NOT NULL DEFAULT 1,
    submitted_at    TIMESTAMPTZ,
    graded_by       UUID REFERENCES auth.users(id),
    graded_at       TIMESTAMPTZ,
    is_late         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT chk_submission_target CHECK (
        (assignment_id IS NOT NULL AND quiz_id IS NULL) OR
        (assignment_id IS NULL AND quiz_id IS NOT NULL)
    )
);

-- Partition by academic year via trigger or application logic
CREATE INDEX idx_submissions_assignment ON assessment.submissions(assignment_id);
CREATE INDEX idx_submissions_quiz ON assessment.submissions(quiz_id);
CREATE INDEX idx_submissions_student ON assessment.submissions(student_id);
CREATE INDEX idx_submissions_status ON assessment.submissions(status);
CREATE INDEX idx_submissions_tenant_created ON assessment.submissions(tenant_id, created_at);
```

#### `assessment.grades`

Aggregated grade records (report card entries).

```sql
CREATE TABLE assessment.grades (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    term_id         UUID REFERENCES academic.terms(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    subject_id      UUID NOT NULL REFERENCES academic.subjects(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    course_id       UUID REFERENCES learning.courses(id) ON DELETE CASCADE,
    total_score     NUMERIC(8,2),
    max_score       NUMERIC(8,2) NOT NULL DEFAULT 100,
    percentage      NUMERIC(5,2),
    grade_label     VARCHAR(10),
    teacher_id      UUID REFERENCES auth.users(id),
    comments        TEXT,
    is_final        BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_grades_student_term_subject UNIQUE (student_id, term_id, subject_id) WHERE deleted_at IS NULL
);

CREATE INDEX idx_grades_student ON assessment.grades(student_id);
CREATE INDEX idx_grades_class ON assessment.grades(class_id);
CREATE INDEX idx_grades_term ON assessment.grades(term_id);
CREATE INDEX idx_grades_tenant ON assessment.grades(tenant_id);
```

---

### 4.7 Attendance Schema

#### `attendance.attendance`

Partitioned by academic year for performance at scale.

```sql
CREATE TABLE attendance.attendance (
    id              UUID,
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date            DATE NOT NULL,
    status          attendance_status NOT NULL DEFAULT 'present',
    marked_by       UUID NOT NULL REFERENCES auth.users(id),
    marked_via      VARCHAR(20) NOT NULL DEFAULT 'manual', -- manual, biometric, rfid, app
    remark          VARCHAR(255),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (id, year_id)  -- Partition key must be part of PK
) PARTITION BY LIST (year_id);

-- Indexes created on each partition
CREATE INDEX idx_attendance_student_date ON attendance.attendance(student_id, date);
CREATE INDEX idx_attendance_class_date ON attendance.attendance(class_id, date);
CREATE INDEX idx_attendance_tenant ON attendance.attendance(tenant_id);

-- Dynamic partition creation handled by application or event trigger
```

#### `attendance.attendance_summaries`

Pre-aggregated attendance stats to avoid expensive real-time calculations.

```sql
CREATE TABLE attendance.attendance_summaries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    term_id         UUID REFERENCES academic.terms(id) ON DELETE CASCADE,
    class_id        UUID NOT NULL REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    total_days      INTEGER NOT NULL DEFAULT 0,
    present_days    INTEGER NOT NULL DEFAULT 0,
    absent_days     INTEGER NOT NULL DEFAULT 0,
    late_days       INTEGER NOT NULL DEFAULT 0,
    excused_days    INTEGER NOT NULL DEFAULT 0,
    attendance_pct  NUMERIC(5,2),
    last_calculated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_attendance_summary UNIQUE (student_id, term_id) WHERE term_id IS NOT NULL
);

CREATE INDEX idx_attendance_summaries_student ON attendance.attendance_summaries(student_id);
CREATE INDEX idx_attendance_summaries_class ON attendance.attendance_summaries(class_id);
```

---

### 4.8 Communication Schema

#### `communication.announcements`

```sql
CREATE TABLE communication.announcements (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    content         TEXT NOT NULL,
    audience_type   announcement_audience NOT NULL DEFAULT 'all',
    audience_ids    JSONB DEFAULT '[]',  -- Specific class/stream/user IDs when audience is targeted
    priority        announcement_priority NOT NULL DEFAULT 'normal',
    is_pinned       BOOLEAN NOT NULL DEFAULT FALSE,
    published_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ,
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_announcements_tenant ON communication.announcements(tenant_id);
CREATE INDEX idx_announcements_pinned ON communication.announcements(tenant_id, is_pinned) WHERE is_pinned = TRUE;
CREATE INDEX idx_announcements_dates ON communication.announcements(published_at, expires_at);
```

#### `communication.announcement_reads`

```sql
CREATE TABLE communication.announcement_reads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    announcement_id UUID NOT NULL REFERENCES communication.announcements(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    read_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_announcement_read UNIQUE (announcement_id, user_id)
);

CREATE INDEX idx_announcement_reads_user ON communication.announcement_reads(user_id);
```

#### `communication.forums`

```sql
CREATE TABLE communication.forums (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    course_id       UUID REFERENCES learning.courses(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    is_public       BOOLEAN NOT NULL DEFAULT TRUE,
    allow_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_forums_course ON communication.forums(course_id);
CREATE INDEX idx_forums_tenant ON communication.forums(tenant_id);
```

#### `communication.forum_threads`

```sql
CREATE TABLE communication.forum_threads (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    forum_id        UUID NOT NULL REFERENCES communication.forums(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    content         TEXT NOT NULL,
    is_pinned       BOOLEAN NOT NULL DEFAULT FALSE,
    is_locked       BOOLEAN NOT NULL DEFAULT FALSE,
    view_count      INTEGER NOT NULL DEFAULT 0,
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_threads_forum ON communication.forum_threads(forum_id);
CREATE INDEX idx_threads_created ON communication.forum_threads(created_at);
```

#### `communication.forum_replies`

```sql
CREATE TABLE communication.forum_replies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    thread_id       UUID NOT NULL REFERENCES communication.forum_threads(id) ON DELETE CASCADE,
    parent_id       UUID REFERENCES communication.forum_replies(id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    is_solution     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID NOT NULL REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_replies_thread ON communication.forum_replies(thread_id);
CREATE INDEX idx_replies_parent ON communication.forum_replies(parent_id);
```

#### `communication.messages`

```sql
CREATE TABLE communication.messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    sender_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    recipient_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,  -- NULL = group message
    thread_id       UUID,  -- For grouping conversations
    subject         VARCHAR(255),
    content         TEXT NOT NULL,
    content_type    VARCHAR(20) NOT NULL DEFAULT 'text',  -- text, html, markdown
    attachments     JSONB DEFAULT '[]',
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_messages_sender ON communication.messages(sender_id);
CREATE INDEX idx_messages_recipient ON communication.messages(recipient_id);
CREATE INDEX idx_messages_thread ON communication.messages(thread_id);
CREATE INDEX idx_messages_created ON communication.messages(created_at);
```

---

### 4.9 Finance Schema

#### `finance.fee_structures`

```sql
CREATE TABLE finance.fee_structures (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    year_id         UUID NOT NULL REFERENCES academic.academic_years(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    description     TEXT,
    class_id        UUID REFERENCES academic.classes(id) ON DELETE CASCADE,
    stream_id       UUID REFERENCES academic.streams(id) ON DELETE CASCADE,
    amount          NUMERIC(12,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'USD',
    frequency       VARCHAR(20) NOT NULL DEFAULT 'one_time',  -- one_time, monthly, termly, yearly
    due_day         INTEGER,  -- Day of month for recurring
    is_mandatory    BOOLEAN NOT NULL DEFAULT TRUE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_fee_structures_tenant ON finance.fee_structures(tenant_id);
CREATE INDEX idx_fee_structures_class ON finance.fee_structures(class_id);
```

#### `finance.invoices`

```sql
CREATE TABLE finance.invoices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fee_id          UUID REFERENCES finance.fee_structures(id),
    invoice_number  VARCHAR(100) NOT NULL,
    total_amount    NUMERIC(12,2) NOT NULL,
    paid_amount     NUMERIC(12,2) NOT NULL DEFAULT 0,
    balance         NUMERIC(12,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'USD',
    due_date        DATE NOT NULL,
    status          invoice_status NOT NULL DEFAULT 'draft',
    line_items      JSONB NOT NULL,
    -- [{ "description": "Term 1 Tuition", "amount": 500, "fee_id": "..." }]
    notes           TEXT,
    sent_at         TIMESTAMPTZ,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,

    CONSTRAINT uq_invoices_number UNIQUE (tenant_id, invoice_number) WHERE deleted_at IS NULL
);

CREATE INDEX idx_invoices_student ON finance.invoices(student_id);
CREATE INDEX idx_invoices_status ON finance.invoices(status);
CREATE INDEX idx_invoices_due ON finance.invoices(due_date);
CREATE INDEX idx_invoices_tenant ON finance.invoices(tenant_id);
```

#### `finance.payments`

```sql
CREATE TABLE finance.payments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES core.institutions(id) ON DELETE CASCADE,
    invoice_id      UUID REFERENCES finance.invoices(id) ON DELETE SET NULL,
    student_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount          NUMERIC(12,2) NOT NULL,
    currency        VARCHAR(3) NOT NULL DEFAULT 'USD',
    method          payment_method NOT NULL,
    status          payment_status NOT NULL DEFAULT 'pending',
    reference       VARCHAR(255),
    transaction_id  VARCHAR(255),  -- External gateway ID
    gateway_response JSONB,
    notes           TEXT,
    paid_at         TIMESTAMPTZ,
    created_by      UUID REFERENCES auth.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_payments_invoice ON finance.payments(invoice_id);
CREATE INDEX idx_payments_student ON finance.payments(student_id);
CREATE INDEX idx_payments_status ON finance.payments(status);
CREATE INDEX idx_payments_tenant ON finance.payments(tenant_id);
```

---

### 4.10 Audit Schema

#### `audit.activity_logs`

Lightweight log of user actions. Partitioned by month for scale.

```sql
CREATE TABLE audit.activity_logs (
    id              BIGSERIAL,
    tenant_id       UUID REFERENCES core.institutions(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES auth.users(id),
    action          VARCHAR(50) NOT NULL,  -- create, update, delete, login, logout, view
    resource        VARCHAR(50) NOT NULL,  -- table name or resource type
    resource_id     UUID,
    details         JSONB,  -- { "field": "status", "old": "draft", "new": "published" }
    ip_address      INET,
    user_agent      VARCHAR(500),
    request_id      VARCHAR(100),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_activity_logs_tenant ON audit.activity_logs(tenant_id);
CREATE INDEX idx_activity_logs_user ON audit.activity_logs(user_id);
CREATE INDEX idx_activity_logs_resource ON audit.activity_logs(resource, resource_id);
CREATE INDEX idx_activity_logs_action ON audit.activity_logs(action);
```

#### `audit.audit_trails`

Detailed audit with before/after values for compliance.

```sql
CREATE TABLE audit.audit_trails (
    id              BIGSERIAL,
    tenant_id       UUID REFERENCES core.institutions(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES auth.users(id),
    action          VARCHAR(50) NOT NULL,
    resource        VARCHAR(50) NOT NULL,
    resource_id     UUID,
    old_values      JSONB,
    new_values      JSONB,
    diff            JSONB,  -- Computed diff
    ip_address      INET,
    user_agent      VARCHAR(500),
    request_id      VARCHAR(100),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_audit_trails_tenant ON audit.audit_trails(tenant_id);
CREATE INDEX idx_audit_trails_user ON audit.audit_trails(user_id);
CREATE INDEX idx_audit_trails_resource ON audit.audit_trails(resource, resource_id);
```

---

## 5. Row-Level Security (RLS) Policies

### 5.1 Enable RLS on All Tenant-Scoped Tables

```sql
-- Example for core.institutions
ALTER TABLE core.institutions ENABLE ROW LEVEL SECURITY;

-- Super admin can see all
CREATE POLICY institutions_super_admin ON core.institutions
    FOR ALL
    TO application_role
    USING (true)
    WITH CHECK (true);

-- Institution users can only see their own tenant
CREATE POLICY institutions_tenant_isolation ON core.institutions
    FOR ALL
    TO application_role
    USING (id = current_setting('app.current_tenant_id')::UUID)
    WITH CHECK (id = current_setting('app.current_tenant_id')::UUID);
```

### 5.2 Application-Level Tenant Enforcement

Since RLS has performance overhead and complexity, the primary isolation mechanism is **application-level** with Prisma middleware. RLS serves as a **safety net** for:

- Direct database connections (reporting tools)
- Application bugs that miss tenant filters
- Admin queries that need tenant safety

**Application Middleware Pattern**:
```typescript
// Prisma middleware injects tenant_id on every query
prisma.$use(async (params, next) => {
  if (params.model && isTenantScoped(params.model)) {
    const tenantId = getCurrentTenantId();
    if (tenantId) {
      params.args.where = { ...params.args.where, tenant_id: tenantId };
    }
  }
  return next(params);
});
```

---

## 6. Partitioning Strategy

### 6.1 Tables Requiring Partitioning

| Table | Partition Key | Strategy | Trigger |
|-------|---------------|----------|---------|
| `attendance.attendance` | `year_id` | LIST | New academic year |
| `audit.activity_logs` | `created_at` | RANGE (monthly) | Time-based |
| `audit.audit_trails` | `created_at` | RANGE (monthly) | Time-based |
| `assessment.submissions` | `created_at` | RANGE (academic year) | Application-managed |

### 6.2 Partition Management

```sql
-- Automated partition creation for activity_logs (monthly)
CREATE OR REPLACE FUNCTION audit.create_activity_log_partition()
RETURNS TRIGGER AS $$
DECLARE
    partition_date DATE;
    partition_name TEXT;
    start_date DATE;
    end_date DATE;
BEGIN
    partition_date := DATE_TRUNC('month', NEW.created_at);
    partition_name := 'activity_logs_' || TO_CHAR(partition_date, 'YYYY_MM');
    start_date := partition_date;
    end_date := partition_date + INTERVAL '1 month';

    IF NOT EXISTS (
        SELECT 1 FROM pg_tables
        WHERE schemaname = 'audit' AND tablename = partition_name
    ) THEN
        EXECUTE format(
            'CREATE TABLE audit.%I PARTITION OF audit.activity_logs
             FOR VALUES FROM (%L) TO (%L)',
            partition_name, start_date, end_date
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 7. Indexing Summary

### 7.1 Composite Index Patterns

Every tenant-scoped table should have:
1. `INDEX (tenant_id)` - Isolation
2. `INDEX (tenant_id, deleted_at) WHERE deleted_at IS NULL` - Active record filtering
3. `INDEX (tenant_id, created_at DESC)` - Recent record queries
4. Foreign key indexes on all relationship columns

### 7.2 GIN Indexes (JSONB / Full Text)

```sql
-- Settings search
CREATE INDEX idx_institutions_settings ON core.institutions USING GIN (settings);

-- Full-text search on courses
CREATE INDEX idx_courses_search ON learning.courses USING GIN (
    to_tsvector('english', COALESCE(title,'') || ' ' || COALESCE(description,''))
);
```

### 7.3 Partial Indexes

```sql
-- Only index active enrollments
CREATE INDEX idx_enrollments_active ON learning.enrollments(student_id, course_id)
WHERE status = 'enrolled' AND deleted_at IS NULL;

-- Only index published courses
CREATE INDEX idx_courses_published ON learning.courses(class_id, subject_id)
WHERE status = 'published' AND deleted_at IS NULL;
```

---

## 8. Constraints Summary

### 8.1 Unique Constraints

| Table | Columns | Condition |
|-------|---------|-----------|
| `auth.users` | `email` | `deleted_at IS NULL` |
| `core.institutions` | `slug` | `deleted_at IS NULL` |
| `core.roles` | `tenant_id, name` | `deleted_at IS NULL` |
| `core.user_roles` | `user_id, tenant_id, role_id` | - |
| `academic.academic_years` | `tenant_id, name` | `deleted_at IS NULL` |
| `academic.terms` | `year_id, name` | `deleted_at IS NULL` |
| `academic.classes` | `tenant_id, name` | `deleted_at IS NULL` |
| `academic.streams` | `class_id, name` | `deleted_at IS NULL` |
| `academic.class_subjects` | `class_id, stream_id, subject_id` | `deleted_at IS NULL` |
| `learning.courses` | `class_id, stream_id, subject_id, year_id` | `deleted_at IS NULL` |
| `learning.enrollments` | `course_id, student_id` | `deleted_at IS NULL` |
| `learning.lesson_progress` | `lesson_id, student_id` | - |
| `assessment.grades` | `student_id, term_id, subject_id` | `deleted_at IS NULL` |
| `finance.invoices` | `tenant_id, invoice_number` | `deleted_at IS NULL` |

### 8.2 Check Constraints

| Table | Constraint | Rule |
|-------|-----------|------|
| `academic.academic_years` | `chk_year_dates` | `end_date > start_date` |
| `academic.terms` | `chk_term_dates` | `end_date > start_date` |
| `academic.timetables` | `chk_timetable_times` | `end_time > start_time` |
| `learning.enrollments` | - | `progress_pct BETWEEN 0 AND 100` |
| `assessment.submissions` | `chk_submission_target` | Exactly one of assignment_id/quiz_id |

---

## 9. Seeding Strategy

### 9.1 System Seeds (Required for any new database)

1. **System Roles**: Create all 7 system roles with default permissions
2. **Super Admin User**: Create initial super admin account
3. **Super Admin Role Assignment**: Link super admin to `super_admin` role

### 9.2 Institution Onboarding Seeds

When a new institution is created:
1. Create institution record
2. Create default roles for the institution (or reuse system roles)
3. Create default academic year
4. Create default terms based on selected type
5. Assign admin user to `institution_admin` role

---

## 10. Data Retention & Archival

### 10.1 Automatic Archival Rules

| Data Type | Live Duration | Archive Action |
|-----------|---------------|----------------|
| Activity Logs | 12 months | Move to cold storage (S3 Parquet) |
| Audit Trails | 7 years | Regulatory requirement, keep in DB |
| Attendance | 2 academic years | Partition detach to archive table |
| Submissions | 2 academic years | Soft delete + archive |
| Messages | 2 years | Soft delete |
| Invoices/Payments | 7 years | Keep in DB (financial records) |

### 10.2 GDPR Compliance

- `deleted_at` soft delete for user-initiated deletion
- Hard delete (anonymization) for GDPR data erasure requests:
  - Scramble PII in `auth.users` and `core.user_profiles`
  - Remove from `auth.refresh_tokens`
  - Anonymize `created_by` references in all tables
  - Retain academic records with anonymized student_id reference

---

*Document Version*: 1.0
*Status*: Database Design - Pending Approval
*Next Step*: Upon approval, proceed to Phase 4 (Design System Implementation)
