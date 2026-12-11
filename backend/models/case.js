import { runQuery } from "../config/dbConfig.js";

export async function insertCase(client, caseInput) {
  const sql = `
    INSERT INTO cases (
      id, council_code, council, channel, citizen_name, contact,
      message, language, language_meta, external_ref, status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'NEW')
    RETURNING *
  `;
  const params = [
    caseInput.id,
    caseInput.councilCode,
    caseInput.council,
    caseInput.channel,
    caseInput.citizenName,
    caseInput.contact,
    caseInput.message,
    caseInput.language,
    JSON.stringify(caseInput.languageMeta || {}),
    caseInput.externalRef || null,
  ];
  const { rows } = await client.query(sql, params);
  return rows[0];
}

export async function findCases(filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.council) {
    params.push(filters.council);
    clauses.push(`council = $${params.length}`);
  }
  if (filters.channel) {
    params.push(filters.channel);
    clauses.push(`channel = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status.toUpperCase());
    clauses.push(`status = $${params.length}`);
  }

  const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const sql = `SELECT * FROM cases ${whereSql} ORDER BY created_at DESC LIMIT 100`;
  const { rows } = await runQuery(sql, params);
  return rows;
}

export async function findCaseById(caseId) {
  const { rows } = await runQuery("SELECT * FROM cases WHERE id = $1", [caseId]);
  return rows[0] || null;
}

export async function updateCaseById(client, caseId, updates) {
  const sql = `
    UPDATE cases
    SET status = COALESCE($2, status),
        category = COALESCE($3, category),
        priority = COALESCE($4, priority),
        external_dependency = COALESCE($5, external_dependency),
        assigned_to = COALESCE($6, assigned_to),
        human_overridden = COALESCE($7, human_overridden),
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
  `;
  const params = [
    caseId,
    updates.status || null,
    updates.category || null,
    updates.priority || null,
    updates.externalDependency || null,
    updates.assignedTo || null,
    updates.humanOverridden ?? null,
  ];
  const { rows } = await client.query(sql, params);
  return rows[0] || null;
}
