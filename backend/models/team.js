import { runQuery, withTransaction } from "../config/dbConfig.js";

const USER_SELECT = `
  SELECT
    u.id, u.username, u.full_name, u.email, u.dob, u.role, u.last_role,
    u.account_status, u.council_code, u.council_name, u.dept_id,
    u.boss_id, boss.full_name AS boss_name, u.max_claim_limit, u.auth_provider,
    u.updated_by, editor.full_name AS updated_by_name, u.updated_at,
    get_role_rank(u.role) AS role_rank
  FROM users u
  LEFT JOIN users editor ON editor.id = u.updated_by
  LEFT JOIN users boss ON boss.id = u.boss_id
`;

function buildScopeClauses(actor, councilFilter, params) {
  const clauses = [];

  if (actor.councilCode) {
    params.push(actor.councilCode);
    const p = `$${params.length}`;
    clauses.push(`(u.council_code = ${p} OR (u.account_status = 'PENDING' AND u.council_code IS NULL))`);
  } else if (councilFilter === "NATIONAL") {
    clauses.push(`u.council_code IS NULL`);
  } else if (councilFilter && councilFilter !== "ALL") {
    params.push(councilFilter);
    clauses.push(`u.council_code = $${params.length}`);
  }

  if (actor.roleRank < 5) {
    params.push(actor.roleRank);
    clauses.push(`(u.account_status <> 'SUSPENDED' OR get_role_rank(u.last_role) < $${params.length})`);
  }
  return clauses;
}

export async function findPendingUsers(actor) {
  const params = [];
  const clauses = ["u.account_status = 'PENDING'", ...buildScopeClauses(actor, "ALL", params)];
  const { rows } = await runQuery(
    `${USER_SELECT} WHERE ${clauses.join(" AND ")} ORDER BY u.created_at ASC`,
    params
  );
  return rows;
}

export async function searchVisibleUsers(actor, { searchTerm = "", councilFilter = "ALL", deptFilter = "ALL" }) {
  const params = [];
  const clauses = [];

  if (searchTerm) {
    params.push(`%${searchTerm}%`);
    const p = `$${params.length}`;
    clauses.push(`(u.full_name ILIKE ${p} OR u.username ILIKE ${p} OR u.email ILIKE ${p})`);
  }
  if (deptFilter && deptFilter !== "ALL") {
    params.push(deptFilter);
    clauses.push(`u.dept_id = $${params.length}`);
  }
  clauses.push(...buildScopeClauses(actor, councilFilter, params));

  const whereSql = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const { rows } = await runQuery(
    `${USER_SELECT} ${whereSql}
     ORDER BY (u.account_status = 'PENDING') DESC, get_role_rank(u.role) DESC, u.full_name ASC
     LIMIT 50`,
    params
  );
  return rows;
}

export async function countPendingUsers(actor) {
  const params = [];
  const clauses = ["u.account_status = 'PENDING'", ...buildScopeClauses(actor, "ALL", params)];
  const { rows } = await runQuery(
    `SELECT COUNT(*)::int AS total FROM users u WHERE ${clauses.join(" AND ")}`,
    params
  );
  return rows[0]?.total || 0;
}

export async function findSupervisorsByScope(actor) {
  const params = [];
  const clauses = [`account_status = 'ACTIVE'`, `role IS NOT NULL`];
  if (actor.councilCode) {
    params.push(actor.councilCode);
    clauses.push(`(council_code = $1 OR council_code IS NULL)`);
  }
  const { rows } = await runQuery(
    `SELECT id, full_name, council_code, get_role_rank(role) AS role_rank
     FROM users
     WHERE ${clauses.join(" AND ")}
     ORDER BY get_role_rank(role) DESC, full_name ASC`,
    params
  );
  return rows;
}

export async function existsByUsername(username) {
  const { rows } = await runQuery(
    `SELECT 1 FROM users WHERE LOWER(username) = LOWER($1) LIMIT 1`,
    [username]
  );
  return rows.length > 0;
}

export async function deleteTeamUserById(userId) {
  return withTransaction(async (client) => {
    await client.query(`UPDATE users SET boss_id = NULL WHERE boss_id = $1`, [userId]);
    await client.query(`UPDATE users SET updated_by = NULL WHERE updated_by = $1`, [userId]);
    const { rows } = await client.query(
      `DELETE FROM users WHERE id = $1 RETURNING id, username, email, full_name`,
      [userId]
    );
    return rows[0] || null;
  });
}

export async function findUserById(userId) {
  const { rows } = await runQuery(`${USER_SELECT} WHERE u.id = $1 LIMIT 1`, [userId]);
  return rows[0] || null;
}

export async function findCouncilByCode(code) {
  const { rows } = await runQuery(
    `SELECT code, name FROM councils WHERE code = $1 AND is_active = TRUE LIMIT 1`,
    [code]
  );
  return rows[0] || null;
}

export async function findDepartmentById(deptId) {
  const { rows } = await runQuery(
    `SELECT id, council_code, council_name, dept_name FROM departments WHERE id = $1 AND is_active = TRUE LIMIT 1`,
    [deptId]
  );
  return rows[0] || null;
}

export async function insertTeamUser(data) {
  const { rows } = await runQuery(
    `INSERT INTO users (
      username, full_name, email, role, account_status,
      council_code, council_name, dept_id, boss_id, auth_provider, password_hash, updated_by
     ) VALUES ($1, $2, $3, $4, 'ACTIVE', $5, $6, $7, $8, 'LOCAL', $9, $10)
     RETURNING id`,
    [
      data.username, data.fullName, data.email, data.role,
      data.councilCode, data.councilName, data.deptId, data.bossId, data.passwordHash, data.actorId,
    ]
  );
  return findUserById(rows[0].id);
}

export async function updateTeamUser(userId, data) {
  await runQuery(
    `UPDATE users SET
      full_name = $2, email = $3, role = $4, last_role = $5, account_status = $6,
      council_code = $7, council_name = $8, dept_id = $9, boss_id = $10,
      password_hash = COALESCE($11, password_hash), updated_by = $12, updated_at = NOW()
     WHERE id = $1`,
    [
      userId, data.fullName, data.email, data.role, data.lastRole, data.accountStatus,
      data.councilCode, data.councilName, data.deptId, data.bossId, data.passwordHash, data.actorId,
    ]
  );
  return findUserById(userId);
}

export async function updateUserStatus(userId, { role, lastRole, accountStatus, actorId }) {
  await runQuery(
    `UPDATE users SET
      role = $2, last_role = $3, account_status = $4, updated_by = $5, updated_at = NOW()
     WHERE id = $1`,
    [userId, role, lastRole, accountStatus, actorId]
  );
  return findUserById(userId);
}
