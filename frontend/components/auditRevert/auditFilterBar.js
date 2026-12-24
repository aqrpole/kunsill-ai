// Filter Header

"use client";

import { Search, Loader2, Users, ListFilter } from "lucide-react";
import { councilStaffOptions, recordLimitOptions } from "./auditRevertService";

export default function AuditFilterBar({ staffId, limit, loading, onStaffChange, onLimitChange, onSearch }) {
  const selectClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 pb-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Audit &amp; Revert</h2>
        <p className="text-xs text-slate-500">
          Review recent staff actions in your council and reset mistaken tickets back to the unclaimed pool.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-1.5 text-slate-500">
          <Users className="h-4 w-4 hidden sm:block" />
          <select aria-label="Select Council Staff" value={staffId} onChange={(e) => onStaffChange(e.target.value)} className={selectClass}>
            {councilStaffOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 text-slate-500">
          <ListFilter className="h-4 w-4 hidden sm:block" />
          <select aria-label="Records Limit" value={limit} onChange={(e) => onLimitChange(Number(e.target.value))} className={selectClass}>
            {recordLimitOptions.map((n) => (
              <option key={n} value={n}>Last {n}</option>
            ))}
          </select>
        </label>

        <button
          type="button"
          disabled={loading}
          onClick={onSearch}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-900 disabled:bg-slate-400 transition"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Search
        </button>
      </div>
    </div>
  );
}
