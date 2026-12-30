// for settings page, left nav
// does cascading ex: renaming a council updates departments.council_name and
// users.council_name transactionally; deleting checks dependent departments and linked records first
import { runQuery, withTransaction } from "../config/dbConfig.js";

export async function findCouncilsPaginated({ search = "", limit, offset }) {
  const params = [];
  const clauses = [];

  if (search) {
    params.push(`%${search}%`);
    clauses.push(`(code ILIKE $1 OR name ILIKE $1)`);
  }

  const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const listParams = [...params, limit, offset];
  const limitIdx = params.length + 1;
  const offsetIdx = params.length + 2;

  const [listRes, countRes] = await Promise.all([
    runQuery(
      `SELECT code, name, is_active, created_at
       FROM councils
       ${whereSql}
       ORDER BY is_active DESC, name ASC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      listParams
    ),
    runQuery(`SELECT COUNT(*)::int AS total FROM councils ${whereSql}`, params),
  ]);
  return { rows: listRes.rows, total: countRes.rows[0]?.total || 0 };
}

export async function findAllCouncilsMinimal() {
  const { rows } = await runQuery(
    `SELECT code, name, is_active FROM councils ORDER BY name ASC`
  );
  return rows;
}

export async function findCouncilRecordByCode(code) {
  const { rows } = await runQuery(
    `SELECT code, name, is_active, created_at FROM councils WHERE code = $1 LIMIT 1`,
    [code]
  );
  return rows[0] || null;
}

export async function insertCouncil({ code, name }) {
  const { rows } = await runQuery(
    `INSERT INTO councils (code, name, is_active)
     VALUES ($1, $2, TRUE)
     RETURNING code, name, is_active, created_at`,
    [code, name]
  );
  return rows[0];
}

export async function updateCouncilName(code, name) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `UPDATE councils SET name = $2 WHERE code = $1 RETURNING code, name, is_active, created_at`,
      [code, name]
    );
    if (!rows[0]) return null;
    await client.query(`UPDATE departments SET council_name = $2, updated_at = NOW() WHERE council_code = $1`, [code, name]);
    await client.query(`UPDATE users SET council_name = $2, updated_at = NOW() WHERE council_code = $1`, [code, name]);
    return rows[0];
  });
}

export async function updateCouncilStatus(code, isActive) {
  const { rows } = await runQuery(
    `UPDATE councils SET is_active = $2 WHERE code = $1 RETURNING code, name, is_active, created_at`,
    [code, isActive]
  );
  return rows[0] || null;
}

export async function countCouncilDependencies(code) {
  const { rows } = await runQuery(
    `SELECT
      (SELECT COUNT(*)::int FROM departments WHERE council_code = $1) AS dept_count,
      (SELECT COUNT(*)::int FROM users WHERE council_code = $1) AS user_count,
      (SELECT COUNT(*)::int FROM cases WHERE council_code = $1) AS case_count,
      (SELECT COUNT(*)::int FROM council_facts WHERE council_code = $1) AS fact_count`,
    [code]
  );
  return rows[0];
}

export async function deleteCouncilByCode(code) {
  const { rows } = await runQuery(
    `DELETE FROM councils WHERE code = $1 RETURNING code, name`,
    [code]
  );
  return rows[0] || null;
}
