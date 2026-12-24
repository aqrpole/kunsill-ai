// Revert Confirmation Modal

"use client";

import { useState } from "react";
import { RotateCcw, X, Loader2 } from "lucide-react";

export default function RevertConfirmModal({ tx, busy, onClose, onConfirm }) {
  const [adminReason, setAdminReason] = useState("");

  if (!tx) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (!adminReason.trim()) return;
    onConfirm(tx, adminReason.trim());
    setAdminReason("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" onClick={onClose}>
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Close modal" className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100">
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-rose-700">
          <RotateCcw className="h-5 w-5" />
          <h3 className="text-base font-bold">Revert Ticket to Fresh Pool</h3>
        </div>
        <p className="mt-1 text-xs font-mono text-slate-500">{tx.ticketId}</p>

        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          This will <strong>remove {tx.staffName}</strong> as assignee, <strong>clear staff replies</strong> from the active state, and reset the ticket back to <strong>AI_SOLUTION</strong> so any staff member can claim it fresh.
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Admin Audit Reason</span>
            <textarea
              rows={3}
              required
              value={adminReason}
              onChange={(e) => setAdminReason(e.target.value)}
              placeholder="Explain why this transaction is being reverted..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:bg-slate-400">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Confirm Revert
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
