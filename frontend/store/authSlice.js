import { createSlice } from "@reduxjs/toolkit";

export const AUTH_STORAGE_KEY = "kunsillAiAuthSession";

export function readStoredSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.user?.id || !parsed?.user?.role) return null;
    return parsed;
  } catch (err) {
    console.error("Failed to read stored session:", err);
    return null;
  }
}

function writeStoredSession(payload) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error("Failed to persist session:", err);
  }
}

function clearStoredSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (err) {
    console.error("Failed to clear session:", err);
  }
}

const initialState = {
	user: null,
	metadata: { departments: [], councils: [], marqueeText: "" },
	hydrated: false,
	isLoggingOut: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthSession(state, action) {
      const { user, metadata } = action.payload;
      state.user = user;
      state.metadata = metadata || { departments: [], councils: [], marqueeText: "" };
      state.hydrated = true;
      writeStoredSession({ user: state.user, metadata: state.metadata });
      state.isLoggingOut = false;
    },
    hydrateAuthSession(state, action) {
      const stored = action.payload;
      if (stored?.user?.role) {
        state.user = stored.user;
        state.metadata = stored.metadata || { departments: [], councils: [], marqueeText: "" };
      }
      state.hydrated = true;
      state.isLoggingOut = false;
    },
    logoutAuthSession(state) {
      state.user = null;
      state.metadata = { departments: [], councils: [], marqueeText: "" };
      state.hydrated = true;
      clearStoredSession();
      state.isLoggingOut = true;
    },
  },
});

export const { setAuthSession, hydrateAuthSession, logoutAuthSession } = authSlice.actions;
export default authSlice.reducer;
