import { runQuery } from "../config/dbConfig.js";

export async function findActiveSystemAlerts() {
  const query = `
    SELECT id, title, message, severity, created_at
    FROM system_alerts
    WHERE is_active = TRUE
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (ends_at IS NULL OR ends_at >= NOW())
    ORDER BY
      CASE severity WHEN 'URGENT' THEN 1 WHEN 'WARNING' THEN 2 ELSE 3 END,
      created_at DESC
  `;
  const { rows } = await runQuery(query);
  return rows;
}
