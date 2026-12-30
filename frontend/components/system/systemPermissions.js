import { getRoleRank } from "../team/teamPermissions";
import { systemValidationRules, systemMessages } from "../common/appConfig";

export function isNationalSystemOperator(user) {
  return (
    user?.role === "SUPER_ADMIN" ||
    (user?.role === "IT_SUPPORT" && !user?.councilCode)
  );
}

export function canManageAlerts(user) {
  return getRoleRank(user?.role) >= 3;
}

export function canManageCouncils(user) {
  return isNationalSystemOperator(user);
}

export function canManageDepartments(user) {
  return getRoleRank(user?.role) >= 3;
}

export function getVisibleSystemTabs(user) {
  const tabs = [];
  if (canManageAlerts(user)) {
    tabs.push({ id: "alerts", label: "System Alerts" });
  }
  if (canManageCouncils(user)) {
    tabs.push({ id: "councils", label: "Councils" });
  }
  if (canManageDepartments(user)) {
    tabs.push({ id: "departments", label: "Departments" });
  }
  return tabs;
}

export function validateAlertMessage(message) {
  const clean = String(message || "").trim();
  if (
    clean.length < systemValidationRules.alertMessageMinLength ||
    clean.length > systemValidationRules.alertMessageMaxLength
  ) {
    return systemMessages.invalidAlertMessage;
  }
  return null;
}

export function validateCouncilFields({ code, name }, checkCode = true) {
  if (checkCode) {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!systemValidationRules.councilCodeRegex.test(cleanCode)) {
      return systemMessages.invalidCouncilCode;
    }
  }
  const cleanName = String(name || "").trim();
  if (
    cleanName.length < systemValidationRules.councilNameMinLength ||
    cleanName.length > systemValidationRules.councilNameMaxLength
  ) {
    return systemMessages.invalidCouncilName;
  }
  return null;
}

export function validateDepartmentName(deptName) {
  const clean = String(deptName || "").trim();
  if (
    clean.length < systemValidationRules.deptNameMinLength ||
    clean.length > systemValidationRules.deptNameMaxLength
  ) {
    return systemMessages.invalidDeptName;
  }
  return null;
}

export function formatSystemTimestamp(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
