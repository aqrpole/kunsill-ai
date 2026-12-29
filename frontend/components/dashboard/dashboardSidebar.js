//admin-only if check kept commented until auth/Redux is wired)

"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Ticket,
  History,
  RotateCcw,
  MapPin,
  BarChart3,
  Users,
  Settings,
} from "lucide-react";

import { useSelector }       from "react-redux";
import { canAccessTeamPage } from "../team/teamPermissions";

export const DASHBOARD_NAV_ITEMS = [
  { label: "Overview",         href: "/dashboard/overview", icon: LayoutDashboard },
  { label: "Tickets/Requests", href: "/dashboard/tickets-requests", icon: Ticket },
  { label: "Case History",     href: "/dashboard/case-history", icon: History },
  { label: "Audit & Revert",   href: "/dashboard/audit-revert", icon: RotateCcw, adminOnly: true },
  { label: "Map & Hotspot",    href: "/dashboard/map-and-hotspot", icon: MapPin },
  { label: "Analytics",        href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Team",             href: "/dashboard/team", icon: Users, adminOnly: true },
  { label: "System",           href: "/dashboard/system", icon: Settings, adminOnly: true },
];

export default function DashboardSidebar({ pathname, sidebarOpen }) {
  // const currentUserRole = useSelector((state) => state.auth.role);
	const user = useSelector((state) => state.auth.user);
	const visibleNavItems = DASHBOARD_NAV_ITEMS.filter(
		(item) => item.href !== "/dashboard/team" || canAccessTeamPage(user)
	);

  return (
    <aside
      className={`${sidebarOpen ? "w-56 sm:w-60" : "w-16"} shrink-0 bg-white border-r border-slate-200 flex flex-col transition-all duration-200`}
    >
      <nav className="flex-1 p-2.5 space-y-1">
      {visibleNavItems.map(({ label, href, icon: Icon, adminOnly }) => {
	  //DASHBOARD_NAV_ITEMS.map(({ label, href, icon: Icon, adminOnly }) => {
          // Uncomment when auth/Redux is live so only COUNCIL_ADMIN & SUPER_ADMIN see Audit & Revert:
          // if (adminOnly && !["COUNCIL_ADMIN", "SUPER_ADMIN"].includes(currentUserRole)) return null;

          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={!sidebarOpen ? label : undefined}
              className={`group relative flex items-center rounded-lg text-sm font-medium transition ${
                sidebarOpen ? "gap-3 px-3 py-2" : "justify-center p-2.5"
              } ${
                isActive ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className={`${sidebarOpen ? "h-4 w-4" : "h-5 w-5"} shrink-0`} />
              {sidebarOpen && <span className="truncate">{label}</span>}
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
  );
}
