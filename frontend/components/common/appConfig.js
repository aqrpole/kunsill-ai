// Central app defaults — replace with Redux state hydrated by admin/auth API later
// swap maxClaimLimit and currentStaffUser to Redux selectors once auth/admin settings are wired):

export const staffConfig = {
  maxClaimLimit: 5,
  currentStaffUser: "Elena Vella",
  currentCouncil: "Santa Lucija",
};

export const ticketDropdowns = {
  sentiments: ["POSITIVE", "NEUTRAL", "NEGATIVE"],
  priorities: ["LOW", "MEDIUM", "HIGH", "URGENT"],
  departments: [
    "Waste Management",
    "Street Lighting",
    "Roads & Infrastructure",
    "General Council",
    "Enemalta Liaison",
  ],
};

// System/AI states: NEW -> AI_PENDING -> AI_SOLUTION
// Claimed tickets enter IN_PROGRESS -> RESOLVED (or ESCALATE) -> CLOSED
export const caseStatuses = [
  "NEW",
  "AI_PENDING",
  "AI_SOLUTION",
  "IN_PROGRESS",
  "ESCALATE",
  "RESOLVED",
  "CLOSED",
];

// Normal Submit progression (ESCALATE is triggered by the Escalate button)
export const nextStatusMap = {
  NEW: "AI_PENDING",
  AI_PENDING: "AI_SOLUTION",
  AI_SOLUTION: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
  ESCALATE: "RESOLVED",
  RESOLVED: "CLOSED",
};

export const preClaimStatuses = ["NEW", "AI_PENDING", "AI_SOLUTION"];

export const statusBadgeStyles = {
  NEW: "bg-slate-100 text-slate-800",
  AI_PENDING: "bg-indigo-100 text-indigo-800",
  AI_SOLUTION: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-sky-100 text-sky-900",
  ESCALATE: "bg-rose-100 text-rose-900",
  RESOLVED: "bg-emerald-100 text-emerald-900",
  CLOSED: "bg-slate-200 text-slate-700",
};

export const priorityBadgeStyles = {
  LOW: "bg-emerald-100 text-emerald-800",
  MEDIUM: "bg-amber-100 text-amber-800",
  HIGH: "bg-orange-100 text-orange-900",
  URGENT: "bg-red-600 text-white",
};

export const authMessages = {
  pendingApprovalTitle: "Account Pending Approval",
  pendingApprovalBody:
    "Your account has been registered, but a role has not been assigned yet. Please contact your Local Council Administrator or National Super Admin for approval before accessing the dashboard.",
  suspendedAccountTitle: "Account Suspended",
  suspendedAccountBody:
    "Your dashboard access is currently inactive. Please contact your administrator to restore your role.",
  genericServerError: "Internal server error. Please try again later.",
  invalidUsernameError: "Invalid username. Please check your username and try again.",
  ssoPlaceholderTitle: "MITA SSO Sign-In",
  ssoPlaceholderBody:
    "MITA Single Sign-On (SAML / OIDC) redirect will be enabled once deployment certificates and tenant endpoints are configured.",
  mitaEntraPlaceholderTitle: "MITA Microsoft Entra ID",
  mitaEntraPlaceholderBody:
    "Direct Microsoft Entra ID authentication for government staff will activate once the MITA App Registration client ID is provisioned.",
  checkingSession: "Checking session, please wait...",
  loggingInRedirect: "Logging in and opening your dashboard...",
  loadingWorkspace: "Verifying session and loading workspace...",
  loggingOutRedirect: "Please wait, signing you out...",
  emailFieldLabel: "Email",
  emailFieldPlaceholder: "name.surname@gov.mt",
};
// for login purposes
export const validationRules = {
  emailRegex       : /^[A-Za-z0-9][A-Za-z0-9._+-]*@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/,
  emailMaxLength   : 100,
  fullNameRegex    : /^[A-Za-z][A-Za-z\s'-]{1,79}$/,
  fullNameMinLength: 2,
  fullNameMaxLength: 80,
  usernameRegex    : /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  usernameMaxLength: 40,
};

export const validationMessages = {
  invalidFullName:
    "Full name must be 2 to 80 characters and contain only letters, spaces, hyphens, or apostrophes.",
  invalidEmail:
    "Enter a valid email address (e.g. name.surname@gov.mt), maximum 100 characters.",
};
// for System page tabs
export const systemPaginationOptions = [10, 20, 50];

export const systemValidationRules = {
  alertMessageMinLength: 5,
  alertMessageMaxLength: 300,
  councilCodeRegex: /^[A-Z0-9]{2,3}$/,
  councilCodeMaxLength: 3,
  councilNameMinLength: 2,
  councilNameMaxLength: 80,
  deptNameMinLength: 2,
  deptNameMaxLength: 120,
};

export const systemMessages = {
  noAssignedTabs:
    "No System configuration sections are currently assigned to your role.",
  selectCouncilPrompt:
    "Select a council or National scope above to view and manage its departments.",
  invalidAlertMessage:
    "Alert message must be between 5 and 300 characters.",
  invalidCouncilCode:
    "Council code must be 2 to 3 uppercase letters or digits (e.g. SLU).",
  invalidCouncilName:
    "Council name must be between 2 and 80 characters.",
  invalidDeptName:
    "Department name must be between 2 and 120 characters.",
  confirmDeleteAlert: "Permanently delete this system alert?",
  confirmDeleteCouncil: (name, code) =>
    `Permanently delete council "${name}" (${code})? This is blocked if departments or users exist.`,
  confirmDeleteDept: (name, id) =>
    `Permanently delete department "${name}" (${id})? This is blocked if users or cases are linked.`,
};
