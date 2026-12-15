-- Track retries so crashed worker pods never lose a case
ALTER TABLE cases
  ADD COLUMN IF NOT EXISTS retry_count INTEGER NOT NULL DEFAULT 0;

-- Fast-changing structured facts (hours, holidays, waste days, agency numbers)
CREATE TABLE IF NOT EXISTS council_facts (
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

CREATE INDEX IF NOT EXISTS idx_council_facts_scope
  ON council_facts (council_code, is_active);

-- Seed sample fast-changing facts for immediate walkthrough testing
INSERT INTO council_facts (council_code, fact_type, title, details) VALUES
  ('SLU', 'OPENING_HOURS', 'Santa Lucija Council Office Hours',
   'Monday to Friday 08:00-14:30. Closed on Saturdays, Sundays, and Malta public holidays.'),
  ('SLU', 'WASTE_SCHEDULE', 'Santa Lucija Door-to-Door Waste Collection',
   'Organic waste: Mon, Wed, Fri. Recycling (grey/green bag): Thu. Black bag: Tue, Sat. Bulky refuse: Tue & Thu by prior booking.'),
  (NULL, 'AGENCY_CONTACT', 'Enemalta Street Lighting & Power Faults',
   'Report street light outages or power cuts to Enemalta 24/7 on 8007 2224.'),
  (NULL, 'AGENCY_CONTACT', 'Water Services Corporation (WSC)',
   'Report water leaks or drainage issues to WSC on 8007 6400.')
ON CONFLICT DO NOTHING;
