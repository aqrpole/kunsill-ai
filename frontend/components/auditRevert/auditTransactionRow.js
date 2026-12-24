//Accordion Transaction Row

"use client";

import { ChevronDown, ChevronUp, RotateCcw, CheckCircle2 } from "lucide-react";
import { statusBadgeStyles, priorityBadgeStyles } from "../common/appConfig";

export default function AuditTransactionRow({ tx, expanded, onToggle, onRevertClick }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4">
        <button type="button" onClick={onToggle} className="flex-1 text-left space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-800 text-[10px] font-bold text-white">
              {tx.staffInitials}
            </span>
            <span className="font-mono text-sm font-bold text-slate-900">{tx.ticketId}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${priorityBadgeStyles[tx.priority] || "bg-slate-100 text-slate-700"}`}>
              {tx.priority}
            </span>
            <span className="text-xs text-slate-500">
              {tx.fromStatus} →{" "}
              <strong className={`rounded px-1.5 py-0.5 text-[11px] ${statusBadgeStyles[tx.toStatus] || "bg-slate-100"}`}>
                {tx.toStatus}
              </strong>
            </span>
          </div>
          <p className="text-xs text-slate-600 truncate">
            <strong>{tx.staffName}</strong> • {tx.department} • {tx.timestamp} — {tx.summary}
          </p>
        </button>

        <div className="flex items-center justify-end gap-2 shrink-0">
          {tx.reverted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" /> Reverted to Fresh
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onRevertClick(tx)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Revert
            </button>
          )}

          <button
            type="button"
            onClick={onToggle}
            aria-label="Toggle details"
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="font-semibold text-slate-500 uppercase text-[10px]">Citizen Message</p>
              <p className="mt-1 text-slate-800">{tx.citizenMessage}</p>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3">
              <p className="font-semibold text-blue-900 uppercase text-[10px]">AI Solution</p>
              <p className="mt-1 text-slate-800">{tx.aiReply}</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
              <p className="font-semibold text-amber-900 uppercase text-[10px]">Staff Reply (Cleared on Revert)</p>
              <p className="mt-1 text-slate-800">{tx.staffReply}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5">
            <p className="font-semibold text-slate-500 uppercase text-[10px]">Case History Trail</p>
            {tx.history.map((step, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2 text-slate-700">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${statusBadgeStyles[step.status] || "bg-slate-100"}`}>
                  {step.status}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{step.at}</span>
                <span>{step.note}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
