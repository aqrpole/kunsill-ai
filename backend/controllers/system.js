// for settings/system, left nav page
import { SYSTEM_MESSAGES } from "../utils/systemConstants.js";
import { SystemError, previewLogText } from "../utils/systemPolicy.js";
import { logAudit, logAuditWarn, logAuditError } from "../utils/auditLogger.js";
import {
  listSystemAlerts,
  addSystemAlert,
  editSystemAlert,
  setSystemAlertStatus,
  removeSystemAlert,
  listSystemCouncils,
  addSystemCouncil,
  editSystemCouncil,
  setSystemCouncilStatus,
  removeSystemCouncil,
  listSystemDepartments,
  addSystemDepartment,
  editSystemDepartment,
  setSystemDepartmentStatus,
  removeSystemDepartment,
} from "../services/systemService.js";

function buildMeta(req, extra = {}) {
  return {
    ip: req.ip || req.headers["x-forwarded-for"] || "unknown",
    path: req.originalUrl,
    actorId: req.authUser?.id,
    actorEmail: req.authUser?.email,
    actorRole: req.authUser?.role,
    ...extra,
  };
}

function handleError(event, err, req, res, conflictMsgs = {}, extra = {}) {
  const meta = buildMeta(req, extra);
  if (err instanceof SystemError) {
    logAuditWarn(event, { ...meta, reason: err.message, statusCode: err.statusCode });
    return res.status(err.statusCode).json({ error: err.message });
  }
  if (err?.code === "23505") {
    const msg = conflictMsgs.duplicate || "A duplicate record already exists.";
    logAuditWarn(event, { ...meta, reason: msg });
    return res.status(409).json({ error: msg });
  }
  if (err?.code === "23503") {
    const msg = conflictMsgs.inUse || "Record is referenced elsewhere and cannot be deleted.";
    logAuditWarn(event, { ...meta, reason: msg });
    return res.status(409).json({ error: msg });
  }
  logAuditError(event, err, meta);
  return res.status(500).json({ error: "Internal server error" });
}

// ==================== ALERTS ====================
export async function getAlerts(req, res) {
  try {
    const data = await listSystemAlerts(req.authUser, req.query);
    return res.status(200).json(data);
  } catch (err) {
    return handleError("SYSTEM_ALERTS_LIST_ERROR", err, req, res);
  }
}

export async function postAlert(req, res) {
  try {
    const item = await addSystemAlert(req.authUser, req.body);
    logAudit("SYSTEM_ALERT_CREATED", buildMeta(req, {
      alertId: item.id, severity: item.severity, messagePreview: previewLogText(item.message),
    }));
    return res.status(201).json({ item });
  } catch (err) {
    return handleError("SYSTEM_ALERT_CREATE_ERROR", err, req, res);
  }
}

export async function patchAlert(req, res) {
  try {
    const item = await editSystemAlert(req.authUser, req.params.id, req.body);
    logAudit("SYSTEM_ALERT_UPDATED", buildMeta(req, {
      alertId: item.id, severity: item.severity, messagePreview: previewLogText(item.message),
    }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError("SYSTEM_ALERT_UPDATE_ERROR", err, req, res, {}, { alertId: req.params.id });
  }
}

export async function patchAlertStatus(req, res) {
  try {
    const item = await setSystemAlertStatus(req.authUser, req.params.id, req.body?.isActive);
    logAudit("SYSTEM_ALERT_STATUS_CHANGED", buildMeta(req, {
      alertId: item.id, isActive: item.isActive, messagePreview: previewLogText(item.message),
    }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError("SYSTEM_ALERT_STATUS_ERROR", err, req, res, {}, { alertId: req.params.id });
  }
}

export async function deleteAlert(req, res) {
  try {
    const deleted = await removeSystemAlert(req.authUser, req.params.id);
    logAudit("SYSTEM_ALERT_DELETED", buildMeta(req, {
      alertId: Number(deleted.id), messagePreview: previewLogText(deleted.message),
    }));
    return res.status(200).json({ deleted });
  } catch (err) {
    return handleError("SYSTEM_ALERT_DELETE_ERROR", err, req, res, {}, { alertId: req.params.id });
  }
}

// ==================== COUNCILS ====================
export async function getCouncils(req, res) {
  try {
    const data = await listSystemCouncils(req.authUser, req.query);
    return res.status(200).json(data);
  } catch (err) {
    return handleError("SYSTEM_COUNCILS_LIST_ERROR", err, req, res);
  }
}

export async function postCouncil(req, res) {
  try {
    const item = await addSystemCouncil(req.authUser, req.body);
    logAudit("SYSTEM_COUNCIL_CREATED", buildMeta(req, { councilCode: item.code, councilName: item.name }));
    return res.status(201).json({ item });
  } catch (err) {
    return handleError("SYSTEM_COUNCIL_CREATE_ERROR", err, req, res, { duplicate: SYSTEM_MESSAGES.councilDuplicate });
  }
}

export async function patchCouncil(req, res) {
  try {
    const item = await editSystemCouncil(req.authUser, req.params.code, req.body);
    logAudit("SYSTEM_COUNCIL_UPDATED", buildMeta(req, { councilCode: item.code, councilName: item.name }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError(
      "SYSTEM_COUNCIL_UPDATE_ERROR", err, req, res,
      { duplicate: SYSTEM_MESSAGES.councilDuplicate },
      { councilCode: req.params.code }
    );
  }
}

export async function patchCouncilStatus(req, res) {
  try {
    const item = await setSystemCouncilStatus(req.authUser, req.params.code, req.body?.isActive);
    logAudit("SYSTEM_COUNCIL_STATUS_CHANGED", buildMeta(req, {
      councilCode: item.code, councilName: item.name, isActive: item.isActive,
    }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError("SYSTEM_COUNCIL_STATUS_ERROR", err, req, res, {}, { councilCode: req.params.code });
  }
}

export async function deleteCouncil(req, res) {
  try {
    const deleted = await removeSystemCouncil(req.authUser, req.params.code);
    logAudit("SYSTEM_COUNCIL_DELETED", buildMeta(req, { councilCode: deleted.code, councilName: deleted.name }));
    return res.status(200).json({ deleted });
  } catch (err) {
    return handleError(
      "SYSTEM_COUNCIL_DELETE_ERROR", err, req, res,
      { inUse: SYSTEM_MESSAGES.councilInUse },
      { councilCode: req.params.code }
    );
  }
}

// ==================== DEPARTMENTS ====================
export async function getDepartments(req, res) {
  try {
    const data = await listSystemDepartments(req.authUser, req.query);
    return res.status(200).json(data);
  } catch (err) {
    return handleError("SYSTEM_DEPTS_LIST_ERROR", err, req, res);
  }
}

export async function postDepartment(req, res) {
  try {
    const item = await addSystemDepartment(req.authUser, req.body);
    logAudit("SYSTEM_DEPT_CREATED", buildMeta(req, {
      councilCode: item.councilCode || "NATIONAL", deptId: item.id, deptName: item.deptName,
    }));
    return res.status(201).json({ item });
  } catch (err) {
    return handleError("SYSTEM_DEPT_CREATE_ERROR", err, req, res, { duplicate: SYSTEM_MESSAGES.deptDuplicate });
  }
}

export async function patchDepartment(req, res) {
  try {
    const item = await editSystemDepartment(req.authUser, req.params.id, req.body);
    logAudit("SYSTEM_DEPT_UPDATED", buildMeta(req, {
      councilCode: item.councilCode || "NATIONAL", deptId: item.id, deptName: item.deptName,
    }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError(
      "SYSTEM_DEPT_UPDATE_ERROR", err, req, res,
      { duplicate: SYSTEM_MESSAGES.deptDuplicate },
      { deptId: req.params.id }
    );
  }
}

export async function patchDepartmentStatus(req, res) {
  try {
    const item = await setSystemDepartmentStatus(req.authUser, req.params.id, req.body?.isActive);
    logAudit("SYSTEM_DEPT_STATUS_CHANGED", buildMeta(req, {
      councilCode: item.councilCode || "NATIONAL", deptId: item.id, deptName: item.deptName, isActive: item.isActive,
    }));
    return res.status(200).json({ item });
  } catch (err) {
    return handleError("SYSTEM_DEPT_STATUS_ERROR", err, req, res, {}, { deptId: req.params.id });
  }
}

export async function deleteDepartment(req, res) {
  try {
    const deleted = await removeSystemDepartment(req.authUser, req.params.id);
    logAudit("SYSTEM_DEPT_DELETED", buildMeta(req, {
      councilCode: deleted.council_code || "NATIONAL", deptId: deleted.id, deptName: deleted.dept_name,
    }));
    return res.status(200).json({ deleted });
  } catch (err) {
    return handleError(
      "SYSTEM_DEPT_DELETE_ERROR", err, req, res,
      { inUse: SYSTEM_MESSAGES.deptHasUsersOrCases },
      { deptId: req.params.id }
    );
  }
}
