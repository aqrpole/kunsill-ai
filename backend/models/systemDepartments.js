// for settings, left nav page
import { runQuery } from "../config/dbConfig.js";

export async function findDepartmentsPaginated({ councilCode, limit, offset }) {
  const isNational = councilCode === null;
  const whereSql = isNational ? `WHERE council_code IS NULL` : `WHERE council_code = $1`;
  const countParams = isNational ? [] : [councilCode];
  const listParams = isNational ? [limit, offset] : [councilCode, limit, offset];
  const limitIdx = isNational ? 1 : 2;
  const offsetIdx = isNational ? 2 : 3;

  const [listRes, countRes] = await Promise.all([
    runQuery(
      `SELECT id, council_code, council_name, dept_name, is_active, created_at, updated_at
       FROM departments
       ${whereSql}
       ORDER BY is_active DESC, dept_name ASC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      listParams
    ),
    runQuery(`SELECT COUNT(*)::int AS total FROM departments ${whereSql}`, countParams),
  ]);
  return { rows: listRes.rows, total: countRes.rows[0]?.total || 0 };
}

export async function findDepartmentRecordById(id) {
  const { rows } = await runQuery(
    `SELECT id, council_code, council_name, dept_name, is_active, created_at, updated_at
     FROM departments WHERE id = $1 LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export async function existsDepartmentId(id) {
  const { rows } = await runQuery(`SELECT 1 FROM departments WHERE id = $1 LIMIT 1`, [id]);
  return rows.length > 0;
}

export async function insertDepartment({ id, councilCode, councilName, deptName }) {
  const { rows } = await runQuery(
    `INSERT INTO departments (id, council_code, council_name, dept_name, is_active)
     VALUES ($1, $2, $3, $4, TRUE)
     RETURNING id, council_code, council_name, dept_name, is_active, created_at, updated_at`,
    [id, councilCode, councilName, deptName]
  );
  return rows[0];
}

export async function updateDepartmentName(id, deptName) {
  const { rows } = await runQuery(
    `UPDATE departments
     SET dept_name = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id, council_code, council_name, dept_name, is_active, created_at, updated_at`,
    [id, deptName]
  );
  return rows[0] || null;
}

export async function updateDepartmentStatus(id, isActive) {
  const { rows } = await runQuery(
    `UPDATE departments
     SET is_active = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id, council_code, council_name, dept_name, is_active, created_at, updated_at`,
    [id, isActive]
  );
  return rows[0] || null;
}

export async function countDepartmentDependencies(id) {
  const { rows } = await runQuery(
    `SELECT
      (SELECT COUNT(*)::int FROM users WHERE dept_id = $1) AS user_count,
      (SELECT COUNT(*)::int FROM cases WHERE dept_id = $1) AS case_count`,
    [id]
  );
  return rows[0];
}

export async function deleteDepartmentById(id) {
  const { rows } = await runQuery(
    `DELETE FROM departments WHERE id = $1 RETURNING id, council_code, dept_name`,
    [id]
  );
  return rows[0] || null;
}
