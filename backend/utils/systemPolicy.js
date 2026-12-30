// for Settings, left nav page
import crypto from "node:crypto";
import { SYSTEM_PAGINATION, SYSTEM_RULES, SYSTEM_MESSAGES } from "./systemConstants.js";

export class SystemError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function isNationalOperator(actor) {
  return (
    actor?.role === "SUPER_ADMIN" ||
    (actor?.role === "IT_SUPPORT" && !actor?.councilCode)
  );
}

export function assertCanManageAlerts(actor) {
  if (Number(actor?.roleRank || 0) < 3) {
    throw new SystemError(403, SYSTEM_MESSAGES.forbiddenAlerts);
  }
}

export function assertCanManageCouncils(actor) {
  if (!isNationalOperator(actor)) {
    throw new SystemError(403, SYSTEM_MESSAGES.forbiddenCouncils);
  }
}

export function assertCanManageDepartments(actor, targetCouncilCode = null) {
  if (Number(actor?.roleRank || 0) < 3) {
    throw new SystemError(403, SYSTEM_MESSAGES.forbiddenDepartments);
  }
  if (!isNationalOperator(actor) && targetCouncilCode !== actor.councilCode) {
    throw new SystemError(403, SYSTEM_MESSAGES.forbiddenDepartmentScope);
  }
}

export function parsePagination(query = {}) {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : SYSTEM_PAGINATION.defaultPage;
  const limit = SYSTEM_PAGINATION.allowedLimits.includes(rawLimit)
    ? rawLimit
    : SYSTEM_PAGINATION.defaultLimit;
  return { page, limit, offset: (page - 1) * limit };
}

export function parseBooleanStatus(value) {
  if (typeof value !== "boolean") {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidStatusFlag);
  }
  return value;
}

export function validateAlertInput({ title, message, severity }) {
  const cleanTitle = String(title || "").trim();
  if (
    cleanTitle.length < SYSTEM_RULES.alertTitleMinLength ||
    cleanTitle.length > SYSTEM_RULES.alertTitleMaxLength
  ) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidAlertTitle);
  }

  const cleanMessage = String(message || "").trim();
  if (
    cleanMessage.length < SYSTEM_RULES.alertMessageMinLength ||
    cleanMessage.length > SYSTEM_RULES.alertMessageMaxLength
  ) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidAlertMessage);
  }

  const cleanSeverity = String(severity || "WARNING").trim().toUpperCase();
  if (!SYSTEM_RULES.alertSeverities.includes(cleanSeverity)) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidAlertSeverity);
  }

  return { title: cleanTitle, message: cleanMessage, severity: cleanSeverity };
}

export function validateCouncilInput({ code, name }, requireCode = true) {
  let cleanCode = null;
  if (requireCode) {
    cleanCode = String(code || "").trim().toUpperCase();
    if (!SYSTEM_RULES.councilCodeRegex.test(cleanCode)) {
      throw new SystemError(400, SYSTEM_MESSAGES.invalidCouncilCode);
    }
  }
  const cleanName = String(name || "").trim();
  if (
    cleanName.length < SYSTEM_RULES.councilNameMinLength ||
    cleanName.length > SYSTEM_RULES.councilNameMaxLength
  ) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidCouncilName);
  }
  return { code: cleanCode, name: cleanName };
}

export function validateDepartmentName(rawName) {
  const deptName = String(rawName || "").trim();
  if (
    deptName.length < SYSTEM_RULES.deptNameMinLength ||
    deptName.length > SYSTEM_RULES.deptNameMaxLength
  ) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidDeptName);
  }
  return deptName;
}

export function buildDeptIdCandidate(councilCode, deptName, attempt = 0) {
  const prefix = (councilCode || "NAT").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
  const words = deptName
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const baseSlug = (words[0] || "DEPT").slice(0, 10);
  const suffix =
    attempt === 0 ? "" : attempt <= 3 ? `-${attempt + 1}` : `-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
  return `${prefix}-${baseSlug}${suffix}`.slice(0, SYSTEM_RULES.deptIdMaxLength);
}

export function previewLogText(text, maxLen = SYSTEM_RULES.alertLogPreviewLength) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen)}...`;
}
