/* Row 1, Col 2
 * Filter Header
 */
"use client";

import { Building2, Clock, Calendar } from "lucide-react";
import { COUNCIL_OPTIONS, RANGE_OPTIONS } from "./analyticsService";

export default function AnalyticsHeaderBar({ filters, onFilterChange }) {
  const selectClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Analytics</h2>
        <p className="text-xs text-slate-500">
          Pre-aggregated civic triage metrics across Malta Local Councils
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="inline-flex items-center gap-1.5 text-slate-500">
          <Building2 className="h-4 w-4 hidden sm:block" />
          <select
            aria-label="Select Local Council"
            value={filters.council}
            onChange={(e) => onFilterChange("council", e.target.value)}
            className={selectClass}
          >
            {COUNCIL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 text-slate-500">
          <Clock className="h-4 w-4 hidden sm:block" />
          <select
            aria-label="Select Date Range"
            value={filters.range}
            onChange={(e) => onFilterChange("range", e.target.value)}
            className={selectClass}
          >
            {RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-slate-700 focus-within:ring-2 focus-within:ring-blue-700">
          <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
          <input
            type="date"
            aria-label="Select Reference Date"
            value={filters.asOfDate}
            onChange={(e) => onFilterChange("asOfDate", e.target.value)}
            className="bg-transparent text-xs sm:text-sm font-medium focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
}
