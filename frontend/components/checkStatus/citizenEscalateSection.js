/* Dissatisfaction Prompt / Repeat-Escalation Guard
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import CitizenEscalateModal from "./citizenEscalateModal";

export default function CitizenEscalateSection({ caseData, currentStatus, onEscalated }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [justEscalated, setJustEscalated] = useState(false);

  const hasPriorEscalation = (caseData.escalationCount || 0) >= 1;
  const canEscalate = currentStatus === "RESOLVED" && !hasPriorEscalation && !justEscalated;

  if (justEscalated) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-900">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-rose-700 mt-0.5" />
        <div>
          <p className="font-semibold">Ticket Escalated Successfully</p>
          <p className="text-xs text-rose-800 mt-0.5">
            Your feedback has been attached and forwarded to {caseData.council} Council for further review.
          </p>
        </div>
      </div>
    );
  }

  if (hasPriorEscalation) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
          <p>
            This ticket has already gone through an escalation review. If the issue persists or a new problem has occurred, please submit a new ticket.
          </p>
        </div>
        <Link href="/web-form" className="shrink-0 rounded-lg bg-blue-800 px-3.5 py-2 font-semibold text-white hover:bg-blue-900 text-center">
          Open New Ticket
        </Link>
      </div>
    );
  }

  if (!canEscalate) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-900">Not satisfied with this resolution?</p>
        <p className="text-xs text-slate-600">You can verify your contact details and escalate this ticket once for review.</p>
      </div>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition"
      >
        <AlertTriangle className="h-4 w-4" />
        Escalate Ticket
      </button>

      <CitizenEscalateModal
        open={modalOpen}
        caseData={caseData}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false);
          setJustEscalated(true);
          onEscalated();
        }}
      />
    </div>
  );
}
