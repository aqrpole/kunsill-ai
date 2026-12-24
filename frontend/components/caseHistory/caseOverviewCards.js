"use client";

import { Sparkles, Copy, CheckCircle2, AlertTriangle, MapPin } from "lucide-react";
import { statusBadgeStyles } from "../common/appConfig";
import AttachmentRow from "../attachments/attachmentRow";

export default function CaseOverviewCards({ caseData }) {
  const isEscalated = caseData.status === "ESCALATE";

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {caseData.council} Council • {caseData.channel.toUpperCase()} • {caseData.createdAt}
            </p>
            <h3 className="mt-1 text-xl font-bold font-mono text-slate-900">{caseData.id}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                statusBadgeStyles[caseData.status] || "bg-slate-100 text-slate-700"
              }`}
            >
              {isEscalated ? <AlertTriangle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              {caseData.status}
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
            <p className="text-xs font-semibold uppercase text-slate-500">Resident Details (Staff View)</p>
            <p className="mt-1 font-medium text-slate-900">{caseData.citizenName}</p>
            <p className="text-xs text-slate-600">{caseData.contact}</p>
            {caseData.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> {caseData.location}
              </p>
            )}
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
            <p className="text-xs font-semibold uppercase text-slate-500">Original Citizen Message</p>
            <p className="mt-1 text-slate-700">{caseData.message}</p>
          </div>
        </div>

        <AttachmentRow attachments={caseData.attachments} />
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="flex items-center gap-2 text-sm font-bold text-blue-900">
            <Sparkles className="h-4 w-4 text-blue-700" />
            {caseData.aiTitle}
          </h4>
          {caseData.externalDependency && (
            <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
              External: {caseData.externalDependency}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-600"><strong>Summary:</strong> {caseData.aiSummary}</p>
        <p className="text-sm leading-relaxed text-slate-800">{caseData.aiReply}</p>
        {caseData.citedSources?.length > 0 && (
          <p className="text-xs text-blue-800"><strong>Sources:</strong> {caseData.citedSources.join(", ")}</p>
        )}
      </div>
    </div>
  );
}
