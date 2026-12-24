"use client";

import { useEffect, useState } from "react";
import { Sparkles, UserCheck, Copy, ArrowUp, CheckCircle2, AlertTriangle } from "lucide-react";
import { commonStyles } from "../common/commonStyles";
import { statusBadgeStyles } from "../common/appConfig";
import CitizenEscalateSection from "./citizenEscalateSection";

export default function StatusResultView({ caseData, onScrollToSearch }) {
  const [displayStatus, setDisplayStatus] = useState(caseData?.status || "");

  useEffect(() => {
    setDisplayStatus(caseData?.status || "");
  }, [caseData]);

  if (!caseData) return null;

  const isNegative = caseData.sentiment === "NEGATIVE" || displayStatus === "ESCALATE";

  return (
    <section className="min-h-screen border-t border-slate-200 bg-white py-14 px-4">
      <div className={`${commonStyles.pageContainer} max-w-4xl space-y-6`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {caseData.council} Council • {caseData.channel.toUpperCase()} • {caseData.createdAt}
            </p>
            <h2 className="mt-1 text-2xl font-bold font-mono text-slate-900">{caseData.id}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeStyles[displayStatus] || "bg-slate-100 text-slate-700"}`}>
              {isNegative ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {displayStatus}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {caseData.category} • {caseData.priority}
            </span>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800">
              Sentiment: {caseData.sentiment}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Resident (Masked)</p>
            <p className="mt-1 font-medium text-slate-900">{caseData.citizenName} • {caseData.contact}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
              <Copy className="h-3.5 w-3.5" /> Duplication Check
            </p>
            <p className="mt-1 font-medium text-slate-900">
              {caseData.duplicateCount > 0
                ? `${caseData.duplicateCount} similar reports linked (Parent: ${caseData.duplicateParentId})`
                : "No duplicate reports found (0)"}
            </p>
          </div>
          <div className="sm:col-span-2 border-t border-slate-200 pt-3">
            <p className="text-xs font-semibold uppercase text-slate-500">Submitted Message</p>
            <p className="mt-1 text-slate-700">{caseData.message}</p>
          </div>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-blue-900">
              <Sparkles className="h-4 w-4 text-blue-700" /> {caseData.aiTitle}
            </h3>
            {caseData.externalDependency && (
              <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                External: {caseData.externalDependency}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600"><strong>Summary:</strong> {caseData.aiSummary}</p>
          <p className="text-sm leading-relaxed text-slate-800">{caseData.aiReply}</p>
        </div>

        <div className={`rounded-xl border p-5 space-y-2 ${isNegative ? "border-rose-200 bg-rose-50/60" : "border-emerald-200 bg-emerald-50/60"}`}>
          <h3 className={`flex items-center gap-2 text-sm font-bold ${isNegative ? "text-rose-900" : "text-emerald-900"}`}>
            <UserCheck className="h-4 w-4" /> {caseData.staffTitle}
          </h3>
          <p className="text-sm leading-relaxed text-slate-800">{caseData.staffNote}</p>
        </div>

        <CitizenEscalateSection
          key={caseData.id}
          caseData={caseData}
          currentStatus={displayStatus}
          onEscalated={() => setDisplayStatus("ESCALATE")}
        />

        <div className="pt-2 text-center">
          <button type="button" onClick={onScrollToSearch} className={commonStyles.secondaryBtn}>
            <ArrowUp className="h-4 w-4" /> Search Another Ticket
          </button>
        </div>
      </div>
    </section>
  );
}
