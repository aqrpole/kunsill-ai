/*export default function Page() {
  return (
    <div className="p-6 text-slate-900">
      <h1 className="text-xl font-semibold">Hello from dashboard/system/page.js</h1>
    </div>
  );
}*/
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { AlertCircle, CheckCircle2, Settings2 } from "lucide-react";
import { systemMessages } from "@/components/common/appConfig";
import { getVisibleSystemTabs } from "@/components/system/systemPermissions";
import AlertsTab from "@/components/system/alertsTab";
import CouncilsTab from "@/components/system/councilsTab";
import DepartmentsTab from "@/components/system/departmentsTab";

export default function SystemPage() {
  const { user, metadata } = useSelector((state) => state.auth);
  const visibleTabs = useMemo(() => getVisibleSystemTabs(user), [user]);
  const [activeTab, setActiveTab] = useState("");
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    if (!visibleTabs.length) {
      setActiveTab("");
      return;
    }
    if (!visibleTabs.some((t) => t.id === activeTab)) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [visibleTabs, activeTab]);

  const handleNotify = useCallback((type, text) => {
    if (!type || !text) setBanner(null);
    else setBanner({ type, text });
  }, []);

  function handleTabSelect(tabId) {
    setActiveTab(tabId);
    setBanner(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">System Administration</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage platform announcements, councils, and organizational departments within your permitted scope.
        </p>
      </div>

      {!visibleTabs.length ? (
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-2">
          <Settings2 className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">System Settings</h3>
          <p className="text-xs text-slate-500">{systemMessages.noAssignedTabs}</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-2">
            {visibleTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabSelect(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? "bg-blue-800 text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {banner && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                banner.type === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {banner.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
          )}

          {activeTab === "alerts" && <AlertsTab user={user} onNotify={handleNotify} />}
          {activeTab === "councils" && <CouncilsTab user={user} onNotify={handleNotify} />}
          {activeTab === "departments" && (
            <DepartmentsTab
              user={user}
              initialCouncils={metadata?.councils || []}
              onNotify={handleNotify}
            />
          )}
        </>
      )}
    </div>
  );
}
