import { SYSTEM_MESSAGES, SYSTEM_RULES } from "../utils/systemConstants.js";
import {
  SystemError,
  isNationalOperator,
  assertCanManageAlerts,
  assertCanManageCouncils,
  assertCanManageDepartments,
  parsePagination,
  parseBooleanStatus,
  validateAlertInput,
  validateCouncilInput,
  validateDepartmentName,
  buildDeptIdCandidate,
} from "../utils/systemPolicy.js";
import {
  findAlertsPaginated,
  findAlertById,
  insertSystemAlert,
  updateSystemAlertById,
  updateSystemAlertStatus,
  deleteSystemAlertById,
} from "../models/systemAlerts.js";
import {
  findCouncilsPaginated,
  findAllCouncilsMinimal,
  findCouncilRecordByCode,
  insertCouncil,
  updateCouncilName,
  updateCouncilStatus,
  countCouncilDependencies,
  deleteCouncilByCode,
} from "../models/systemCouncils.js";
import {
  findDepartmentsPaginated,
  findDepartmentRecordById,
  existsDepartmentId,
  insertDepartment,
  updateDepartmentName,
  updateDepartmentStatus,
  countDepartmentDependencies,
  deleteDepartmentById,
} from "../models/systemDepartments.js";

const mapAlertDto = (r) => ({
  id: Number(r.id),
  title: r.title,
  message: r.message,
  severity: r.severity,
  isActive: r.is_active,
  createdBy: r.created_by || null,
  createdByName: r.created_by_name || null,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const mapCouncilDto = (r) => ({
  code: r.code,
  name: r.name,
  isActive: r.is_active,
  createdAt: r.created_at,
});

const mapDeptDto = (r) => ({
  id: r.id,
  councilCode: r.council_code,
  councilName: r.council_name,
  deptName: r.dept_name,
  isActive: r.is_active,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

function parseAlertId(rawId) {
  const clean = String(rawId || "").trim();
  if (!/^\d+$/.test(clean)) throw new SystemError(400, SYSTEM_MESSAGES.invalidAlertId);
  return Number.parseInt(clean, 10);
}

// ==================== ALERTS ====================
export async function listSystemAlerts(actor, query) {
  assertCanManageAlerts(actor);
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await findAlertsPaginated({ limit, offset });
  return { items: rows.map(mapAlertDto), total, page, limit };
}

export async function addSystemAlert(actor, body) {
  assertCanManageAlerts(actor);
  const valid = validateAlertInput(body || {});
  const created = await insertSystemAlert({ ...valid, createdBy: actor.id });
  return mapAlertDto(created);
}

export async function editSystemAlert(actor, rawId, body) {
  assertCanManageAlerts(actor);
  const id = parseAlertId(rawId);
  const existing = await findAlertById(id);
  if (!existing) throw new SystemError(404, SYSTEM_MESSAGES.alertNotFound);

  const valid = validateAlertInput({
    title: body?.title ?? existing.title,
    message: body?.message,
    severity: body?.severity ?? existing.severity,
  });
  const updated = await updateSystemAlertById(id, valid);
  return mapAlertDto(updated);
}

export async function setSystemAlertStatus(actor, rawId, rawIsActive) {
  assertCanManageAlerts(actor);
  const id = parseAlertId(rawId);
  const isActive = parseBooleanStatus(rawIsActive);
  const updated = await updateSystemAlertStatus(id, isActive);
  if (!updated) throw new SystemError(404, SYSTEM_MESSAGES.alertNotFound);
  return mapAlertDto(updated);
}

export async function removeSystemAlert(actor, rawId) {
  assertCanManageAlerts(actor);
  const id = parseAlertId(rawId);
  const deleted = await deleteSystemAlertById(id);
  if (!deleted) throw new SystemError(404, SYSTEM_MESSAGES.alertNotFound);
  return deleted;
}

// ==================== COUNCILS ====================
export async function listSystemCouncils(actor, query) {
  assertCanManageCouncils(actor);
  const { page, limit, offset } = parsePagination(query);
  const search = String(query?.search || "").trim();
  const { rows, total } = await findCouncilsPaginated({ search, limit, offset });
  return { items: rows.map(mapCouncilDto), total, page, limit };
}

export async function addSystemCouncil(actor, body) {
  assertCanManageCouncils(actor);
  const valid = validateCouncilInput(body || {}, true);
  const created = await insertCouncil(valid);
  return mapCouncilDto(created);
}

export async function editSystemCouncil(actor, rawCode, body) {
  assertCanManageCouncils(actor);
  const code = String(rawCode || "").trim().toUpperCase();
  if (!SYSTEM_RULES.councilCodeRegex.test(code)) {
    throw new SystemError(400, SYSTEM_MESSAGES.invalidCouncilCode);
  }
  const { name } = validateCouncilInput(body || {}, false);
  const updated = await updateCouncilName(code, name);
  if (!updated) throw new SystemError(404, SYSTEM_MESSAGES.councilNotFound);
  return mapCouncilDto(updated);
}

export async function setSystemCouncilStatus(actor, rawCode, rawIsActive) {
  assertCanManageCouncils(actor);
  const code = String(rawCode || "").trim().toUpperCase();
  const isActive = parseBooleanStatus(rawIsActive);
  const updated = await updateCouncilStatus(code, isActive);
  if (!updated) throw new SystemError(404, SYSTEM_MESSAGES.councilNotFound);
  return mapCouncilDto(updated);
}

export async function removeSystemCouncil(actor, rawCode) {
  assertCanManageCouncils(actor);
  const code = String(rawCode || "").trim().toUpperCase();
  const existing = await findCouncilRecordByCode(code);
  if (!existing) throw new SystemError(404, SYSTEM_MESSAGES.councilNotFound);

  const deps = await countCouncilDependencies(code);
  if (deps.dept_count > 0) throw new SystemError(409, SYSTEM_MESSAGES.councilHasDepartments);
  if (deps.user_count > 0 || deps.case_count > 0 || deps.fact_count > 0) {
    throw new SystemError(409, SYSTEM_MESSAGES.councilInUse);
  }
  return deleteCouncilByCode(code);
}

// ==================== DEPARTMENTS ====================
async function generateUniqueDeptId(councilCode, deptName) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = buildDeptIdCandidate(councilCode, deptName, attempt);
    if (!(await existsDepartmentId(candidate))) return candidate;
  }
  throw new SystemError(500, "Could not generate a unique department ID.");
}

export async function listSystemDepartments(actor, query) {
  if (Number(actor?.roleRank || 0) < 3) {
    throw new SystemError(403, SYSTEM_MESSAGES.forbiddenDepartments);
  }
  const { page, limit, offset } = parsePagination(query);
  const national = isNationalOperator(actor);
  const councils = national ? await findAllCouncilsMinimal() : [];

  const rawCouncil = String(query?.council || "").trim().toUpperCase();
  if (national && !rawCouncil) {
    return { items: [], total: 0, page, limit, councils };
  }

  const targetScope = national ? (rawCouncil === "NATIONAL" ? null : rawCouncil) : actor.councilCode;
  assertCanManageDepartments(actor, targetScope);

  const { rows, total } = await findDepartmentsPaginated({ councilCode: targetScope, limit, offset });
  return { items: rows.map(mapDeptDto), total, page, limit, councils };
}

export async function addSystemDepartment(actor, body) {
  const national = isNationalOperator(actor);
  const rawCode = body?.councilCode ? String(body.councilCode).trim().toUpperCase() : null;
  const councilCode = national ? rawCode : actor.councilCode;
  assertCanManageDepartments(actor, councilCode);

  const deptName = validateDepartmentName(body?.deptName);
  let councilName = "National";
  if (councilCode) {
    const council = await findCouncilRecordByCode(councilCode);
    if (!council) throw new SystemError(400, SYSTEM_MESSAGES.councilNotFound);
    councilName = council.name;
  }

  const id = await generateUniqueDeptId(councilCode, deptName);
  const created = await insertDepartment({ id, councilCode, councilName, deptName });
  return mapDeptDto(created);
}

export async function editSystemDepartment(actor, rawId, body) {
  const id = String(rawId || "").trim();
  const existing = await findDepartmentRecordById(id);
  if (!existing) throw new SystemError(404, SYSTEM_MESSAGES.deptNotFound);
  assertCanManageDepartments(actor, existing.council_code);

  const deptName = validateDepartmentName(body?.deptName);
  const updated = await updateDepartmentName(id, deptName);
  return mapDeptDto(updated);
}

export async function setSystemDepartmentStatus(actor, rawId, rawIsActive) {
  const id = String(rawId || "").trim();
  const existing = await findDepartmentRecordById(id);
  if (!existing) throw new SystemError(404, SYSTEM_MESSAGES.deptNotFound);
  assertCanManageDepartments(actor, existing.council_code);

  const isActive = parseBooleanStatus(rawIsActive);
  const updated = await updateDepartmentStatus(id, isActive);
  return mapDeptDto(updated);
}

export async function removeSystemDepartment(actor, rawId) {
  const id = String(rawId || "").trim();
  const existing = await findDepartmentRecordById(id);
  if (!existing) throw new SystemError(404, SYSTEM_MESSAGES.deptNotFound);
  assertCanManageDepartments(actor, existing.council_code);

  const deps = await countDepartmentDependencies(id);
  if (deps.user_count > 0 || deps.case_count > 0) {
    throw new SystemError(409, SYSTEM_MESSAGES.deptHasUsersOrCases);
  }
  return deleteDepartmentById(id);
}
