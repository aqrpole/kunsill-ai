/* Row 1, Col 3
 * KPI Summary Strip
 */
"use client";

import { Inbox, Sparkles, CopyCheck, AlertCircle } from "lucide-react";
import { KpiStripSkeleton } from "./analyticsSkeleton";

const KPI_ICONS = [Inbox, Sparkles, CopyCheck, AlertCircle];

export default function KpiSummaryStrip({ items, loading }) {
  if (loading || !items) return <KpiStripSkeleton />;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((kpi, idx) => {
        const Icon = KPI_ICONS[idx % KPI_ICONS.length];
        return (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>{kpi.label}</span>
              <Icon className="h-4 w-4 text-blue-700" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{kpi.value}</p>
            <p className="mt-1 text-[11px] text-slate-500">{kpi.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
