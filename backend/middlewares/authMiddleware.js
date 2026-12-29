/* Active User Auth Middleware
 */
import { runQuery } from "../config/dbConfig.js";
import { logAuditWarn, logAuditError } from "../utils/auditLogger.js";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function requireActiveUser(req, res, next) {
  const actorId = String(req.headers["x-user-id"] || "").trim();
  const meta = { ip: req.ip, path: req.originalUrl, actorId };

  if (!uuidRegex.test(actorId)) {
    logAuditWarn("AUTH_MISSING_OR_INVALID_HEADER", meta);
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
	  const { rows } = await runQuery(
		  `SELECT id, username, email, full_name, role, account_status,
		     council_code, council_name, dept_id, get_role_rank(role) AS role_rank
		   FROM users WHERE id = $1 LIMIT 1`,
		  [actorId]
	  );
	  const user = rows[0];

	  if (!user || !user.role || user.account_status !== "ACTIVE") {
		  logAuditWarn("AUTH_INACTIVE_OR_UNKNOWN_ACTOR", meta);
		  return res.status(403).json({ error: "Active user role required." });
	  }

	  req.authUser = {
		  id: user.id,
		  email: user.email,
		  username: user.username,
		  fullName: user.full_name,
		  role: user.role,
		  roleRank: Number(user.role_rank || 0),
		  councilCode: user.council_code,
		  councilName: user.council_name,
		  deptId: user.dept_id,
	  };
	  return next();
  } catch (err) {
    logAuditError("AUTH_MIDDLEWARE_ERROR", err, meta);
    return res.status(500).json({ error: "Internal server error" });
  }
}
