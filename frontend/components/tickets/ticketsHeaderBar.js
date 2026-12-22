/* Top Header & Claim Buttons
 */

"use client";

import { Download, Loader2 } from "lucide-react";
import { staffConfig } from "../common/appConfig";

export default function TicketsHeaderBar({
  claimedCount,
  claimingTarget,
  onClaim,
}) {
  const fullClaimCount = staffConfig.maxClaimLimit;
  const halfClaimCount = Math.max(1, Math.floor(fullClaimCount * 0.5));
  const remainingSlots = Math.max(0, fullClaimCount - claimedCount);
  const isAtLimit = remainingSlots === 0;
  const isClaiming = Boolean(claimingTarget);
  const isFullLoading = claimingTarget === "full";
  const isHalfLoading = claimingTarget === "half";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Tickets/Requests</h2>
          <p className="text-xs text-slate-500">
            Assigned to <strong>{staffConfig.currentStaffUser}</strong> •{" "}
            {claimedCount} / {fullClaimCount} active claimed
          </p>
        </div>

        <div className="flex items-center gap-2 sm:ml-3">
          <button
            type="button"
            disabled={isClaiming || isAtLimit}
            onClick={() => onClaim(fullClaimCount, "full")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-900 disabled:bg-slate-300 transition"
          >
            {isFullLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Claim {fullClaimCount}
          </button>

          <button
            type="button"
            disabled={isClaiming || isAtLimit}
            onClick={() => onClaim(halfClaimCount, "half")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50 transition"
          >
            {isHalfLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Claim {halfClaimCount}
          </button>
        </div>
      </div>

      {isAtLimit && (
        <span className="self-start sm:self-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          Max claim limit reached ({fullClaimCount})
        </span>
      )}
    </div>
  );
}
