/*export default function Page() {
  return (
    <div className="p-6 text-slate-900">
      <h1 className="text-xl font-semibold">Hello from dashboard/analytics/page.js</h1>
    </div>
  );
}*/
"use client";

import { useState, useEffect } from "react";
import {
  fetchKpiSummary,
  fetchCategoryStats,
  fetchVolumeTrend,
  fetchCouncilWorkload,
  fetchTopCases,
  fetchChannelMix,
} from "@/components/analytics/analyticsService";
import AnalyticsHeaderBar from "@/components/analytics/analyticsHeaderBar";
import KpiSummaryStrip from "@/components/analytics/kpiSummaryStrip";
import CategoryPieCard from "@/components/analytics/categoryPieCard";
import VolumeTrendCard from "@/components/analytics/volumeTrendCard";
import CouncilWorkloadCard from "@/components/analytics/councilWorkloadCard";
import HotspotMapCard from "@/components/analytics/hotspotMapCard";
import TopCasesCard from "@/components/analytics/topCasesCard";
import ChannelMixCard from "@/components/analytics/channelMixCard";

export default function AnalyticsPage() {
  const [filters, setFilters] = useState({
    council: "ALL",
    range: "30d",
    asOfDate: "2026-12-20",
  });

  const [kpiState, setKpiState] = useState({ loading: true, data: null });
  const [catState, setCatState] = useState({ loading: true, data: null });
  const [volState, setVolState] = useState({ loading: true, data: null });
  const [workState, setWorkState] = useState({ loading: true, data: null });
  const [casesState, setCasesState] = useState({ loading: true, data: null });
  const [chanState, setChanState] = useState({ loading: true, data: null });

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  useEffect(() => {
    let active = true;
    const loaders = [
      [fetchKpiSummary, setKpiState],
      [fetchCategoryStats, setCatState],
      [fetchVolumeTrend, setVolState],
      [fetchCouncilWorkload, setWorkState],
      [fetchTopCases, setCasesState],
      [fetchChannelMix, setChanState],
    ];

    loaders.forEach(([fetcher, setState]) => {
      setState({ loading: true, data: null });
      fetcher(filters).then((data) => {
        if (active) setState({ loading: false, data });
      });
    });

    return () => {
      active = false;
    };
  }, [filters]);

  return (
    <div className="space-y-6">
      <AnalyticsHeaderBar filters={filters} onFilterChange={handleFilterChange} />

      <KpiSummaryStrip items={kpiState.data} loading={kpiState.loading} />

      {/* Row 2: 4 cols + 4 cols + 4 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4">
          <CategoryPieCard data={catState.data} loading={catState.loading} />
        </div>
        <div className="lg:col-span-4">
          <VolumeTrendCard data={volState.data} loading={volState.loading} />
        </div>
        <div className="lg:col-span-4">
          <CouncilWorkloadCard data={workState.data} loading={workState.loading} />
        </div>
      </div>

      {/* Row 3: 3 cols + 6 cols + 3 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-3">
          <HotspotMapCard loading={kpiState.loading} />
        </div>
        <div className="lg:col-span-6">
          <TopCasesCard cases={casesState.data} loading={casesState.loading} />
        </div>
        <div className="lg:col-span-3">
          <ChannelMixCard channels={chanState.data} loading={chanState.loading} />
        </div>
      </div>
    </div>
  );
}
