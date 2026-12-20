/* Skeleton Loader
 */
export default function TicketsSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-3 animate-pulse" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="h-4 w-48 rounded bg-slate-200" />
            <div className="h-5 w-24 rounded-full bg-slate-200" />
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-100" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
            <div className="h-9 rounded-lg bg-slate-100" />
            <div className="h-9 rounded-lg bg-slate-100" />
            <div className="h-9 rounded-lg bg-slate-100" />
            <div className="h-9 rounded-lg bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
