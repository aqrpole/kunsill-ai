/* Row 2, Col 3
 * Workload by Councils — Top 4 Open
 */
"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CardWidgetSkeleton } from "./analyticsSkeleton";

export default function CouncilWorkloadCard({ data, loading }) {
  if (loading || !data) return <CardWidgetSkeleton />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">Workload by Councils</h3>
        <span className="text-xs text-slate-400">Top 4 Open</span>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 14, left: 10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} />
            <YAxis
              type="category"
              dataKey="council"
              width={78}
              tick={{ fontSize: 11, fill: "#334155" }}
            />
            <Tooltip />
            <Bar dataKey="openCases" name="Open Cases" fill="#0284c7" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
