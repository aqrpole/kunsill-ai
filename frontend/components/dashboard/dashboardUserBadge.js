// dashboard -> Header User Name + Role Badge
"use client";

import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { LogOut } from "lucide-react";
import { logoutAuthSession } from "@/store/authSlice";

export default function DashboardUserBadge() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  if (!user) return null;

  const formattedRole = String(user.role || "").replace(/_/g, " ");

  function handleLogout() {
    dispatch(logoutAuthSession());
    router.replace("/login");
  }

  return (
    <div className="flex items-center gap-3">
      <div className="text-right leading-tight">
        <p className="text-xs sm:text-sm font-semibold text-slate-900">
          {user.fullName}
        </p>
        <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wide text-slate-500">
          {formattedRole}
          {user.councilName ? ` • ${user.councilName}` : ""}
        </p>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        title="Sign out"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Logout</span>
      </button>
    </div>
  );
}
