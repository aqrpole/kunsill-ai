-- Numeric role rank helper for strict RBAC hierarchy checks
CREATE OR REPLACE FUNCTION get_role_rank(r user_role)
RETURNS INTEGER AS $$
BEGIN
  RETURN CASE r
    WHEN 'VIEWER'        THEN 1
    WHEN 'STAFF'         THEN 2
    WHEN 'IT_SUPPORT'    THEN 3
    WHEN 'COUNCIL_ADMIN' THEN 4
    WHEN 'SUPER_ADMIN'   THEN 5
    ELSE 0
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- System-wide alerts (login page appends all active alerts into one yellow marquee; dashboard manages all)
CREATE TABLE system_alerts (
  id          BIGSERIAL PRIMARY KEY,
  title       VARCHAR(140) NOT NULL,
  message     TEXT NOT NULL,
  severity    VARCHAR(20) NOT NULL DEFAULT 'WARNING'
              CHECK (severity IN ('INFO', 'WARNING', 'URGENT')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at   TIMESTAMPTZ,
  ends_at     TIMESTAMPTZ,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_system_alerts_active
  ON system_alerts (is_active, created_at DESC);

-- Fast-changing structured facts (hours, holidays, waste days, national agency numbers)
CREATE TABLE council_facts (
  id            SERIAL PRIMARY KEY,
  council_code  VARCHAR(3) REFERENCES councils(code), -- NULL = National Malta fact
  fact_type     VARCHAR(40) NOT NULL,
  title         VARCHAR(140) NOT NULL,
  details       TEXT NOT NULL,
  valid_from    DATE,
  valid_to      DATE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_council_facts_scope
  ON council_facts (council_code, is_active);
