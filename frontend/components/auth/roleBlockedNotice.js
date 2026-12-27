"use client";

import { ShieldAlert, ArrowLeft } from "lucide-react";
import { authMessages }           from "../common/appConfig";

export default function RoleBlockedNotice({ user, onBackToLogin }) {
  const isSuspended = user?.accountStatus === "SUSPENDED";
  const title = isSuspended
    ? authMessages.suspendedAccountTitle
    : authMessages.pendingApprovalTitle;
  const body = isSuspended
    ? authMessages.suspendedAccountBody
    : authMessages.pendingApprovalBody;

  return (
    <div className="w-full max-w-md rounded-2xl border border-amber-300 bg-white p-7 shadow-sm text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <ShieldAlert className="h-6 w-6" />
      </div>

      <div className="space-y-1">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="text-xs font-mono text-slate-500">
          {user?.fullName} ({user?.username})
        </p>
      </div>

      <p className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-950">
        {body}
      </p>

      <button
        type="button"
        onClick={onBackToLogin}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Login
      </button>
    </div>
  );
}
