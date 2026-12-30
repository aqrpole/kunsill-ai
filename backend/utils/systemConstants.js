// for setting, left nav page
export const SYSTEM_PAGINATION = {
  allowedLimits: [10, 20, 50],
  defaultLimit: 10,
  defaultPage: 1,
};

export const SYSTEM_RULES = {
  alertTitleMinLength: 2,
  alertTitleMaxLength: 140,
  alertMessageMinLength: 5,
  alertMessageMaxLength: 300,
  alertSeverities: ["INFO", "WARNING", "URGENT"],
  alertLogPreviewLength: 55,
  councilCodeRegex: /^[A-Z0-9]{2,3}$/,
  councilNameMinLength: 2,
  councilNameMaxLength: 80,
  deptIdMaxLength: 32,
  deptNameMinLength: 2,
  deptNameMaxLength: 120,
};

export const SYSTEM_MESSAGES = {
  forbiddenAlerts: "Only IT Support, Council Admins, and Super Admins can manage system alerts.",
  forbiddenCouncils: "Only Super Admins and National IT Support can manage councils.",
  forbiddenDepartments: "Only IT Support, Council Admins, and Super Admins can manage departments.",
  forbiddenDepartmentScope: "You can only manage departments within your own council.",
  invalidAlertId: "Invalid system alert ID.",
  invalidAlertTitle: "Alert title must be between 2 and 140 characters.",
  invalidAlertMessage: "Alert message must be between 5 and 300 characters.",
  invalidAlertSeverity: "Severity must be INFO, WARNING, or URGENT.",
  alertNotFound: "System alert not found.",
  invalidCouncilCode: "Council code must be 2 to 3 uppercase letters or digits (e.g. SLU).",
  invalidCouncilName: "Council name must be between 2 and 80 characters.",
  councilNotFound: "Council not found.",
  councilDuplicate: "A council with this code or name already exists.",
  councilHasDepartments:
    "Cannot delete this council because departments exist under it. Remove or deactivate them first.",
  councilInUse:
    "Cannot delete this council because users, cases, or records are linked to it. Deactivate it instead.",
  invalidDeptId: "Invalid department ID.",
  invalidDeptName: "Department name must be between 2 and 120 characters.",
  deptNotFound: "Department not found.",
  deptDuplicate: "A department with this name already exists in this scope.",
  deptHasUsersOrCases:
    "Cannot delete this department because users or cases are linked to it. Deactivate it instead.",
  invalidStatusFlag: "isActive must be a boolean value.",
};
