import {
  getActiveMarqueePayload,
  authenticateByUsername,
} from "../services/authService.js";
import {
  logAudit,
  logAuditWarn,
  logAuditError,
} from "../utils/auditLogger.js";

function getRequestMeta(req) {
  return {
    ip: req.ip || req.headers["x-forwarded-for"] || "unknown",
    userAgent: req.headers["user-agent"] || "unknown",
    path: req.originalUrl,
  };
}

export async function getActiveAlerts(req, res) {
  const meta = getRequestMeta(req);
  try {
    const payload = await getActiveMarqueePayload();
    logAudit("ALERTS_ACTIVE_FETCH", {
      ...meta,
      count: payload.alerts.length,
      isFallback: payload.isFallback,
    });
    return res.status(200).json(payload);
  } catch (err) {
    logAuditError("ALERTS_ACTIVE_ERROR", err, meta);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function loginUser(req, res) {
  const meta = getRequestMeta(req);
  const username = String(req.body?.username || "").trim();

  if (!username) {
    logAuditWarn("LOGIN_MISSING_USERNAME", meta);
    return res.status(400).json({ error: "Username is required." });
  }

  try {
    logAudit("LOGIN_ATTEMPT", { ...meta, username });
    const result = await authenticateByUsername(username);

    if (!result) {
      logAuditWarn("LOGIN_USER_NOT_FOUND", { ...meta, username });
      return res.status(401).json({ error: "Invalid username." });
    }

    if (!result.accessGranted) {
      logAuditWarn("LOGIN_BLOCKED_NULL_ROLE", {
        ...meta,
        userId: result.user.id,
        username: result.user.username,
        accountStatus: result.user.accountStatus,
      });
      return res.status(200).json(result);
    }

    logAudit("LOGIN_SUCCESS", {
      ...meta,
      userId: result.user.id,
      username: result.user.username,
      role: result.user.role,
      councilCode: result.user.councilCode,
    });
    return res.status(200).json(result);
  } catch (err) {
    logAuditError("LOGIN_SERVER_ERROR", err, { ...meta, username });
    return res.status(500).json({ error: "Internal server error" });
  }
}
