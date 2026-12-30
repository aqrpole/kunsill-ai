const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const genericServerError = "Internal server error. Please try again.";

function buildHeaders(actorId) {
  return {
    "Content-Type": "application/json",
    "x-user-id": actorId || "",
  };
}

async function requestSystemApi(path, actorId, options = {}) {
  try {
    const res = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers: buildHeaders(actorId),
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      if (res.status >= 500) {
        console.error("System API server error:", { path, status: res.status, data });
        throw new Error(genericServerError);
      }
      console.warn("System API rejected request:", { path, status: res.status, data });
      throw new Error(data?.error || "Request could not be completed.");
    }
    return data;
  } catch (err) {
    if (err.message && err.message !== "Failed to fetch") throw err;
    console.error("System API network failure:", { path, err });
    throw new Error(genericServerError);
  }
}

// --- Alerts ---
export function fetchSystemAlerts(actorId, { page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  return requestSystemApi(`/api/v1/system/alerts?${params}`, actorId, { method: "GET" });
}

export function createSystemAlert(actorId, payload) {
  return requestSystemApi("/api/v1/system/alerts", actorId, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSystemAlert(actorId, id, payload) {
  return requestSystemApi(`/api/v1/system/alerts/${id}`, actorId, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleSystemAlertStatus(actorId, id, isActive) {
  return requestSystemApi(`/api/v1/system/alerts/${id}/status`, actorId, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function deleteSystemAlert(actorId, id) {
  return requestSystemApi(`/api/v1/system/alerts/${id}`, actorId, { method: "DELETE" });
}

// --- Councils ---
export function fetchSystemCouncils(actorId, { page = 1, limit = 10, search = "" } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) params.set("search", search.trim());
  return requestSystemApi(`/api/v1/system/councils?${params}`, actorId, { method: "GET" });
}

export function createSystemCouncil(actorId, payload) {
  return requestSystemApi("/api/v1/system/councils", actorId, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSystemCouncil(actorId, code, payload) {
  return requestSystemApi(`/api/v1/system/councils/${encodeURIComponent(code)}`, actorId, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleSystemCouncilStatus(actorId, code, isActive) {
  return requestSystemApi(`/api/v1/system/councils/${encodeURIComponent(code)}/status`, actorId, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function deleteSystemCouncil(actorId, code) {
  return requestSystemApi(`/api/v1/system/councils/${encodeURIComponent(code)}`, actorId, {
    method: "DELETE",
  });
}

// --- Departments ---
export function fetchSystemDepartments(actorId, { council = "", page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (council) params.set("council", council);
  return requestSystemApi(`/api/v1/system/departments?${params}`, actorId, { method: "GET" });
}

export function createSystemDepartment(actorId, payload) {
  return requestSystemApi("/api/v1/system/departments", actorId, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSystemDepartment(actorId, id, payload) {
  return requestSystemApi(`/api/v1/system/departments/${encodeURIComponent(id)}`, actorId, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleSystemDepartmentStatus(actorId, id, isActive) {
  return requestSystemApi(`/api/v1/system/departments/${encodeURIComponent(id)}/status`, actorId, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function deleteSystemDepartment(actorId, id) {
  return requestSystemApi(`/api/v1/system/departments/${encodeURIComponent(id)}`, actorId, {
    method: "DELETE",
  });
}
