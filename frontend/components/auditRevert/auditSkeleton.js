export default function AuditSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 animate-pulse" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-4 w-56 rounded bg-slate-200" />
            <div className="h-3 w-3/4 rounded bg-slate-100" />
          </div>
          <div className="h-8 w-20 rounded-lg bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
