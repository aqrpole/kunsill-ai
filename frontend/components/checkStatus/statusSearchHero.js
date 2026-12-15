"use client";

import { Search, Loader2 } from "lucide-react";
import { commonStyles } from "../common/commonStyles";

export default function StatusSearchHero({
  ticketId,
  onTicketIdChange,
  onSearchSubmit,
  loading,
  error,
}) {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-gradient-to-b from-white via-slate-50 to-blue-50/40 px-4">
      <div className={`${commonStyles.pageContainer} w-full max-w-3xl text-center`}>
        <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-800">
          Live Case Tracker
        </span>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Check Your Ticket Status
        </h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          Enter your council reference ID to view AI triage notes, duplicate links, and staff updates.
        </p>

        <form onSubmit={onSearchSubmit} className="mt-8">
          <div className="flex w-full items-center rounded-2xl border border-slate-300 bg-white p-1.5 shadow-md focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/20">
            <input
              type="text"
              value={ticketId}
              onChange={(e) => onTicketIdChange(e.target.value)}
              placeholder="Ticket ID e.g. SLU-WB-2612151030-01K"
              aria-label="Ticket ID"
              required
              className="w-full bg-transparent px-4 py-3 text-sm sm:text-base font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-800 px-4 sm:px-6 py-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:bg-slate-400 transition"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">{loading ? "Searching..." : "Search"}</span>
            </button>
          </div>
        </form>

        {error && (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
