"use client";

import { Pencil, Check, X, Ban, RotateCcw, Trash2 } from "lucide-react";

const FIXED_BTN =
  "inline-flex w-[88px] h-7 items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium transition disabled:bg-slate-200 disabled:text-slate-400";
const FIXED_ICON_BTN =
  "inline-flex w-8 h-7 items-center justify-center rounded-lg transition disabled:opacity-40";

export default function TeamRowActions({
  member,
  canEdit,
  canSuspendOrRestore,
  canDelete,
  isEditingText,
  isDirty,
  busy,
  onStartEdit,
  onSave,
  onCancel,
  onStatusChange,
  onDelete,
}) {
  if (!canEdit) {
    return <span className="text-[11px] text-slate-400">Read only</span>;
  }

  const isPending = member.accountStatus === "PENDING";

  if (isPending) {
    return (
      <div className="inline-flex items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={onSave}
          className={`${FIXED_BTN} bg-emerald-700 font-semibold text-white hover:bg-emerald-800`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Approve</span>
        </button>
        {canDelete && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(member)}
            title="Delete user"
            className={`${FIXED_ICON_BTN} border border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }

  if (isEditingText || isDirty) {
    return (
      <div className="inline-flex items-center justify-end gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={onSave}
          className={`${FIXED_BTN} bg-emerald-700 font-semibold text-white hover:bg-emerald-800`}
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Update</span>
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          title="Cancel changes"
          className={`${FIXED_ICON_BTN} border border-slate-300 bg-white text-slate-600 hover:bg-slate-100`}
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
        className={`${FIXED_BTN} border border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
      >
        <Pencil className="h-3 w-3 shrink-0" />
        <span className="truncate">Edit</span>
      </button>

      {canSuspendOrRestore && member.accountStatus === "ACTIVE" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onStatusChange("SUSPEND")}
          title="Suspend account"
          className={`${FIXED_BTN} border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100`}
        >
          <Ban className="h-3 w-3 shrink-0" />
          <span className="truncate">Suspend</span>
        </button>
      )}

      {canSuspendOrRestore && member.accountStatus === "SUSPENDED" && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onStatusChange("RESTORE")}
          title="Restore account"
          className={`${FIXED_BTN} border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100`}
        >
          <RotateCcw className="h-3 w-3 shrink-0" />
          <span className="truncate">Restore</span>
        </button>
      )}

      {canDelete && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onDelete(member)}
          title="Delete user"
          className={`${FIXED_ICON_BTN} border border-red-200 bg-red-50 text-red-700 hover:bg-red-100`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
