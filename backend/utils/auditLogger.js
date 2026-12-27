function formatAuditEntry(level, event, details = {}) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...details,
  });
}

export function logAudit(event, details = {}) {
  console.log(formatAuditEntry("INFO", event, details));
}

export function logAuditWarn(event, details = {}) {
  console.warn(formatAuditEntry("WARN", event, details));
}

export function logAuditError(event, error, details = {}) {
  console.error(
    formatAuditEntry("ERROR", event, {
      ...details,
      errorMessage: error?.message || "Unknown error",
      errorStack: error?.stack || null,
    })
  );
}
