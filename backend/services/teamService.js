import { findActiveCouncils, findDepartmentsByScope } from "../models/auth.js";
import {
  findPendingUsers,
  searchVisibleUsers,
  countPendingUsers,
  findSupervisorsByScope,
  existsByUsername,
  findUserById,
  findCouncilByCode,
  findDepartmentById,
  insertTeamUser,
  updateTeamUser,
  updateUserStatus,
  deleteTeamUserById,
} from "../models/team.js";
import {
  TeamError,
  UUID_REGEX,
  hashPassword,
  validateUserFields,
  buildUsernameCandidate,
  assertCanAccessTeam,
  assertAssignableRoleAndScope,
  assertValidSupervisor,
  assertCanManageTarget,
  assertCanSuspendOrRestore,
  assertCanDelete,
} from "../utils/teamPolicy.js";

function mapUserDto(row) {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    email: row.email,
    dob: row.dob || null,
    role: row.role,
    lastRole: row.last_role,
    roleRank: Number(row.role_rank || 0),
    accountStatus: row.account_status,
    councilCode: row.council_code,
    councilName: row.council_name,
    deptId: row.dept_id,
    bossId: row.boss_id,
    bossName: row.boss_name || null,
    maxClaimLimit: row.max_claim_limit || 5,
    authProvider: row.auth_provider,
    updatedBy: row.updated_by || null,
    updatedByName: row.updated_by_name || null,
    updatedAt: row.updated_at || null,
  };
}

async function resolveScopeAndDepartment(rawCouncilCode, rawDeptId) {
  const councilCode = rawCouncilCode ? String(rawCouncilCode).trim().toUpperCase() : null;
  let councilName = "National";

  if (councilCode) {
    const council = await findCouncilByCode(councilCode);
    if (!council) throw new TeamError(400, "Selected council is invalid.");
    councilName = council.name;
  }

  const deptId = rawDeptId ? String(rawDeptId).trim() : null;
  if (deptId) {
    const dept = await findDepartmentById(deptId);
    if (!dept) throw new TeamError(400, "Selected department is invalid.");
    if ((dept.council_code || null) !== councilCode) {
      throw new TeamError(400, "Department does not belong to the selected council scope.");
    }
  }
  return { councilCode, councilName, deptId };
}

async function resolveSupervisorId(bossId, targetRole, targetCouncilCode, targetId = null) {
  if (!bossId) return null;
  if (!UUID_REGEX.test(bossId)) throw new TeamError(400, "Invalid supervisor selected.");
  const bossRow = await findUserById(bossId);
  assertValidSupervisor(bossRow, targetRole, targetCouncilCode, targetId);
  return bossId;
}

async function generateUniqueUsername(fullName, councilCode, deptId) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = buildUsernameCandidate(fullName, councilCode, deptId);
    if (!(await existsByUsername(candidate))) return candidate;
  }
  throw new TeamError(500, "Could not generate a unique username. Please try again.");
}

export async function getTeamRecords(actor, { search = "", council = "ALL", dept = "ALL" } = {}) {
  assertCanAccessTeam(actor);
  const cleanSearch = String(search || "").trim();
  const cleanDept = String(dept || "ALL").trim();
  const scopeFilter = actor.councilCode ? actor.councilCode : String(council || "ALL").trim();
  const isSearchMode = Boolean(
    cleanSearch || cleanDept !== "ALL" || (!actor.councilCode && scopeFilter !== "ALL")
  );

  const [userRows, pendingCount, councils, deptRows, supervisorRows] = await Promise.all([
    isSearchMode
      ? searchVisibleUsers(actor, { searchTerm: cleanSearch, councilFilter: scopeFilter, deptFilter: cleanDept })
      : findPendingUsers(actor),
    countPendingUsers(actor),
    findActiveCouncils(),
    findDepartmentsByScope(actor.councilCode || null),
    findSupervisorsByScope(actor),
  ]);

  return {
    mode: isSearchMode ? "SEARCH" : "PENDING",
    pendingCount,
    users: userRows.map(mapUserDto),
    councils,
    departments: deptRows.map((d) => ({
      id: d.id,
      councilCode: d.council_code,
      councilName: d.council_name,
      deptName: d.dept_name,
    })),
    supervisors: supervisorRows.map((s) => ({
      id: s.id,
      fullName: s.full_name,
      councilCode: s.council_code,
      roleRank: Number(s.role_rank || 0),
    })),
  };
}

export async function addTeamMember(actor, input) {
  assertCanAccessTeam(actor);
  const fullName = String(input.fullName || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const role = String(input.role || "").trim();
  validateUserFields({ fullName, email });

  const targetCouncil = actor.councilCode ? actor.councilCode : input.councilCode;
  const { councilCode, councilName, deptId } = await resolveScopeAndDepartment(targetCouncil, input.deptId);
  assertAssignableRoleAndScope(actor, role, councilCode);

  const bossId = await resolveSupervisorId(input.bossId, role, councilCode);
  const username = await generateUniqueUsername(fullName, councilCode, deptId);

  const created = await insertTeamUser({
    username,
    fullName,
    email,
    role,
    councilCode,
    councilName,
    deptId,
    bossId,
    passwordHash: hashPassword(input.password),
    actorId: actor.id,
  });
  return mapUserDto(created);
}

export async function editTeamMember(actor, targetId, input) {
  if (!UUID_REGEX.test(targetId)) throw new TeamError(400, "Invalid user ID.");
  const existingRow = await findUserById(targetId);
  const target = existingRow ? mapUserDto(existingRow) : null;
  assertCanManageTarget(actor, target);

  const fullName = String(input.fullName || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const role = String(input.role || "").trim();
  validateUserFields({ fullName, email });

  if (actor.id === target.id && role !== actor.role) {
    throw new TeamError(400, "You cannot change your own role.");
  }

  const targetCouncil = actor.councilCode ? actor.councilCode : input.councilCode;
  const { councilCode, councilName, deptId } = await resolveScopeAndDepartment(targetCouncil, input.deptId);
  assertAssignableRoleAndScope(actor, role, councilCode);

  const bossId = await resolveSupervisorId(input.bossId, role, councilCode, targetId);
  const nextStatus = target.accountStatus === "PENDING" ? "ACTIVE" : target.accountStatus;
  const updated = await updateTeamUser(targetId, {
    fullName,
    email,
    role: nextStatus === "SUSPENDED" ? null : role,
    lastRole: nextStatus === "SUSPENDED" ? role : target.lastRole,
    accountStatus: nextStatus,
    councilCode,
    councilName,
    deptId,
    bossId,
    passwordHash: hashPassword(input.password),
    actorId: actor.id,
  });
  return mapUserDto(updated);
}

export async function changeTeamMemberStatus(actor, targetId, rawAction, rawRole = null) {
  if (!UUID_REGEX.test(targetId)) throw new TeamError(400, "Invalid user ID.");
  const action = String(rawAction || "").toUpperCase();
  const existingRow = await findUserById(targetId);
  const target = existingRow ? mapUserDto(existingRow) : null;
  assertCanSuspendOrRestore(actor, target);

  if (action === "SUSPEND") {
    if (target.accountStatus !== "ACTIVE") {
      throw new TeamError(400, "Only active accounts can be suspended.");
    }
    const row = await updateUserStatus(targetId, {
      role: null,
      lastRole: target.role,
      accountStatus: "SUSPENDED",
      actorId: actor.id,
    });
    return mapUserDto(row);
  }

  if (action === "RESTORE") {
    if (target.accountStatus !== "SUSPENDED") {
      throw new TeamError(400, "Only suspended accounts can be restored.");
    }
    const restoredRole = String(rawRole || "").trim() || target.lastRole || "VIEWER";
    assertAssignableRoleAndScope(actor, restoredRole, target.councilCode);
    const row = await updateUserStatus(targetId, {
      role: restoredRole,
      lastRole: target.lastRole,
      accountStatus: "ACTIVE",
      actorId: actor.id,
    });
    return mapUserDto(row);
  }
  throw new TeamError(400, "Action must be SUSPEND or RESTORE.");
}

export async function removeTeamMember(actor, targetId) {
  if (!UUID_REGEX.test(targetId)) throw new TeamError(400, "Invalid user ID.");
  const existingRow = await findUserById(targetId);
  const target = existingRow ? mapUserDto(existingRow) : null;
  assertCanDelete(actor, target);
  return deleteTeamUserById(targetId);
}
