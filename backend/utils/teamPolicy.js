/* Team RBAC Policy & Password Hashing
 */
import crypto                                    from "node:crypto";
import { VALIDATION_RULES, VALIDATION_MESSAGES } from "./validationConstants.js";

export const ROLE_RANKS = {
	VIEWER       : 1,
	STAFF        : 2,
	IT_SUPPORT   : 3,
	COUNCIL_ADMIN: 4,
	SUPER_ADMIN  : 5,
};

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class TeamError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function getRoleRank(role) {
  return ROLE_RANKS[role] || 0;
}

export function hashPassword(rawPassword) {
  const clean = String(rawPassword || "").trim();
  if (!clean) return null;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(clean, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function validateUserFields({ fullName, email }) {
  if (
    fullName.length < VALIDATION_RULES.fullNameMinLength ||
    fullName.length > VALIDATION_RULES.fullNameMaxLength ||
    !VALIDATION_RULES.fullNameRegex.test(fullName)
  ) {
    throw new TeamError(400, VALIDATION_MESSAGES.invalidFullName);
  }
  if (
    email.length > VALIDATION_RULES.emailMaxLength ||
    !VALIDATION_RULES.emailRegex.test(email)
  ) {
    throw new TeamError(400, VALIDATION_MESSAGES.invalidEmail);
  }
}

export function buildUsernameCandidate(fullName, councilCode, deptId) {
  const nameParts = fullName.toLowerCase().replace(/[^a-z\s]/g, "").trim().split(/\s+/);
  const initials = ((nameParts[0]?.[0] || "u") + (nameParts[nameParts.length - 1]?.[0] || "x")).slice(0, 2);
  const scopeSlug = (councilCode || "nat").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
  const deptPart = deptId ? deptId.split("-").pop() : "gen";
  const deptSlug = String(deptPart || "gen").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6);
  const suffix = crypto.randomBytes(2).toString("hex");
  const candidate = `${initials}-${scopeSlug}-${deptSlug}-${suffix}`.slice(0, VALIDATION_RULES.usernameMaxLength);

  if (!VALIDATION_RULES.usernameRegex.test(candidate)) {
    throw new TeamError(500, VALIDATION_MESSAGES.invalidUsername);
  }
  return candidate;
}

export function assertCanAccessTeam(actor) {
  if (getRoleRank(actor?.role) < 3) {
    throw new TeamError(403, "Team management is restricted to IT Support and Admins.");
  }
}

export function assertAssignableRoleAndScope(actor, role, councilCode) {
  const actorRank = getRoleRank(actor?.role);
  const assignedRank = getRoleRank(role);
  if (!assignedRank) throw new TeamError(400, "Invalid role selected.");
  if (actorRank === 5) return;

  if (actorRank === 4) {
    if (assignedRank >= 4) {
      throw new TeamError(403, "Council Admins can only assign roles below Council Admin.");
    }
    if (!councilCode || councilCode !== actor.councilCode) {
      throw new TeamError(403, "Council Admins can only manage users in their own council.");
    }
    return;
  }

  if (actorRank === 3) {
    if (assignedRank >= 3) {
      throw new TeamError(403, "IT Support can only assign Staff or Viewer roles.");
    }
    if (actor.councilCode && councilCode !== actor.councilCode) {
      throw new TeamError(403, "Council IT Support can only manage users in their own council.");
    }
    return;
  }
  throw new TeamError(403, "Insufficient permissions.");
}

export function assertValidSupervisor(bossRow, targetRole, targetCouncilCode, targetId = null) {
  const targetRank = getRoleRank(targetRole);
  if (targetRank === 5) {
    throw new TeamError(400, "Super Admins cannot be assigned a supervisor.");
  }
  if (!bossRow || bossRow.account_status !== "ACTIVE") {
    throw new TeamError(400, "Selected supervisor must be an active user.");
  }
  if (targetId && bossRow.id === targetId) {
    throw new TeamError(400, "A user cannot be assigned as their own supervisor.");
  }

  const bossRank = Number(bossRow.role_rank || 0);
  const bossScope = bossRow.council_code || null;
  const targetScope = targetCouncilCode || null;

  if (!isEligibleSupervisor(bossRank, bossScope, targetRank, targetScope)) {
    throw new TeamError(400, "Selected supervisor is not permitted for this role and scope.");
  }
}

export function assertCanManageTarget(actor, target) {
  assertCanAccessTeam(actor);
  if (!target) throw new TeamError(404, "User not found.");

  const actorRank = getRoleRank(actor.role);
  if (actorRank === 5) return;

  const isFreshPending =
    target.accountStatus === "PENDING" && !target.role && !target.lastRole;
  const inScope = !actor.councilCode || target.councilCode === actor.councilCode;
  if (isFreshPending && (!target.councilCode || inScope)) return;

  const targetRank = getRoleRank(target.role || target.lastRole);
  if (!inScope || targetRank >= actorRank) {
    throw new TeamError(403, "You can only manage lower-rank users within your scope.");
  }
}

export function assertCanSuspendOrRestore(actor, target) {
  assertCanManageTarget(actor, target);
  if (actor.id === target.id) {
    throw new TeamError(400, "You cannot suspend your own account.");
  }
}

export function assertCanDelete(actor, target) {
  if (getRoleRank(actor?.role) < 4) {
    throw new TeamError(403, "Permanent deletion is restricted to Council Admins and Super Admins.");
  }
  assertCanSuspendOrRestore(actor, target);
}

function isEligibleSupervisor(bossRank, bossScope, targetRank, targetScope) {
  if (targetRank === 5) return false;
  if (targetRank === 4) return bossScope === null && bossRank === 5;
  if (targetRank === 3) {
    return targetScope
      ? bossScope === targetScope && bossRank === 4
      : bossScope === null && bossRank === 5;
  }
  if (targetRank === 2) {
    return targetScope
      ? bossRank > 2 && (bossScope === targetScope || bossScope === null)
      : bossScope === null && bossRank > 2;
  }
  if (targetRank === 1) {
    return targetScope
      ? (bossScope === targetScope && bossRank > 1) || (bossScope === null && bossRank >= 3)
      : bossScope === null && bossRank > 1;
  }
  return false;
}
