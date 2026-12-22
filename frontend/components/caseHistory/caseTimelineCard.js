"use client";

import {
	Inbox,
	Clock,
	Sparkles,
	Wrench,
	AlertTriangle,
	CheckCircle2,
	CheckCheck,
} from "lucide-react";

const STATUS_STYLE = {
	NEW: { badge: "bg-slate-100 text-slate-800", dot: "bg-slate-600", icon: Inbox },
	AI_PENDING: { badge: "bg-indigo-100 text-indigo-800", dot: "bg-indigo-600", icon: Clock },
	AI_SOLUTION: { badge: "bg-blue-100 text-blue-800", dot: "bg-blue-700", icon: Sparkles },
	IN_PROGRESS: { badge: "bg-sky-100 text-sky-900", dot: "bg-sky-600", icon: Wrench },
	ESCALATE: { badge: "bg-rose-100 text-rose-900", dot: "bg-rose-600", icon: AlertTriangle },
	RESOLVED: { badge: "bg-emerald-100 text-emerald-900", dot: "bg-emerald-600", icon: CheckCircle2 },
	CLOSED: { badge: "bg-slate-200 text-slate-700", dot: "bg-slate-700", icon: CheckCheck },
};

export default function CaseTimelineCard({ history = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
        <h4 className="text-sm font-bold text-slate-900">
          Complete Status History (New → Closed)
        </h4>
        <span className="text-xs text-slate-400">{history.length} events logged</span>
      </div>

      <ol className="relative border-l-2 border-slate-200 ml-3 space-y-6">
        {history.map((event) => {
          const meta = STATUS_STYLE[event.status] || STATUS_STYLE.NEW;
          const Icon = meta.icon;

          return (
            <li key={event.stepId} className="ml-6">
              <span
                className={`absolute -left-3.5 flex h-7 w-7 items-center justify-center rounded-full text-white ring-4 ring-white ${meta.dot}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}>
                      {event.status}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {event.title}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500">
                    {event.timestamp}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  By: {event.actor}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {event.note}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
