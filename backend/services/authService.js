import {
  findUserByUsername,
  findDepartmentsByScope,
  findActiveCouncils,
} from "../models/auth.js";
import { findActiveSystemAlerts } from "../models/alert.js";

const SEVERITY_PRIORITY = {
  URGENT: 1,
  WARNING: 2,
  INFO: 3,
};

export async function getActiveMarqueePayload() {
  const alerts = await findActiveSystemAlerts();
  if (!alerts.length) {
    return {
      alerts: [],
      marqueeText: "",
      severity: null,
      isFallback: false,
    };
  }

  const sortedAlerts = [...alerts].sort(
    (a, b) => (SEVERITY_PRIORITY[a.severity] || 99) - (SEVERITY_PRIORITY[b.severity] || 99)
  );

  const marqueeText = sortedAlerts
    .map((item) => `[${item.severity || "WARNING"}] ${item.title}: ${item.message}`)
    .join("   •   ");

  return {
    alerts: sortedAlerts,
    marqueeText,
    severity: sortedAlerts[0].severity || "WARNING",
    isFallback: false,
  };
}

function mapUserDto(row) {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    email: row.email,
    dob: row.dob,
    role: row.role,
    lastRole: row.last_role,
    roleRank: Number(row.role_rank || 0),
    accountStatus: row.account_status,
    councilCode: row.council_code,
    councilName: row.council_name,
    deptId: row.dept_id,
    bossId: row.boss_id,
    maxClaimLimit: row.max_claim_limit || 5,
    authProvider: row.auth_provider,
  };
}

export async function authenticateByUsername(rawUsername) {
  const cleanUsername = String(rawUsername || "").trim();
  const userRow = await findUserByUsername(cleanUsername);
  if (!userRow) return null;

  const user = mapUserDto(userRow);
  if (!user.role) {
    return { accessGranted: false, user, metadata: null };
  }

  const [departments, councils, alertData] = await Promise.all([
    findDepartmentsByScope(user.councilCode),
    findActiveCouncils(),
    getActiveMarqueePayload(),
  ]);

  return {
    accessGranted: true,
    user,
    metadata: {
      departments: departments.map((d) => ({
        id: d.id,
        councilCode: d.council_code,
        councilName: d.council_name,
        deptName: d.dept_name,
      })),
      councils,
      marqueeText: alertData.marqueeText,
    },
  };
}
