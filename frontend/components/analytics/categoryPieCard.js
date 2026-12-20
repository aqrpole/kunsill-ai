/* Row 2, Col 1
 * Cards (4 Columns Each)
 * Cases by Category Pie Chart
 */
"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CardWidgetSkeleton } from "./analyticsSkeleton";

export default function CategoryPieCard({ data, loading }) {
  if (loading || !data) return <CardWidgetSkeleton />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">Cases by Category</h3>
        <span className="text-xs text-slate-400">Distribution</span>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={42}
              outerRadius={70}
              paddingAngle={3}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-1">
            <span className="flex items-center gap-1.5 truncate text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="font-semibold text-slate-800">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
