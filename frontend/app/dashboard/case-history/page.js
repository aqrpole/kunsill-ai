import { Suspense } from "react";
import CaseHistoryClient from "@/components/caseHistory/caseHistoryClient";

export default function CaseHistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-center text-sm text-slate-500">
          Loading case history...
        </div>
      }
    >
      <CaseHistoryClient />
    </Suspense>
  );
}
