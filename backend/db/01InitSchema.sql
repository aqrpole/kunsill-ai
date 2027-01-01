CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 7-state case lifecycle (PENDING_REVIEW removed; ESCALATE standardized)
CREATE TYPE case_status AS ENUM (
  'NEW',
  'AI_PENDING',
  'AI_SOLUTION',
  'IN_PROGRESS',
  'ESCALATE',
  'RESOLVED',
  'CLOSED'
);

-- 5 active roles (users.role is nullable: NULL = pending approval or suspended)
CREATE TYPE user_role AS ENUM (
  'VIEWER',
  'STAFF',
  'IT_SUPPORT',
  'COUNCIL_ADMIN',
  'SUPER_ADMIN'
);

CREATE TABLE councils (
  code        VARCHAR(3) PRIMARY KEY,
  name        VARCHAR(80) UNIQUE NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Council-segregated departments (id uses {COUNCIL_CODE}-{SHORT_CODE}; UI/DB use id + dept_name)
CREATE TABLE departments (
  id            VARCHAR(32) PRIMARY KEY,
  council_code  VARCHAR(3) REFERENCES councils(code), -- NULL = National / Erutalia
  council_name  VARCHAR(80) NOT NULL DEFAULT 'National',
  dept_name     VARCHAR(120) NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_departments_council_name
  ON departments (COALESCE(council_code, 'NAT'), LOWER(dept_name));

-- Users (UUID PK kept; role & boss_id nullable; last_role protects suspended higher ranks)
CREATE TABLE users (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username         VARCHAR(64) UNIQUE NOT NULL,
  full_name        VARCHAR(120) NOT NULL,
  email            VARCHAR(160) UNIQUE NOT NULL,
  dob              DATE,
  role             user_role DEFAULT NULL,
  last_role        user_role DEFAULT NULL,
  account_status   VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                   CHECK (account_status IN ('PENDING', 'ACTIVE', 'SUSPENDED')),
  council_code     VARCHAR(3) REFERENCES councils(code), -- NULL = National
  council_name     VARCHAR(80) NOT NULL DEFAULT 'National',
  dept_id          VARCHAR(32) REFERENCES departments(id),
  boss_id          UUID REFERENCES users(id),            -- NULL allowed (e.g., top Super Admin / pending user)
  max_claim_limit  INTEGER NOT NULL DEFAULT 5,
  auth_provider    VARCHAR(20) NOT NULL DEFAULT 'LOCAL'
                   CHECK (auth_provider IN ('LOCAL', 'MITA_SSO', 'MITA_ENTRA')),
  external_oid     VARCHAR(120) UNIQUE,
  password_hash    TEXT,
  updated_by       UUID REFERENCES users(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Atomic per-council daily counter for Case IDs (resets per Malta date)
CREATE TABLE daily_counters (
  council_code  VARCHAR(3) NOT NULL REFERENCES councils(code),
  counter_date  CHAR(6) NOT NULL,
  last_seq      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (council_code, counter_date)
);

-- Citizen tickets / requests (aligned with all UI fields)
CREATE TABLE cases (
  id                          VARCHAR(32) PRIMARY KEY,
  council_code                VARCHAR(3) NOT NULL REFERENCES councils(code),
  council                     VARCHAR(80) NOT NULL,
  channel                     VARCHAR(20) NOT NULL,
  citizen_name                VARCHAR(120) NOT NULL DEFAULT 'Anonymous',
  contact                     VARCHAR(160) NOT NULL DEFAULT 'Not provided',
  citizen_email               VARCHAR(160),
  citizen_phone               VARCHAR(25),
  location_text               VARCHAR(200),
  message                     VARCHAR(300) NOT NULL, -- 50 is buffer for "ATT-ERR": attachment error
  language                    VARCHAR(5) NOT NULL DEFAULT 'en',
  language_meta               JSONB NOT NULL DEFAULT '{}'::jsonb,
  external_ref                VARCHAR(160),
  status                      case_status NOT NULL DEFAULT 'NEW',
  claimed_from_status         case_status,
  category                    VARCHAR(40),
  dept_id                     VARCHAR(32) REFERENCES departments(id),
  priority                    VARCHAR(20) CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
  sentiment                   VARCHAR(20) CHECK (sentiment IN ('POSITIVE', 'NEUTRAL', 'NEGATIVE')),
  external_dependency         VARCHAR(120),
  ai_title                    VARCHAR(180),
  ai_summary                  TEXT,
  ai_solution                 TEXT,
  cited_sources               JSONB NOT NULL DEFAULT '[]'::jsonb, -- Dashboard only; strip on public API
  latest_staff_reply          TEXT,
  latest_staff_reply_by       UUID REFERENCES users(id),
  latest_staff_reply_by_name  VARCHAR(120),
  latest_staff_reply_at       TIMESTAMPTZ,
  escalation_count            INTEGER NOT NULL DEFAULT 0,
  previous_round              JSONB,                              -- Collapsed dark-shade banner on re-escalation
  outcome_reason              VARCHAR(40),                        -- COMPLETED | REDIRECTED_AGENCY | DUPLICATE | OUT_OF_SCOPE
  parent_case_id              VARCHAR(32) REFERENCES cases(id),
  assigned_to                 UUID REFERENCES users(id),
  human_overridden            BOOLEAN NOT NULL DEFAULT FALSE,
  retry_count                 INTEGER NOT NULL DEFAULT 0,
  embedding                   vector(768),
  submitted_by                UUID REFERENCES users(id),
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
