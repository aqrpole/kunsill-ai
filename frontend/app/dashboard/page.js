//import { redirect } from "next/navigation";

//export default function DashboardIndexPage() {
//  redirect("/dashboard/overview");
//}
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MapPin,
  BarChart3,
  Users,
  Settings,
  UserCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard/overview", icon: LayoutDashboard },
  { label: "Map & Hotspot", href: "/dashboard/map-and-hotspot", icon: MapPin },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Team", href: "/dashboard/team", icon: Users },
  { label: "System", href: "/dashboard/system", icon: Settings },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const activeItem = NAV_ITEMS.find((item) => pathname.startsWith(item.href));

  function handleLogout() {
    // Wire real auth/token clearing here later
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Full-Width Top Header: Brand -> Toggle Icon -> Active Title */}
      <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold tracking-wide text-blue-800 uppercase whitespace-nowrap">
            Kunsill AI
          </span>

          <span className="h-5 w-px bg-slate-200 mx-1" />

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </button>

          <h1 className="text-lg font-semibold text-slate-900">
            {activeItem ? activeItem.label : "Dashboard"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <UserCircle className="h-5 w-5 text-slate-500" />
            <span>Staff User</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </header>

      {/* Body Row: Collapsible Left Nav + Active Page Content */}
      <div className="flex-1 flex min-h-0">
        <aside
          className={`${
            sidebarOpen ? "w-60" : "w-16"
          } shrink-0 bg-white border-r border-slate-200 flex flex-col transition-all duration-200`}
        >
          <nav className="flex-1 p-2.5 space-y-1">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const isActive = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  title={!sidebarOpen ? label : undefined}
                  className={`group relative flex items-center rounded-lg text-sm font-medium transition ${
                    sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2.5"
                  } ${
                    isActive
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`${sidebarOpen ? "h-4 w-4" : "h-5 w-5"} shrink-0`}
                  />

                  {sidebarOpen && <span className="truncate">{label}</span>}

                  {/* Instant hover tooltip when collapsed */}
                  {!sidebarOpen && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-full ml-2.5 z-50 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100"
                    >
                      {label}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
