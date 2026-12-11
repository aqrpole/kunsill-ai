-- Full immutable audit trail: who changed status, when, and what message/solution/feedback was added
CREATE TABLE case_history (
  id           BIGSERIAL PRIMARY KEY,
  case_id      VARCHAR(32) NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  from_status  case_status,
  to_status    case_status NOT NULL,
  actor_type   VARCHAR(20) NOT NULL CHECK (
    actor_type IN ('CITIZEN', 'AI', 'STAFF', 'COUNCILLOR', 'IT_SUPPORT', 'ADMIN', 'SYSTEM')
  ),
  actor_id     UUID REFERENCES users(id),
  actor_name   VARCHAR(120) NOT NULL,
  entry_type   VARCHAR(30) NOT NULL CHECK (
    entry_type IN (
      'SUBMISSION',
      'AI_SOLUTION',
      'CITIZEN_FEEDBACK',
      'STATUS_CHANGE',
      'INTERNAL_NOTE',
      'ESCALATION'
    )
  ),
  message      TEXT,
  metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for background worker pickup, Staff Inbox filters, and case timeline lookups
CREATE INDEX idx_cases_status_created ON cases (status, created_at ASC);
CREATE INDEX idx_cases_council_status ON cases (council_code, status);
CREATE INDEX idx_case_history_case_id ON case_history (case_id, created_at ASC);

-- Seed the 4 pilot Local Councils
INSERT INTO councils (code, name) VALUES
  ('SLU', 'Santa Lucija'),
  ('DIN', 'Dingli'),
  ('SWQ', 'Swieqi'),
  ('FGR', 'Fgura')
ON CONFLICT (code) DO NOTHING;
