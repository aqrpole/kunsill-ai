"use client";

import { ChevronLeft, ChevronRight, Pencil, Check, X, Power, Trash2 } from "lucide-react";
import { systemPaginationOptions } from "../common/appConfig";

export const SYSTEM_FIXED_BTN =
  "inline-flex w-[92px] h-7 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium transition disabled:bg-slate-200 disabled:text-slate-400";
export const SYSTEM_ICON_BTN =
  "inline-flex w-8 h-7 items-center justify-center rounded-lg transition disabled:opacity-40";

export function SystemPageSizeSelect({ limit, onChange, disabled }) {
  return (
    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
      <span>Show</span>
      <select
        value={limit}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
      >
        {systemPaginationOptions.map((size) => (
          <option key={size} value={size}>
            {size} records
          </option>
        ))}
      </select>
    </label>
  );
}

export function SystemPaginationFooter({ page, limit, total, loading, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  return (
    <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
      <span>
        Showing <strong className="text-slate-800">{start}</strong>–
        <strong className="text-slate-800">{end}</strong> of{" "}
        <strong className="text-slate-800">{total}</strong> records
      </span>

      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Prev</span>
        </button>
        <span className="px-2 font-medium text-slate-700">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function SystemCrudRowActions({
  isActive,
  isEditing,
  busy,
  onStartEdit,
  onSave,
  onCancel,
  onToggleStatus,
  onDelete,
}) {
  if (isEditing) {
    return (
      <div className="inline-flex items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={onSave}
          className={`${SYSTEM_FIXED_BTN} bg-emerald-700 font-semibold text-white hover:bg-emerald-800`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Update</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          title="Cancel"
          className={`${SYSTEM_ICON_BTN} border border-slate-300 bg-white text-slate-600 hover:bg-slate-100`}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center justify-end gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={onStartEdit}
        className={`${SYSTEM_FIXED_BTN} border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
      >
        <Pencil className="h-3 w-3 shrink-0" />
        <span className="truncate">Edit</span>
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={onToggleStatus}
        title={isActive ? "Mark inactive" : "Mark active"}
        className={`${SYSTEM_FIXED_BTN} ${
          isActive
            ? "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
            : "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
        }`}
      >
        <Power className="h-3 w-3 shrink-0" />
        <span className="truncate">{isActive ? "Deactivate" : "Activate"}</span>
      </button>

      <button
        type="button"
        disabled={busy}
        onClick={onDelete}
        title="Delete record"
        className={`${SYSTEM_ICON_BTN} border border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
