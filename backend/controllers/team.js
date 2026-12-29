import {
  getTeamRecords,
  addTeamMember,
  editTeamMember,
  changeTeamMemberStatus,
  removeTeamMember,
} from "../services/teamService.js";
import { TeamError } from "../utils/teamPolicy.js";
import { logAudit, logAuditWarn, logAuditError } from "../utils/auditLogger.js";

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

function handleTeamError(event, err, req, res, extra = {}) {
  const meta = buildMeta(req, extra);
  if (err instanceof TeamError) {
    logAuditWarn(event, { ...meta, reason: err.message, statusCode: err.statusCode });
    return res.status(err.statusCode).json({ error: err.message });
  }
  if (err?.code === "23505") {
    logAuditWarn(event, { ...meta, reason: "Unique constraint violation" });
    return res.status(409).json({ error: "Email address already exists." });
  }
  if (err?.code === "23503") {
    logAuditWarn(event, { ...meta, reason: "Referenced by existing records" });
    return res.status(409).json({
      error: "Cannot delete user linked to existing cases or audit logs. Suspend instead.",
    });
  }
  logAuditError(event, err, meta);
  return res.status(500).json({ error: "Internal server error" });
}

export async function listTeam(req, res) {
  const search = String(req.query?.search || "");
  const council = String(req.query?.council || "ALL");
  const dept = String(req.query?.dept || "ALL");
  try {
    const payload = await getTeamRecords(req.authUser, { search, council, dept });
    logAudit("TEAM_FETCH", buildMeta(req, { mode: payload.mode, count: payload.users.length, dept }));
    return res.status(200).json(payload);
  } catch (err) {
    return handleTeamError("TEAM_FETCH_ERROR", err, req, res);
  }
}

export async function createTeamUser(req, res) {
  try {
    const user = await addTeamMember(req.authUser, req.body || {});
    logAudit("TEAM_USER_CREATED", buildMeta(req, {
      targetId: user.id, targetEmail: user.email, assignedRole: user.role, councilCode: user.councilCode,
    }));
    return res.status(201).json({ user });
  } catch (err) {
    return handleTeamError("TEAM_USER_CREATE_ERROR", err, req, res);
  }
}

export async function patchTeamUser(req, res) {
  const targetId = req.params.id;
  try {
    const user = await editTeamMember(req.authUser, targetId, req.body || {});
    logAudit("TEAM_USER_UPDATED", buildMeta(req, {
      targetId: user.id, targetEmail: user.email, role: user.role, status: user.accountStatus,
    }));
    return res.status(200).json({ user });
  } catch (err) {
    return handleTeamError("TEAM_USER_UPDATE_ERROR", err, req, res, { targetId });
  }
}

export async function patchTeamUserStatus(req, res) {
  const targetId = req.params.id;
  const action = req.body?.action;
  const role = req.body?.role || null;
  try {
    const user = await changeTeamMemberStatus(req.authUser, targetId, action, role);
    logAudit("TEAM_USER_STATUS_CHANGED", buildMeta(req, {
      targetId: user.id, targetEmail: user.email, action, status: user.accountStatus, role: user.role,
    }));
    return res.status(200).json({ user });
  } catch (err) {
    return handleTeamError("TEAM_USER_STATUS_ERROR", err, req, res, { targetId, action });
  }
}

export async function deleteTeamUser(req, res) {
  const targetId = req.params.id;
  try {
    const removed = await removeTeamMember(req.authUser, targetId);
    logAudit("TEAM_USER_DELETED", buildMeta(req, { targetId, targetEmail: removed?.email }));
    return res.status(200).json({ deleted: removed });
  } catch (err) {
    return handleTeamError("TEAM_USER_DELETE_ERROR", err, req, res, { targetId });
  }
}
