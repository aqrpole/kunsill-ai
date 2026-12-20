export default function CaseHistorySkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Loading case history">
      {/* Overview Card Skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="space-y-2">
            <div className="h-3 w-48 rounded bg-slate-200" />
            <div className="h-6 w-56 rounded bg-slate-200" />
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-full bg-slate-200" />
            <div className="h-6 w-28 rounded-full bg-slate-100" />
            <div className="h-6 w-24 rounded-full bg-blue-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="h-4 w-36 rounded bg-slate-200" />
            <div className="h-3 w-44 rounded bg-slate-100" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="h-4 w-48 rounded bg-slate-200" />
          </div>
          <div className="sm:col-span-2 border-t border-slate-200 pt-3 space-y-2">
            <div className="h-3 w-36 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-200" />
            <div className="h-4 w-3/4 rounded bg-slate-100" />
          </div>
        </div>
      </div>

      {/* Kunsill AI Card Skeleton */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-56 rounded bg-blue-200/70" />
          <div className="h-5 w-32 rounded bg-amber-100" />
        </div>
        <div className="h-3 w-5/6 rounded bg-blue-100" />
        <div className="h-4 w-full rounded bg-blue-100" />
        <div className="h-4 w-2/3 rounded bg-blue-100" />
      </div>

      {/* Timeline Card Skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="h-4 w-52 rounded bg-slate-200" />
          <div className="h-3 w-20 rounded bg-slate-100" />
        </div>
        {[1, 2, 3].map((step) => (
          <div key={step} className="ml-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="h-3 w-24 rounded bg-slate-200" />
            </div>
            <div className="h-3 w-36 rounded bg-slate-100" />
            <div className="h-4 w-11/12 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
