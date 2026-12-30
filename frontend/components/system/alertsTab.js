"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Loader2, RefreshCw } from "lucide-react";
import { systemMessages, systemValidationRules } from "../common/appConfig";
import { validateAlertMessage, formatSystemTimestamp } from "./systemPermissions";
import {
  fetchSystemAlerts,
  createSystemAlert,
  updateSystemAlert,
  toggleSystemAlertStatus,
  deleteSystemAlert,
} from "./systemApiService";
import {
  SYSTEM_FIXED_BTN,
  SystemPageSizeSelect,
  SystemPaginationFooter,
  SystemCrudRowActions,
} from "./systemTableControls";

const SEVERITY_OPTIONS = ["INFO", "WARNING", "URGENT"];
const SEVERITY_BADGE = {
  INFO: "bg-sky-100 text-sky-800",
  WARNING: "bg-amber-100 text-amber-900",
  URGENT: "bg-red-100 text-red-800",
};

export default function AlertsTab({ user, onNotify }) {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [newForm, setNewForm] = useState({ title: "", message: "", severity: "WARNING" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", message: "", severity: "WARNING" });

  const loadAlerts = useCallback(async (targetPage = page, targetLimit = limit) => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await fetchSystemAlerts(user.id, { page: targetPage, limit: targetLimit });
      setAlerts(data.items || []);
      setTotal(data.total ?? 0);
    } catch (err) {
      onNotify("error", err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, page, limit, onNotify]);

  useEffect(() => {
    loadAlerts(page, limit);
  }, [page, limit, loadAlerts]);

  async function runAction(id, fn, okMsg) {
    setBusyId(id);
    onNotify(null, "");
    try {
      await fn();
      onNotify("success", okMsg);
      await loadAlerts(page, limit);
      return true;
    } catch (err) {
      onNotify("error", err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdd() {
    if (newForm.title.trim().length < 2) return onNotify("error", "Alert title must be at least 2 characters.");
    const err = validateAlertMessage(newForm.message);
    if (err) return onNotify("error", err);

    const ok = await runAction(
      "NEW",
      () => createSystemAlert(user.id, {
        title: newForm.title.trim(),
        message: newForm.message.trim(),
        severity: newForm.severity,
      }),
      "System alert created."
    );
    if (ok) {
      setNewForm({ title: "", message: "", severity: "WARNING" });
      setPage(1);
    }
  }

  async function handleSaveEdit(alertId) {
    if (editForm.title.trim().length < 2) return onNotify("error", "Alert title must be at least 2 characters.");
    const err = validateAlertMessage(editForm.message);
    if (err) return onNotify("error", err);

    const ok = await runAction(
      alertId,
      () => updateSystemAlert(user.id, alertId, {
        title: editForm.title.trim(),
        message: editForm.message.trim(),
        severity: editForm.severity,
      }),
      "System alert updated."
    );
    if (ok) setEditingId(null);
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">System Alerts (Login Marquee)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Create and manage active service announcements displayed on the login page marquee.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SystemPageSizeSelect
            limit={limit}
            disabled={loading}
            onChange={(nextLimit) => { setLimit(nextLimit); setPage(1); }}
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => loadAlerts(page, limit)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1140px] table-fixed text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-[190px] px-3 py-3">Title</th>
                <th className="w-[330px] px-3 py-3">Alert Message</th>
                <th className="w-[105px] px-3 py-3 text-center">Severity</th>
                <th className="w-[140px] px-3 py-3">Created By</th>
                <th className="w-[140px] px-3 py-3">Last Updated</th>
                <th className="w-[95px] px-3 py-3 text-center">Status</th>
                <th className="w-[240px] px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-blue-50/60 border-b-2 border-blue-100 align-middle">
                <td className="px-3 py-2.5">
                  <input
                    type="text"
                    maxLength={140}
                    value={newForm.title}
                    onChange={(e) => setNewForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Alert title *"
                    className={`${inputClass} border-blue-200`}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <input
                    type="text"
                    maxLength={systemValidationRules.alertMessageMaxLength}
                    value={newForm.message}
                    onChange={(e) => setNewForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="Marquee message *"
                    className={`${inputClass} border-blue-200`}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <select
                    value={newForm.severity}
                    onChange={(e) => setNewForm((p) => ({ ...p, severity: e.target.value }))}
                    className={`${inputClass} border-blue-200`}
                  >
                    {SEVERITY_OPTIONS.map((sev) => <option key={sev} value={sev}>{sev}</option>)}
                  </select>
                </td>
                <td className="px-3 py-2.5 text-slate-400 italic" colSpan={2}>Auto-filled on save</td>
                <td className="px-3 py-2.5 text-center">
                  <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-800">
                    New
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    disabled={busyId === "NEW" || !newForm.title.trim() || !newForm.message.trim()}
                    onClick={handleAdd}
                    className={`${SYSTEM_FIXED_BTN} bg-blue-800 font-semibold text-white hover:bg-blue-900`}
                  >
                    {busyId === "NEW" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>Add</span>
                  </button>
                </td>
              </tr>

              {loading ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">Loading alerts...</td></tr>
              ) : !alerts.length ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No system alerts found.</td></tr>
              ) : (
                alerts.map((alert) => {
                  const isEditing = editingId === alert.id;
                  const latestTs = alert.updatedAt || alert.createdAt;
                  return (
                    <tr key={alert.id} className={`border-b border-slate-100 align-middle ${isEditing ? "bg-amber-50/40" : "hover:bg-slate-50/70"}`}>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input type="text" maxLength={140} value={editForm.title} onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))} className={inputClass} />
                        ) : (
                          <div className="font-semibold text-slate-900 truncate" title={alert.title}>{alert.title}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input type="text" maxLength={systemValidationRules.alertMessageMaxLength} value={editForm.message} onChange={(e) => setEditForm((p) => ({ ...p, message: e.target.value }))} className={inputClass} />
                        ) : (
                          <div className="text-slate-700 break-words">{alert.message}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {isEditing ? (
                          <select value={editForm.severity} onChange={(e) => setEditForm((p) => ({ ...p, severity: e.target.value }))} className={inputClass}>
                            {SEVERITY_OPTIONS.map((sev) => <option key={sev} value={sev}>{sev}</option>)}
                          </select>
                        ) : (
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${SEVERITY_BADGE[alert.severity] || "bg-slate-100 text-slate-700"}`}>
                            {alert.severity}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 truncate" title={alert.createdByName || ""}>
                        {alert.createdByName || "System"}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                        {formatSystemTimestamp(latestTs)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${alert.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                          {alert.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <SystemCrudRowActions
                          isActive={alert.isActive}
                          isEditing={isEditing}
                          busy={busyId === alert.id}
                          onStartEdit={() => {
                            setEditingId(alert.id);
                            setEditForm({ title: alert.title || "", message: alert.message || "", severity: alert.severity || "WARNING" });
                          }}
                          onSave={() => handleSaveEdit(alert.id)}
                          onCancel={() => setEditingId(null)}
                          onToggleStatus={() =>
                            runAction(
                              alert.id,
                              () => toggleSystemAlertStatus(user.id, alert.id, !alert.isActive),
                              `Alert marked ${!alert.isActive ? "active" : "inactive"}.`
                            )
                          }
                          onDelete={() => {
                            if (!window.confirm(systemMessages.confirmDeleteAlert)) return;
                            runAction(alert.id, () => deleteSystemAlert(user.id, alert.id), "System alert deleted.");
                          }}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <SystemPaginationFooter page={page} limit={limit} total={total} loading={loading} onPageChange={setPage} />
      </div>
    </section>
  );
}
