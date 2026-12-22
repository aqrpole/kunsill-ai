"use client";

import Link from "next/link";
import { Send, AlertTriangle, UserMinus, UserCheck, ExternalLink } from "lucide-react";
import { ticketDropdowns, statusBadgeStyles, nextStatusMap } from "../common/appConfig";
import TicketAiAndStaffPanel from "./ticketAiAndStaffPanel";

export default function TicketRowCard({
  ticket,
  busy,
  onFieldChange,
  onCopyAiDraft,
  onSubmit,
  onEscalateClick,
  onReassign,
}) {
  const deptChanged = !ticket.assignedTo;
  const hasStaffNote = Boolean(ticket.staffNote?.trim());
  const nextStatus = nextStatusMap[ticket.status] || "CLOSED";
  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/dashboard/case-history?id=${encodeURIComponent(ticket.id)}`}
            className="inline-flex items-center gap-1 font-mono text-sm font-bold text-blue-800 hover:underline"
          >
            {ticket.id} <ExternalLink className="h-3 w-3" />
          </Link>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              statusBadgeStyles[ticket.status] || "bg-slate-100 text-slate-700"
            }`}
          >
            {ticket.status}
          </span>
	  {ticket.claimedFromStatus && ticket.claimedFromStatus !== ticket.status && (
		  <span className="text-[11px] text-slate-400">
		  	(from {ticket.claimedFromStatus})
		  </span>
	  )}
          <span className="text-xs text-slate-400">
            {ticket.council} • {ticket.createdAt}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            deptChanged ? "bg-amber-100 text-amber-900" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {deptChanged ? <UserMinus className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
          {deptChanged ? "Unassigned (Dept changed)" : ticket.assignedTo}
        </span>
      </div>

      <TicketAiAndStaffPanel
        ticket={ticket}
        deptChanged={deptChanged}
        onStaffNoteChange={(id, val) => onFieldChange(id, "staffNote", val)}
        onCopyAiDraft={onCopyAiDraft}
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end pt-2 border-t border-slate-100">
        <label className="md:col-span-2 block">
          <span className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">Sentiment</span>
          <select
            value={ticket.sentiment}
            onChange={(e) => onFieldChange(ticket.id, "sentiment", e.target.value)}
            className={selectClass}
          >
            {ticketDropdowns.sentiments.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className="md:col-span-2 block">
          <span className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">Priority</span>
          <select
            value={ticket.priority}
            onChange={(e) => onFieldChange(ticket.id, "priority", e.target.value)}
	    className={`${selectClass} ${
		  ticket.priority === "URGENT" ? "border-red-500 text-red-700 font-bold" : ""
	    }`}
          >
            {ticketDropdowns.priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        <label className="md:col-span-3 block">
          <span className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">Department</span>
          <select
            value={ticket.department}
            onChange={(e) => onFieldChange(ticket.id, "department", e.target.value)}
            className={selectClass}
          >
            {ticketDropdowns.departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>

        <div className="md:col-span-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            disabled={busy || deptChanged || !hasStaffNote}
            title={
              deptChanged
                ? "Department changed — click Re-assign instead"
                : !hasStaffNote
                ? "Write a staff response before submitting"
                : `Advance to ${nextStatus}`
            }
            onClick={() => onSubmit(ticket)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:bg-slate-300 transition"
          >
            <Send className="h-3.5 w-3.5" />
            Submit → {nextStatus}
          </button>

          <button
            type="button"
            disabled={busy || ticket.status === "ESCALATE"}
            onClick={() => onEscalateClick(ticket)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:bg-slate-300 transition"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Escalate
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onReassign(ticket)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              deptChanged
                ? "bg-amber-600 text-white hover:bg-amber-700"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <UserMinus className="h-3.5 w-3.5" />
            Re-assign
          </button>
        </div>
      </div>
    </div>
  );
}
