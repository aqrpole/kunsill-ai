CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Single unified case status enum
CREATE TYPE case_status AS ENUM (
  'NEW',
  'AI_PENDING',
  'AI_SOLUTION',
  'PENDING_REVIEW',
  'IN_PROGRESS',
  'ESCALATED',
  'RESOLVED',
  'CLOSED'
);

CREATE TYPE user_role AS ENUM (
	'citizen',
	'council_staff',
	'councillor',
	'it_support',
	'sys_admin',
	'viewer'
);

CREATE TABLE councils (
  code        VARCHAR(3) PRIMARY KEY,
  name        VARCHAR(80) UNIQUE NOT NULL,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  council_code      VARCHAR(3) REFERENCES councils(code), -- NULL for platform-wide/cross-council roles
  full_name         VARCHAR(120) NOT NULL,
  email             VARCHAR(160) UNIQUE NOT NULL,
  role              user_role NOT NULL,
  is_council_admin  BOOLEAN NOT NULL DEFAULT FALSE,        -- TRUE gives a councillor council-level admin rights
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Atomic per-council daily counter for Case IDs (resets per Malta date)
CREATE TABLE daily_counters (
  council_code  VARCHAR(3) NOT NULL REFERENCES councils(code),
  counter_date  CHAR(6) NOT NULL,
  last_seq      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (council_code, counter_date)
);

CREATE TABLE cases (
  id                   VARCHAR(32) PRIMARY KEY,
  council_code         VARCHAR(3) NOT NULL REFERENCES councils(code),
  council              VARCHAR(80) NOT NULL,
  channel              VARCHAR(20) NOT NULL,
  citizen_name         VARCHAR(120) NOT NULL DEFAULT 'Anonymous',
  contact              VARCHAR(160) NOT NULL DEFAULT 'Not provided',
  message              TEXT NOT NULL,
  language             VARCHAR(5) NOT NULL DEFAULT 'en',
  language_meta        JSONB NOT NULL DEFAULT '{}'::jsonb,
  external_ref         VARCHAR(160),
  status               case_status NOT NULL DEFAULT 'NEW',
  category             VARCHAR(40),
  priority             VARCHAR(20),
  external_dependency  VARCHAR(120),
  ai_summary           TEXT,
  parent_case_id       VARCHAR(32) REFERENCES cases(id),
  assigned_to          UUID REFERENCES users(id),
  human_overridden     BOOLEAN NOT NULL DEFAULT FALSE,
  embedding            vector(768),
  submitted_by         UUID REFERENCES users(id),          -- NULL for anonymous/public submissions
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
