"use client";

import { Search, X, Clock } from "lucide-react";

export default function TeamSearchBar({
  searchInput,
  onSearchInputChange,
  activeSearch,
  councilFilter,
  onCouncilFilterChange,
  deptFilter,
  onDeptFilterChange,
  councils,
  departments,
  showScopeFilter,
  isSuperAdmin,
  pendingCount,
  loading,
  onSearchSubmit,
  onClearSearch,
}) {
  const hasFilters = Boolean(activeSearch || councilFilter !== "ALL" || deptFilter !== "ALL");
  const isDeptDisabled = showScopeFilter && councilFilter === "ALL";
  const visibleDepartments = isDeptDisabled
    ? []
    : departments.filter((d) => {
        if (!showScopeFilter) return true;
        if (councilFilter === "NATIONAL") return !d.councilCode;
        return d.councilCode === councilFilter;
      });

  function handleSubmit(e) {
    e.preventDefault();
    onSearchSubmit();
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
        {hasFilters ? (
          <span>
            Showing filtered search results
            {activeSearch ? (
              <>
                {" "}for <strong className="text-slate-900">&ldquo;{activeSearch}&rdquo;</strong>
              </>
            ) : null}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-amber-800">
            <Clock className="h-4 w-4 shrink-0" />
            <span>
              Pending Approval Queue (<strong>{pendingCount}</strong> waiting)
            </span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        {showScopeFilter && (
          <select
            value={councilFilter}
            onChange={(e) => onCouncilFilterChange(e.target.value)}
            className="w-36 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            <option value="ALL">All Scopes</option>
            {isSuperAdmin && <option value="NATIONAL">National Only</option>}
            {councils.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={isDeptDisabled ? "ALL" : deptFilter}
          disabled={isDeptDisabled}
          title={
            isDeptDisabled
              ? "Select a council or National scope to filter by department"
              : "Filter by department"
          }
          onChange={(e) => onDeptFilterChange(e.target.value)}
          className="w-44 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          <option value="ALL">All Departments</option>
          {visibleDepartments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.deptName}
            </option>
          ))}
        </select>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Name or email..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-24 items-center justify-center gap-1.5 rounded-lg bg-blue-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:bg-slate-400 transition"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search</span>
        </button>

        {(hasFilters || searchInput) && (
          <button
            type="button"
            disabled={loading}
            onClick={onClearSearch}
            className="inline-flex w-20 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Clear</span>
          </button>
        )}
      </form>
    </div>
  );
}
