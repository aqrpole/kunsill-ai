/* Row 3, Col 2
 * Top 3 Priority Cases
 */
"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CardWidgetSkeleton } from "./analyticsSkeleton";

const PRIORITY_STYLES = {
	URGENT: "bg-red-600 text-white",
	HIGH: "bg-rose-100 text-rose-800",
	MEDIUM: "bg-amber-100 text-amber-800",
	LOW: "bg-emerald-100 text-emerald-800",
};

export default function TopCasesCard({ cases, loading }) {
  if (loading || !cases) return <CardWidgetSkeleton heightClass="h-60" />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">Top 3 Priority Cases</h3>
        <span className="text-xs text-slate-400">High → Low • Latest First</span>
      </div>

      <div className="space-y-3 flex-1">
        {cases.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 hover:border-blue-300 transition"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    PRIORITY_STYLES[item.priority] || "bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.priority}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {item.id}
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                {item.council} • {item.createdAt}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
              {item.summary}
            </p>

            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">
                {item.category} • <strong>{item.status}</strong>
              </span>
              <Link
                href={`/check-status?id=${encodeURIComponent(item.id)}`}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
              >
                Inspect <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
