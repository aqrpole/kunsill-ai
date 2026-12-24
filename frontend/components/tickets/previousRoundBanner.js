/* Tickets/Requests Updates (Collapsed Previous Round + Attachments Row)
 */

"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";

export default function PreviousRoundBanner({ previousRound }) {
  const [expanded, setExpanded] = useState(false);

  if (!previousRound) return null;

  return (
    <div className="rounded-lg border border-slate-300 bg-slate-200/75 text-xs text-slate-800 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between p-3 text-left hover:bg-slate-200 transition"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-700 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              <RotateCcw className="h-3 w-3" /> Citizen Escalation
            </span>
            <span className="text-[11px] font-medium text-slate-600">
              Last reply by <strong>{previousRound.lastReplyBy}</strong> • {previousRound.lastReplyAt}
            </span>
          </div>
          <p className="text-xs text-slate-900">
            <strong>New Feedback ({previousRound.escalatedAt}):</strong> {previousRound.citizenFeedback}
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 self-end sm:self-center text-[11px] font-semibold text-slate-700">
          {expanded ? "Hide history" : "View previous"}
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-slate-300 bg-slate-200/50 p-3 space-y-2 text-xs">
          <p>
            <strong className="text-slate-700">Previous Message:</strong>{" "}
            <span className="text-slate-800">{previousRound.previousMessage}</span>
          </p>
          <p>
            <strong className="text-slate-700">Previous AI Response:</strong>{" "}
            <span className="text-slate-800">{previousRound.previousAiReply}</span>
          </p>
          <p>
            <strong className="text-slate-700">
              Previous Reply ({previousRound.lastReplyBy} • {previousRound.lastReplyAt}):
            </strong>{" "}
            <span className="text-slate-800">{previousRound.previousStaffReply}</span>
          </p>
        </div>
      )}
    </div>
  );
}
