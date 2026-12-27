-- 1. Seed 4 pilot Local Councils
INSERT INTO councils (code, name) VALUES
  ('SLU', 'Santa Lucija'),
  ('DIN', 'Dingli'),
  ('SWQ', 'Swieqi'),
  ('FGR', 'Fgura')
ON CONFLICT (code) DO NOTHING;

-- 2. Seed National & Council-segregated Departments ({COUNCIL_CODE}-{SHORT_CODE})
INSERT INTO departments (id, council_code, council_name, dept_name) VALUES
  ('NAT-ADMIN', NULL,  'National',     'National Platform Administration'),
  ('NAT-IT',    NULL,  'National',     'National IT & Systems Support'),
  ('SLU-LIGHT', 'SLU', 'Santa Lucija', 'Street Lighting'),
  ('SLU-WASTE', 'SLU', 'Santa Lucija', 'Waste Management'),
  ('SLU-ROADS', 'SLU', 'Santa Lucija', 'Roads & Infrastructure'),
  ('SLU-GEN',   'SLU', 'Santa Lucija', 'General Council'),
  ('SLU-ENEM',  'SLU', 'Santa Lucija', 'Enemalta Liaison'),
  ('SLU-IT',    'SLU', 'Santa Lucija', 'Council IT Support'),
  ('DIN-GEN',   'DIN', 'Dingli',       'General Council'),
  ('DIN-WASTE', 'DIN', 'Dingli',       'Waste Management'),
  ('SWQ-GEN',   'SWQ', 'Swieqi',       'General Council'),
  ('SWQ-LIGHT', 'SWQ', 'Swieqi',       'Street Lighting'),
  ('FGR-GEN',   'FGR', 'Fgura',        'General Council'),
  ('FGR-ROADS', 'FGR', 'Fgura',        'Roads & Infrastructure')
ON CONFLICT (id) DO NOTHING;

-- 3. Seed Users (UUID PKs, 2 per role for holiday coverage + NULL-role test accounts)
-- Usernames carry initials + council + dept + mod-31 suffix for quick demo recognition
INSERT INTO users (
  id, username, full_name, email, dob, role, last_role, account_status,
  council_code, council_name, dept_id, boss_id, auth_provider
) VALUES
  -- SUPER_ADMIN (2 National Erutalia accounts; top admin has boss_id = NULL)
  ('00000000-0000-4000-8000-000000000001', 'ak-nat-admin-0m', 'Alex Kassar',      'alex.kassar@erutalia.mt',    '1985-04-12', 'SUPER_ADMIN',   NULL,          'ACTIVE',    NULL,  'National',     'NAT-ADMIN', NULL,                                   'LOCAL'),
  ('00000000-0000-4000-8000-000000000002', 'mr-nat-admin-4k', 'Maria Rizzo',      'maria.rizzo@erutalia.mt',    '1989-09-21', 'SUPER_ADMIN',   NULL,          'ACTIVE',    NULL,  'National',     'NAT-ADMIN', '00000000-0000-4000-8000-000000000001', 'LOCAL'),

  -- COUNCIL_ADMIN (2 Santa Lucija admins covering holidays)
  ('00000000-0000-4000-8000-000000000003', 'cg-slu-gen-5r',   'Claire Galea',     'claire.galea@gov.mt',        '1982-06-15', 'COUNCIL_ADMIN', NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-GEN',   '00000000-0000-4000-8000-000000000001', 'MITA_ENTRA'),
  ('00000000-0000-4000-8000-000000000004', 'jb-slu-gen-8w',   'Joseph Buhagiar',  'joseph.buhagiar@gov.mt',     '1980-11-03', 'COUNCIL_ADMIN', NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-GEN',   '00000000-0000-4000-8000-000000000002', 'MITA_ENTRA'),

  -- IT_SUPPORT (1 National + 1 Council-scoped SLU covering holidays)
  ('00000000-0000-4000-8000-000000000005', 'dp-nat-it-2c',    'David Pace',       'david.pace@erutalia.mt',     '1991-02-18', 'IT_SUPPORT',    NULL,          'ACTIVE',    NULL,  'National',     'NAT-IT',    '00000000-0000-4000-8000-000000000001', 'LOCAL'),
  ('00000000-0000-4000-8000-000000000006', 'lf-slu-it-7p',    'Luke Farrugia',    'luke.farrugia@gov.mt',       '1993-07-29', 'IT_SUPPORT',    NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-IT',    '00000000-0000-4000-8000-000000000003', 'MITA_ENTRA'),

  -- STAFF (2 Santa Lucija officers)
  ('00000000-0000-4000-8000-000000000007', 'ev-slu-light-19', 'Elena Vella',      'elena.vella@gov.mt',         '1992-03-10', 'STAFF',         NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-LIGHT', '00000000-0000-4000-8000-000000000003', 'MITA_ENTRA'),
  ('00000000-0000-4000-8000-000000000008', 'mb-slu-waste-3n', 'Mark Borg',        'mark.borg@gov.mt',           '1990-12-05', 'STAFF',         NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-WASTE', '00000000-0000-4000-8000-000000000003', 'MITA_ENTRA'),

  -- VIEWER (2 Santa Lucija read-only auditors/councillors)
  ('00000000-0000-4000-8000-000000000009', 'sc-slu-gen-6t',   'Sarah Camilleri',  'sarah.camilleri@gov.mt',     '1987-08-14', 'VIEWER',        NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-GEN',   '00000000-0000-4000-8000-000000000003', 'MITA_SSO'),
  ('00000000-0000-4000-8000-000000000010', 'pa-slu-roads-9v', 'Paul Attard',      'paul.attard@gov.mt',         '1979-01-27', 'VIEWER',        NULL,          'ACTIVE',    'SLU', 'Santa Lucija', 'SLU-ROADS', '00000000-0000-4000-8000-000000000004', 'MITA_SSO'),

  -- NULL ROLE TEST USERS (1 Pending MITA login, 1 Suspended SLU Staff, 1 Suspended National Super Admin)
  ('00000000-0000-4000-8000-000000000011', 'nm-pnd-new-1x',   'Nadine Mifsud',    'nadine.mifsud@gov.mt',       '1995-05-19', NULL,            NULL,          'PENDING',   NULL,  'National',     NULL,        NULL,                                   'MITA_ENTRA'),
  ('00000000-0000-4000-8000-000000000012', 'kv-slu-roads-4z', 'Keith Vella',      'keith.vella@gov.mt',         '1988-10-08', NULL,            'STAFF',       'SUSPENDED', 'SLU', 'Santa Lucija', 'SLU-ROADS', '00000000-0000-4000-8000-000000000003', 'MITA_ENTRA'),
  ('00000000-0000-4000-8000-000000000013', 'ts-nat-admin-8y', 'Tonio Schembri',   'tonio.schembri@erutalia.mt', '1984-07-02', NULL,            'SUPER_ADMIN', 'SUSPENDED', NULL,  'National',     'NAT-ADMIN', '00000000-0000-4000-8000-000000000001', 'LOCAL')
ON CONFLICT (username) DO NOTHING;

-- 4. Seed System Alerts (2 active appended on /login marquee + 1 inactive for dashboard table)
INSERT INTO system_alerts (title, message, severity, is_active, created_by) VALUES
  ('Holiday Collection Schedule', 'Local Council offices operate reduced hours on 31 Dec (08:00-12:00). Urgent lighting faults route directly to Enemalta on 8007 2224.', 'WARNING', TRUE,  '00000000-0000-4000-8000-000000000001'),
  ('MITA Entra ID Maintenance',   'Scheduled MITA SSO certificate refresh on Sunday 02:00-02:30 CET. No citizen portal downtime expected.',                          'INFO',    TRUE,  '00000000-0000-4000-8000-000000000005'),
  ('Archived November Notice',    'Pilot migration completed successfully for Santa Lucija, Dingli, Swieqi, and Fgura.',                                            'INFO',    FALSE, '00000000-0000-4000-8000-000000000001');

-- 5. Seed Fast-Changing Council & National Facts
INSERT INTO council_facts (council_code, fact_type, title, details) VALUES
  ('SLU', 'OPENING_HOURS',  'Santa Lucija Council Office Hours',
   'Monday to Friday 08:00-14:30. Closed on Saturdays, Sundays, and Malta public holidays.'),
  ('SLU', 'WASTE_SCHEDULE', 'Santa Lucija Door-to-Door Waste Collection',
   'Organic waste: Mon, Wed, Fri. Recycling (grey/green bag): Thu. Black bag: Tue, Sat. Bulky refuse: Tue & Thu by prior booking.'),
  (NULL,  'AGENCY_CONTACT', 'Enemalta Street Lighting & Power Faults',
   'Report street light outages or power cuts to Enemalta 24/7 on 8007 2224.'),
  (NULL,  'AGENCY_CONTACT', 'Water Services Corporation (WSC)',
   'Report water leaks or drainage issues to WSC on 8007 6400.');

-- 6. Seed Starter Cases, Attachments & History for Immediate Testing
INSERT INTO cases (
  id, council_code, council, channel, citizen_name, contact, location_text, message,
  status, category, dept_id, priority, sentiment, external_dependency,
  ai_title, ai_summary, ai_solution, cited_sources,
  latest_staff_reply, latest_staff_reply_by, latest_staff_reply_by_name, latest_staff_reply_at,
  escalation_count, previous_round, assigned_to
) VALUES
  (
    'SLU-WB-2612200845-02B', 'SLU', 'Santa Lucija', 'whatsapp', 'Mario Borg', '+356 7922 4434',
    'Triq il-Knisja, Santa Lucija',
    'Two street lamps outside the playground have been out for three nights.',
    'AI_SOLUTION', 'STREET_LIGHTING', 'SLU-LIGHT', 'HIGH', 'NEGATIVE', 'Enemalta (8007 2224)',
    'Kunsill AI — Grounded Triage & Duplicate Detection',
    'Street lighting outage near playground; external Enemalta dispatch required.',
    'Street lighting faults are dispatched by Enemalta 24/7 on 8007 2224. Your ticket has been linked to our active area outage report.',
    '["Enemalta Street Lighting & Power Faults", "Santa Lucija Escalation SOP v2"]'::jsonb,
    NULL, NULL, NULL, NULL, 0, NULL, NULL
  ),
  (
    'SLU-WB-2612191420-04D', 'SLU', 'Santa Lucija', 'web', 'John Camilleri', 'john.camilleri@maltamail.mt',
    'Triq il-Gardan, Santa Lucija',
    'Exposed flickering cable on the feeder pillar returned after last week repair.',
    'ESCALATE', 'STREET_LIGHTING', 'SLU-ENEM', 'URGENT', 'NEGATIVE', 'Enemalta Emergency (8007 2224)',
    'Kunsill AI — Repeat Safety Hazard Escalation',
    'Repeat electrical safety hazard escalated by citizen after prior resolution.',
    'Please keep clear of the feeder pillar. Urgent case prioritized with Enemalta emergency unit.',
    '["Enemalta Emergency Safety Bulletin"]'::jsonb,
    'Contractor inspected the area and confirmed the pillar was closed. Marked resolved.',
    '00000000-0000-4000-8000-000000000008', 'Mark Borg', NOW() - INTERVAL '1 day',
    1,
    '{
      "lastReplyBy": "Mark Borg",
      "lastReplyAt": "2026-12-25 15:40",
      "escalatedAt": "2026-12-26 09:15",
      "citizenFeedback": "Ticket was marked resolved yesterday, but the pillar cover is still loose and sparking!",
      "previousMessage": "Feeder pillar door hanging open near Triq il-Gardan.",
      "previousAiReply": "Electrical enclosure faults are handled by Enemalta on 8007 2224.",
      "previousStaffReply": "Contractor inspected the area and confirmed the pillar was closed. Marked resolved."
    }'::jsonb,
    '00000000-0000-4000-8000-000000000007'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO case_attachments (case_id, council_code, media_type, blob_name, file_name, short_label, mime_type) VALUES
  ('SLU-WB-2612200845-02B', 'SLU', 'photo', 'slu/2026/12/SLU-WB-2612200845-02B/att-1.jpg', 'dark-playground.jpg', 'Photo', 'image/jpeg'),
  ('SLU-WB-2612200845-02B', 'SLU', 'voice', 'slu/2026/12/SLU-WB-2612200845-02B/att-2.ogg', 'whatsapp-audio.ogg',  'Voice (0:24)', 'audio/ogg');

INSERT INTO case_history (case_id, council_code, from_status, to_status, actor_type, actor_id, actor_name, entry_type, title, message) VALUES
  ('SLU-WB-2612200845-02B', 'SLU', NULL,          'NEW',         'CITIZEN', NULL,                                   'Mario Borg', 'SUBMISSION',  'Ticket Submitted',   'Submitted via WhatsApp with photo and voice note.'),
  ('SLU-WB-2612200845-02B', 'SLU', 'NEW',         'AI_SOLUTION', 'AI',      NULL,                                   'Kunsill AI', 'AI_SOLUTION', 'AI Solution Ready',  'Drafted Enemalta-cited response for street lighting outage.'),
  ('SLU-WB-2612191420-04D', 'SLU', 'IN_PROGRESS', 'RESOLVED',    'STAFF',   '00000000-0000-4000-8000-000000000008', 'Mark Borg',  'STAFF_REPLY', 'Marked Resolved',    'Contractor confirmed pillar closed.'),
  ('SLU-WB-2612191420-04D', 'SLU', 'RESOLVED',    'ESCALATE',    'CITIZEN', NULL,                                   'John Camilleri', 'CITIZEN_ESCALATION', 'Citizen Escalated', 'Pillar cover is still loose and sparking!');
