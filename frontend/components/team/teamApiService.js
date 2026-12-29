const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
const genericServerError = "Internal server error. Please try again.";
const defaultUserPassword = "f"; //PASSWORD-IGNORE

function buildHeaders(actorId) {
  return {
    "Content-Type": "application/json",
    "x-user-id": actorId || "",
  };
}

async function requestTeamApi(path, actorId, options = {}) {
  try {
    const res = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      headers: buildHeaders(actorId),
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      if (res.status >= 500) {
        console.error("Team API server error:", { path, status: res.status, data });
        throw new Error(genericServerError);
      }
      console.warn("Team API rejected request:", { path, status: res.status, data });
      throw new Error(data?.error || "Request could not be completed.");
    }
    return data;
  } catch (err) {
    if (err.message && err.message !== "Failed to fetch") throw err;
    console.error("Team API network failure:", { path, err });
    throw new Error(genericServerError);
  }
}

export function fetchTeamRecords(actorId, { search = "", council = "ALL", dept = "ALL" } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (council && council !== "ALL") params.set("council", council);
  if (dept && dept !== "ALL") params.set("dept", dept);
  const query = params.toString() ? `?${params.toString()}` : "";
  return requestTeamApi(`/api/v1/team${query}`, actorId, { method: "GET" });
}

export function createTeamMember(actorId, payload) {
  return requestTeamApi("/api/v1/team", actorId, {
    method: "POST",
    body: JSON.stringify({ ...payload, password: defaultUserPassword }),
  });
}

export function updateTeamMember(actorId, userId, payload) {
  return requestTeamApi(`/api/v1/team/${userId}`, actorId, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function updateTeamMemberStatus(actorId, userId, action, role = null) {
  return requestTeamApi(`/api/v1/team/${userId}/status`, actorId, {
    method: "PATCH",
    body: JSON.stringify({ action, ...(role ? { role } : {}) }),
  });
}

export function deleteTeamMember(actorId, userId) {
  return requestTeamApi(`/api/v1/team/${userId}`, actorId, {
    method: "DELETE",
  });
}
