"use client";

import { Search, Loader2 } from "lucide-react";

export default function CaseHistorySearchBar({
  ticketId,
  onTicketIdChange,
  onSearchSubmit,
  loading,
  error,
}) {
  return (
    <div className="mx-auto w-full max-w-2xl text-center">
      <h2 className="text-xl font-bold text-slate-900">Case History Lookup</h2>
      <p className="mt-1 text-xs sm:text-sm text-slate-500">
        Enter any ticket ID to inspect its full lifecycle from New to Resolved.
      </p>

      <form onSubmit={onSearchSubmit} className="mt-4">
        <div className="flex w-full items-center rounded-2xl border border-slate-300 bg-white p-1.5 shadow-sm focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/20">
          <input
            type="text"
            value={ticketId}
            onChange={(e) => onTicketIdChange(e.target.value)}
            placeholder="Ticket ID e.g. SLU-WB-2612150915-01K"
            aria-label="Ticket ID"
            required
            className="w-full bg-transparent px-4 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-800 px-4 sm:px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:bg-slate-400 transition"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{loading ? "Loading..." : "Search"}</span>
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs sm:text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
