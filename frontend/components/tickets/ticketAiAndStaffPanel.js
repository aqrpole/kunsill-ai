"use client";

import { Sparkles, BookOpen, Copy, ClipboardCopy } from "lucide-react";

export default function TicketAiAndStaffPanel({
  ticket,
  deptChanged,
  onStaffNoteChange,
  onCopyAiDraft,
}) {
  const hasAiDraft = Boolean(ticket.aiSolution);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      {/* Stage 1: AI Triage, Summary, Solution & Citations (Dashboard Only) */}
      <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-3.5 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold text-blue-900">
            <Sparkles className="h-3.5 w-3.5 text-blue-700" />
            Stage 1 — AI Triage &amp; Proposed Solution
          </span>
          {ticket.externalDependency && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
              {ticket.externalDependency}
            </span>
          )}
        </div>

        <p className="text-slate-600">
          <strong className="text-slate-800">Citizen:</strong> {ticket.citizenMessage}
        </p>

        {ticket.duplicateCount > 0 && (
          <p className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
            <Copy className="h-3 w-3" />
            {ticket.duplicateCount} duplicates linked (Parent: {ticket.duplicateParentId})
          </p>
        )}

        <p className="text-slate-700">
          <strong className="text-blue-900">AI Summary:</strong> {ticket.aiSummary}
        </p>

        {hasAiDraft ? (
          <p className="rounded-md bg-white/80 border border-blue-100 p-2 text-slate-800 leading-relaxed">
            {ticket.aiSolution}
          </p>
        ) : (
          <p className="rounded-md bg-indigo-50 border border-indigo-100 p-2 text-indigo-800">
		No AI draft available (claimed from {ticket.claimedFromStatus || ticket.status}). Write the staff response directly on the right.
          </p>
        )}

        {ticket.citedSources?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-blue-100">
            <span className="inline-flex items-center gap-1 font-semibold text-blue-900">
              <BookOpen className="h-3 w-3" /> Sources:
            </span>
            {ticket.citedSources.map((src) => (
              <span
                key={src}
                className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[11px] text-blue-800"
              >
                {src}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Stage 2: Editable Staff Response / Action Note */}
      <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`note-${ticket.id}`}
            className="text-xs font-bold text-slate-800"
          >
            Stage 2 — Staff Response / Action Note
          </label>
          <button
            type="button"
            disabled={!hasAiDraft}
            onClick={() => onCopyAiDraft(ticket.id)}
            className="inline-flex items-center gap-1 rounded border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-40 transition"
          >
            <ClipboardCopy className="h-3 w-3" />
            Copy AI Draft
          </button>
        </div>

        <textarea
          id={`note-${ticket.id}`}
          rows={5}
          value={ticket.staffNote || ""}
          onChange={(e) => onStaffNoteChange(ticket.id, e.target.value)}
          placeholder={
            deptChanged
              ? "Optional handoff note explaining why this ticket is being reassigned..."
              : "Write your verified reply or status update (visible to resident on next stage)..."
          }
          className="w-full flex-1 rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-700"
        />
        <span className="text-[11px] text-slate-500">
          {deptChanged
            ? "Department changed — note carries over as reassignment context."
            : "Required before clicking Submit to advance status."}
        </span>
      </div>
    </div>
  );
}
