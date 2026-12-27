import { runQuery } from "../config/dbConfig.js";

export async function findUserByUsername(identifier) {
  const query = `
    SELECT
      id, username, full_name, email, dob, role, last_role,
      account_status, council_code, council_name, dept_id,
      boss_id, max_claim_limit, auth_provider,
      get_role_rank(role) AS role_rank
    FROM users
    WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)
    LIMIT 1
  `;
  const { rows } = await runQuery(query, [identifier]);
  return rows[0] || null;
}

export async function findDepartmentsByScope(councilCode) {
  const query = councilCode
    ? `SELECT id, council_code, council_name, dept_name
       FROM departments
       WHERE is_active = TRUE AND council_code = $1
       ORDER BY dept_name ASC`
    : `SELECT id, council_code, council_name, dept_name
       FROM departments
       WHERE is_active = TRUE
       ORDER BY council_name ASC, dept_name ASC`;
  const params = councilCode ? [councilCode] : [];
  const { rows } = await runQuery(query, params);
  return rows;
}

export async function findActiveCouncils() {
  const { rows } = await runQuery(
    `SELECT code, name FROM councils WHERE is_active = TRUE ORDER BY name ASC`
  );
  return rows;
}
