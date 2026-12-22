export const COUNCIL_OPTIONS = [
  { value: "ALL", label: "All Councils" },
  { value: "SLU", label: "Santa Lucija" },
  { value: "DIN", label: "Dingli" },
  { value: "SWQ", label: "Swieqi" },
  { value: "FGR", label: "Fgura" },
];

export const RANGE_OPTIONS = [
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "90d", label: "Last 90 Days" },
];

function getScale(filters) {
  const councilFactor = filters.council === "ALL" ? 1 : 0.32;
  const rangeFactor = filters.range === "7d" ? 0.3 : filters.range === "90d" ? 2.4 : 1;
  return councilFactor * rangeFactor;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* === LIVE DAEMON API HELPER (uncomment when backend endpoints are ready) ===
async function getAggregatedMetric(endpoint, filters) {
  const params = new URLSearchParams({
    council: filters.council,
    range: filters.range,
    asOfDate: filters.asOfDate,
  });
  const res = await fetch(`/api/v1/analytics/${endpoint}?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to load ${endpoint}`);
  return res.json();
}
=========================================================================== */

export async function fetchKpiSummary(filters) {
  // return getAggregatedMetric("kpi-summary", filters);
  await wait(350);
  const s = getScale(filters);
  return [
    { label: "Total Requests", value: Math.round(486 * s), hint: "Aggregated daemon count" },
    { label: "AI Auto-Resolved", value: "61%", hint: "Grounded FAQ & RAG replies" },
    { label: "Duplicates Merged", value: Math.round(74 * s), hint: "pgvector >= 0.85 match" },
    { label: "Open Staff Queue", value: Math.round(92 * s), hint: "Pending & In Progress" },
  ];
}

export async function fetchCategoryStats(filters) {
  // return getAggregatedMetric("by-category", filters);
  await wait(550);
  const s = getScale(filters);
  return [
    { name: "Waste & Bins", value: Math.max(4, Math.round(148 * s)), color: "#1d4ed8" },
    { name: "Street Lights", value: Math.max(3, Math.round(112 * s)), color: "#0284c7" },
    { name: "Roads & Potholes", value: Math.max(2, Math.round(94 * s)), color: "#f59e0b" },
    { name: "General Inquiry", value: Math.max(2, Math.round(82 * s)), color: "#10b981" },
    { name: "Other", value: Math.max(1, Math.round(50 * s)), color: "#64748b" },
  ];
}

export async function fetchVolumeTrend(filters) {
  // return getAggregatedMetric("volume-trend", filters);
  await wait(700);
  const s = getScale(filters);
  return [
    { period: "Wk 1", requests: Math.max(3, Math.round(88 * s)) },
    { period: "Wk 2", requests: Math.max(4, Math.round(115 * s)) },
    { period: "Wk 3", requests: Math.max(5, Math.round(132 * s)) },
    { period: "Wk 4", requests: Math.max(4, Math.round(151 * s)) },
  ];
}

export async function fetchCouncilWorkload(filters) {
  // return getAggregatedMetric("council-workload", filters);
  await wait(600);
  const base = [
    { council: "Fgura", openCases: 34 },
    { council: "Swieqi", openCases: 28 },
    { council: "Santa Lucija", openCases: 19 },
    { council: "Dingli", openCases: 11 },
  ];
  return base.sort((a, b) => b.openCases - a.openCases).slice(0, 4);
}

export async function fetchTopCases(filters) {
  // return getAggregatedMetric("top-cases", filters);
  await wait(800);
  const cases = [
    { id: "SLU-WB-2612200910-01K", council: "Santa Lucija", priority: "HIGH", category: "Street Lights", status: "ESCALATE", createdAt: "2026-12-20", summary: "Full street lighting outage near Triq il-Knisja (4 duplicates)." },
    { id: "FGR-WK-2612191645-04M", council: "Fgura", priority: "MEDIUM", category: "Roads & Potholes", status: "IN_PROGRESS", createdAt: "2026-12-19", summary: "Deep pothole after rain outside primary school crossing." },
    { id: "SWQ-PH-2612191120-02B", council: "Swieqi", priority: "LOW", category: "Waste & Bins", status: "AI_SOLUTION", createdAt: "2026-12-19", summary: "Resident requested organic waste collection schedule." },
  ];
	const rank = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  return cases
    .sort((a, b) => rank[a.priority] - rank[b.priority] || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
}

export async function fetchChannelMix(filters) {
  // return getAggregatedMetric("channel-mix", filters);
  await wait(650);
  const s = getScale(filters);
  const rows = [
    { key: "web", label: "Web Form", count: Math.max(5, Math.round(272 * s)), color: "bg-blue-700" },
    { key: "walkin", label: "Walk-in Counter", count: Math.max(3, Math.round(128 * s)), color: "bg-emerald-600" },
    { key: "phone", label: "Phone Call", count: Math.max(2, Math.round(86 * s)), color: "bg-amber-500" },
  ];
  const total = rows.reduce((sum, item) => sum + item.count, 0);
  return rows.map((item) => ({ ...item, pct: Math.round((item.count / total) * 100) }));
}
