"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  UserCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import DashboardSidebar, {
  DASHBOARD_NAV_ITEMS,
} from "@/components/dashboard/dashboardSidebar";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeItem = DASHBOARD_NAV_ITEMS.find((item) =>
    pathname.startsWith(item.href)
  );

  function handleLogout() {
    router.push("/login");
  }

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900">
      <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="text-sm font-bold tracking-wide text-blue-800 uppercase whitespace-nowrap">
            Kunsill AI
          </span>
          <span className="h-5 w-px bg-slate-200 mx-0.5 sm:mx-1 shrink-0" />
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition shrink-0"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </button>
          <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
            {activeItem ? activeItem.label : "Dashboard"}
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <UserCircle className="h-5 w-5 text-slate-500" />
            <span className="hidden sm:inline">Staff User</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <DashboardSidebar pathname={pathname} sidebarOpen={sidebarOpen} />
	<main className="flex-1 overflow-y-auto p-4 sm:p-6 min-w-0">{children}</main>
      </div>
    </div>
  );
}
