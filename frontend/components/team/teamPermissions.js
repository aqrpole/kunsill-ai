import { validationRules, validationMessages } from "../common/appConfig";

export const ROLE_OPTIONS = [
	{ value: "VIEWER",        label: "Viewer", rank: 1 },
	{ value: "STAFF",         label: "Staff", rank: 2 },
	{ value: "IT_SUPPORT",    label: "IT Support", rank: 3 },
	{ value: "COUNCIL_ADMIN", label: "Council Admin", rank: 4 },
	{ value: "SUPER_ADMIN",   label: "Super Admin", rank: 5 },
];

export function getRoleRank(role) {
  const found = ROLE_OPTIONS.find((item) => item.value === role);
  return found ? found.rank : 0;
}

export function formatRoleLabel(role) {
  if (!role) return "Unassigned";
  return String(role).replace(/_/g, " ");
}

export function canAccessTeamPage(currentUser) {
  return getRoleRank(currentUser?.role) >= 3;
}

export function canCreateUsers(currentUser) {
  return getRoleRank(currentUser?.role) >= 3;
}

export function isNationalOperator(currentUser) {
  return (
    currentUser?.role === "SUPER_ADMIN" ||
    (currentUser?.role === "IT_SUPPORT" && !currentUser?.councilCode)
  );
}

export function getAssignableRoles(currentUser) {
  const actorRank = getRoleRank(currentUser?.role);
  if (actorRank === 5) return ROLE_OPTIONS;
  if (actorRank === 4) return ROLE_OPTIONS.filter((item) => item.rank < 4);
  if (actorRank === 3) return ROLE_OPTIONS.filter((item) => item.rank < 3);
  return [];
}

export function getAssignableCouncils(currentUser, allCouncils = []) {
  if (
    currentUser?.role === "SUPER_ADMIN" ||
    (currentUser?.role === "IT_SUPPORT" && !currentUser.councilCode)
  ) {
    return [{ code: "", name: "National" }, ...allCouncils];
  }
  if (currentUser?.councilCode) {
    return [{ code: currentUser.councilCode, name: currentUser.councilName }];
  }
  return [];
}

export function filterDepartmentsByCouncil(departments = [], councilCode) {
  const normalized = councilCode || null;
  return departments.filter((dept) => (dept.councilCode || null) === normalized);
}

export function filterSupervisorsForTarget(supervisors = [], councilCode, targetRole, excludeId = null) {
  const targetRank = getRoleRank(targetRole);
  const targetScope = councilCode || null;

  return supervisors.filter((boss) => {
    if (excludeId && boss.id === excludeId) return false;
    return isEligibleSupervisor(
      Number(boss.roleRank || 0),
      boss.councilCode || null,
      targetRank,
      targetScope
    );
  });
}

export function validateMemberFields({ fullName, email }) {
  const cleanName = String(fullName || "").trim();
  const cleanEmail = String(email || "").trim();

  if (
    cleanName.length < validationRules.fullNameMinLength ||
    cleanName.length > validationRules.fullNameMaxLength ||
    !validationRules.fullNameRegex.test(cleanName)
  ) {
    return validationMessages.invalidFullName;
  }

  if (
    cleanEmail.length > validationRules.emailMaxLength ||
    !validationRules.emailRegex.test(cleanEmail)
  ) {
    return validationMessages.invalidEmail;
  }
  return null;
}

export function formatAuditTooltip(updatedAt, updatedByName) {
  if (!updatedAt && !updatedByName) return "";
  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
  if (formattedDate && updatedByName) return `${formattedDate} by ${updatedByName}`;
  return formattedDate || `by ${updatedByName}`;
}

export function canManageTargetUser(currentUser, targetUser) {
  if (!currentUser || !targetUser) return false;
  const actorRank = getRoleRank(currentUser.role);
  if (actorRank < 3) return false;
  if (actorRank === 5) return true;

  const isFreshPending =
    targetUser.accountStatus === "PENDING" && !targetUser.role && !targetUser.lastRole;
  const inScope = !currentUser.councilCode || targetUser.councilCode === currentUser.councilCode;
  if (isFreshPending && (!targetUser.councilCode || inScope)) return true;

  const targetRank = getRoleRank(targetUser.role || targetUser.lastRole);
  return inScope && targetRank < actorRank;
}

export function canSuspendOrRestoreTarget(currentUser, targetUser) {
  if (!canManageTargetUser(currentUser, targetUser)) return false;
  return currentUser.id !== targetUser.id;
}

export function canDeleteTarget(currentUser, targetUser) {
  if (getRoleRank(currentUser?.role) < 4) return false;
  return canSuspendOrRestoreTarget(currentUser, targetUser);
}

export function isEligibleSupervisor(bossRank, bossScope, targetRank, targetScope) {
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
