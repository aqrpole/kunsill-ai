"use client";

import { useState }                                              from "react";
import { Lock, User, KeyRound, Building2, Loader2, AlertCircle } from "lucide-react";

import { authMessages }                                          from "../common/appConfig";

export default function LoginCard({ loading, error, onSubmit, onProviderClick }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  function handleFormSubmit(e) {
    e.preventDefault();
    onSubmit({ username: username.trim(), password });
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-bold text-slate-900">Kunsill AI Staff Portal</h1>
        <p className="text-xs text-slate-500">
          Sign in with your username or government identity provider
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">{authMessages.emailFieldLabel}</span>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={authMessages.emailFieldPlaceholder}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </label>

        <label className="block">
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">Password</span>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Optional in staging demo"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:bg-slate-400 transition"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase">
          <span className="bg-white px-2.5 font-semibold text-slate-400">
            Government Identity
          </span>
        </div>
      </div>

      {/* Two centered columns: SSO and MITA Entra ID */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onProviderClick("MITA_SSO")}
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:bg-blue-50/50 transition"
        >
          <KeyRound className="h-5 w-5 text-blue-800" />
          <span>SSO</span>
        </button>

        <button
          type="button"
          onClick={() => onProviderClick("MITA_ENTRA")}
          className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-800 hover:border-blue-600 hover:bg-blue-50/50 transition"
        >
          <Building2 className="h-5 w-5 text-sky-700" />
          <span>MITA Entra ID</span>
        </button>
      </div>
    </div>
  );
}
