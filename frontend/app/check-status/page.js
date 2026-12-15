import { Suspense }      from "react";
import CheckStatusClient from "@/components/checkStatus/checkStatusClient";

export default function CheckStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center text-sm text-slate-500">
          Loading status tracker...
        </div>
      }
    >
      <CheckStatusClient />
    </Suspense>
  );
}
