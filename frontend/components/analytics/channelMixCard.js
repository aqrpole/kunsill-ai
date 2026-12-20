/* Row 3, Col 3
 * Channel Mix
 */
"use client";

import { Globe, Building, Phone } from "lucide-react";
import { CardWidgetSkeleton } from "./analyticsSkeleton";

const CHANNEL_ICONS = {
  web: Globe,
  walkin: Building,
  phone: Phone,
};

export default function ChannelMixCard({ channels, loading }) {
  if (loading || !channels) return <CardWidgetSkeleton heightClass="h-60" />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">Channel Mix</h3>
        <span className="text-xs text-slate-400">Intake Source</span>
      </div>

      <div className="space-y-4 flex-1 flex flex-col justify-center">
        {channels.map((ch) => {
          const Icon = CHANNEL_ICONS[ch.key] || Globe;
          return (
            <div key={ch.key}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                  {ch.label}
                </span>
                <span className="font-semibold text-slate-900">
                  {ch.count} <span className="text-slate-400 font-normal">({ch.pct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${ch.color}`}
                  style={{ width: `${ch.pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
