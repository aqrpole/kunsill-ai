/* Row 3, Col 1
 * Issue Hotspots Placeholder
 */
"use client";

import { MapPin } from "lucide-react";
import { CardWidgetSkeleton } from "./analyticsSkeleton";

export default function HotspotMapCard({ loading }) {
  if (loading) return <CardWidgetSkeleton heightClass="h-60" />;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">Issue Hotspots</h3>
        <span className="text-xs text-slate-400">Malta Map</span>
      </div>

      {/* Empty container reserved for Leaflet / Mapbox geo-cluster layer */}
      <div className="flex-1 min-h-48 rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <MapPin className="h-6 w-6 text-slate-400 mb-2" />
        <p className="text-xs font-semibold text-slate-600">
          Map Viewport Reserved
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          Bubble size scales by locality case density
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600 pt-2 border-t border-slate-100">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Low
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-3 w-3 rounded-full bg-amber-500" /> Medium
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-4 w-4 rounded-full bg-rose-600" /> High
        </span>
      </div>
    </div>
  );
}
