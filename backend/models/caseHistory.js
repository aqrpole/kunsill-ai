import { runQuery } from "../config/dbConfig.js";

export async function addHistoryEntry(client, entry) {
  const sql = `
    INSERT INTO case_history (
      case_id, from_status, to_status, actor_type,
      actor_id, actor_name, entry_type, message, metadata
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `;
  const params = [
    entry.caseId,
    entry.fromStatus || null,
    entry.toStatus,
    entry.actorType,
    entry.actorId || null,
    entry.actorName,
    entry.entryType,
    entry.message || null,
    JSON.stringify(entry.metadata || {}),
  ];
  const { rows } = await client.query(sql, params);
  return rows[0];
}

export async function findHistoryByCaseId(caseId) {
  const sql = `
    SELECT id, case_id, from_status, to_status, actor_type,
           actor_id, actor_name, entry_type, message, metadata, created_at
    FROM case_history
    WHERE case_id = $1
    ORDER BY created_at ASC
  `;
  const { rows } = await runQuery(sql, [caseId]);
  return rows;
}
