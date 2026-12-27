-- Citizen attachments stored in private 'case-attachments' blob container (never RAG-indexed)
CREATE TABLE case_attachments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id         VARCHAR(32) NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  council_code    VARCHAR(3) NOT NULL REFERENCES councils(code),
  media_type      VARCHAR(20) NOT NULL
                  CHECK (media_type IN ('photo', 'voice', 'video', 'location', 'document')),
  blob_container  VARCHAR(63) NOT NULL DEFAULT 'case-attachments',
  blob_name       TEXT NOT NULL,
  file_name       VARCHAR(180),
  short_label     VARCHAR(80),
  mime_type       VARCHAR(100),
  size_bytes      BIGINT,
  geo_lat         DOUBLE PRECISION,
  geo_lng         DOUBLE PRECISION,
  geo_label       VARCHAR(200),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Full immutable audit trail (powers Case History and Audit & Revert)
CREATE TABLE case_history (
  id           BIGSERIAL PRIMARY KEY,
  case_id      VARCHAR(32) NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  council_code VARCHAR(3) NOT NULL REFERENCES councils(code),
  from_status  case_status,
  to_status    case_status NOT NULL,
  actor_type   VARCHAR(20) NOT NULL CHECK (
    actor_type IN (
      'CITIZEN', 'AI', 'VIEWER', 'STAFF',
      'IT_SUPPORT', 'COUNCIL_ADMIN', 'SUPER_ADMIN', 'SYSTEM'
    )
  ),
  actor_id     UUID REFERENCES users(id),
  actor_name   VARCHAR(120) NOT NULL,
  entry_type   VARCHAR(30) NOT NULL CHECK (
    entry_type IN (
      'SUBMISSION',
      'AI_SOLUTION',
      'CLAIM',
      'STAFF_REPLY',
      'FIELD_OVERRIDE',
      'REASSIGN',
      'CITIZEN_ESCALATION',
      'STAFF_ESCALATION',
      'ADMIN_REVERT',
      'STATUS_CHANGE',
      'INTERNAL_NOTE'
    )
  ),
  title        VARCHAR(160),
  message      TEXT,
  is_reverted  BOOLEAN NOT NULL DEFAULT FALSE,
  reverted_by  UUID REFERENCES users(id),
  reverted_at  TIMESTAMPTZ,
  metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for worker pickup, staff queues, attachments, case timeline & Audit & Revert
CREATE INDEX idx_users_council_role ON users (council_code, role, account_status);
CREATE INDEX idx_cases_status_created ON cases (status, created_at ASC);
CREATE INDEX idx_cases_council_status ON cases (council_code, status);
CREATE INDEX idx_cases_assigned_to ON cases (assigned_to) WHERE assigned_to IS NOT NULL;
CREATE INDEX idx_case_attachments_case_id ON case_attachments (case_id);
CREATE INDEX idx_case_history_case_id ON case_history (case_id, created_at ASC);
CREATE INDEX idx_case_history_audit_staff ON case_history (council_code, actor_id, created_at DESC);
