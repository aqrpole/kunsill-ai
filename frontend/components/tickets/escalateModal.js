/* Escalation Feedback Modal
 */
"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function EscalateModal({ ticket, onClose, onConfirm }) {
  const [feedback, setFeedback] = useState("");

  if (!ticket) return null;

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!feedback.trim()) return;
    onConfirm(ticket.id, feedback.trim());
    setFeedback("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close escalation modal"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-rose-700">
          <AlertTriangle className="h-5 w-5" />
          <h3 className="text-base font-bold">Escalate Ticket</h3>
        </div>
        <p className="mt-1 text-xs font-mono text-slate-500">{ticket.id}</p>

        <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Escalation Reason / Feedback
            </span>
            <textarea
              rows={4}
              required
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Explain why this ticket requires supervisor or external agency escalation..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </label>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm Escalation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
