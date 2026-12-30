// for login page alters
import { runQuery } from "../config/dbConfig.js";

const ALERT_SELECT = `
  SELECT
    a.id, a.title, a.message, a.severity, a.is_active,
    a.starts_at, a.ends_at, a.created_by,
    u.full_name AS created_by_name, u.email AS created_by_email,
    a.created_at, a.updated_at
  FROM system_alerts a
  LEFT JOIN users u ON u.id = a.created_by
`;

export async function findAlertsPaginated({ limit, offset }) {
  const [listRes, countRes] = await Promise.all([
    runQuery(
      `${ALERT_SELECT}
       ORDER BY a.is_active DESC, COALESCE(a.updated_at, a.created_at) DESC, a.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    ),
    runQuery(`SELECT COUNT(*)::int AS total FROM system_alerts`),
  ]);
  return { rows: listRes.rows, total: countRes.rows[0]?.total || 0 };
}

export async function findAlertById(id) {
  const { rows } = await runQuery(`${ALERT_SELECT} WHERE a.id = $1 LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function insertSystemAlert({ title, message, severity, createdBy }) {
  const { rows } = await runQuery(
    `INSERT INTO system_alerts (title, message, severity, is_active, created_by)
     VALUES ($1, $2, $3, TRUE, $4)
     RETURNING id`,
    [title, message, severity, createdBy]
  );
  return findAlertById(rows[0].id);
}

export async function updateSystemAlertById(id, { title, message, severity }) {
  const { rows } = await runQuery(
    `UPDATE system_alerts
     SET title = $2, message = $3, severity = $4, updated_at = NOW()
     WHERE id = $1
     RETURNING id`,
    [id, title, message, severity]
  );
  return rows[0] ? findAlertById(rows[0].id) : null;
}

export async function updateSystemAlertStatus(id, isActive) {
  const { rows } = await runQuery(
    `UPDATE system_alerts
     SET is_active = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id`,
    [id, isActive]
  );
  return rows[0] ? findAlertById(rows[0].id) : null;
}

export async function deleteSystemAlertById(id) {
  const { rows } = await runQuery(
    `DELETE FROM system_alerts
     WHERE id = $1
     RETURNING id, title, message, severity`,
    [id]
  );
  return rows[0] || null;
}
