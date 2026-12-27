import { authMessages } from "../common/appConfig";

// Set NEXT_PUBLIC_API_BASE_URL in .env.local (e.g., http://192.168.1.150:4000) if not using Next.js rewrites
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";

export async function fetchActiveMarqueeAlert () {
	try {
		const res = await fetch(`${apiBaseUrl}/api/v1/alerts/active`, {
			cache: "no-store",
		});
		const data = await res.json().catch(() => null);
		if (!res.ok) {
			console.error("Failed to fetch active alerts:", { status: res.status, data });
			return "";
		}
		return data?.marqueeText || "";
	} catch (err) {
		console.error("Network error fetching active alerts:", err);
		return "";
	}
}

export async function loginWithUsername({ username, password }) {
  /* === FUTURE AUTH TOKEN MICROSERVICE (uncomment when token service is introduced) ===
  const authRes = await fetch(`${apiBaseUrl}/api/v1/auth-service/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  if (!authRes.ok) throw new Error(authMessages.genericServerError);
  ==================================================================================== */

  try {
    const res = await fetch(`${apiBaseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json().catch(() => null);

    if (res.status === 400 || res.status === 401) {
      console.error("Login rejected:", { status: res.status, data });
      throw new Error(authMessages.invalidUsernameError);
    }

    if (!res.ok || !data) {
      console.error("Login server error:", { status: res.status, data });
      throw new Error(authMessages.genericServerError);
    }

    return data;
  } catch (err) {
    if (err.message === authMessages.invalidUsernameError) throw err;
    console.error("Unexpected login failure:", err);
    throw new Error(authMessages.genericServerError);
  }
}

export async function triggerExternalLogin(provider) {
  /* === FUTURE SSO / MITA ENTRA ID REDIRECT ===
  const endpoint = provider === "MITA_ENTRA"
    ? `${apiBaseUrl}/api/v1/auth/mita-entra/start`
    : `${apiBaseUrl}/api/v1/auth/sso/start`;
  const res = await fetch(endpoint, { credentials: "include" });
  const { redirectUrl } = await res.json();
  window.location.href = redirectUrl;
  ============================================= */
  return { provider, ready: false };
}
