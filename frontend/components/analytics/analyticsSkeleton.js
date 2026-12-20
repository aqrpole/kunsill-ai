export function KpiStripSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="rounded-xl border border-slate-200 bg-white p-4 animate-pulse"
        >
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-3 h-7 w-16 rounded bg-slate-200" />
          <div className="mt-2 h-2.5 w-28 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function CardWidgetSkeleton({ heightClass = "h-56" }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 w-36 rounded bg-slate-200" />
        <div className="h-3 w-16 rounded bg-slate-100" />
      </div>
      <div className={`w-full rounded-lg bg-slate-100 ${heightClass}`} />
    </div>
  );
}
