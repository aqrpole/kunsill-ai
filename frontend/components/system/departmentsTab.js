"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Loader2, Building2 } from "lucide-react";
import { systemMessages, systemValidationRules } from "../common/appConfig";
import {
  isNationalSystemOperator,
  validateDepartmentName,
  formatSystemTimestamp,
} from "./systemPermissions";
import {
  fetchSystemDepartments,
  createSystemDepartment,
  updateSystemDepartment,
  toggleSystemDepartmentStatus,
  deleteSystemDepartment,
} from "./systemApiService";
import {
  SYSTEM_FIXED_BTN,
  SystemPageSizeSelect,
  SystemPaginationFooter,
  SystemCrudRowActions,
} from "./systemTableControls";

export default function DepartmentsTab({ user, initialCouncils = [], onNotify }) {
  const isNational = isNationalSystemOperator(user);
  const [selectedScope, setSelectedScope] = useState(isNational ? "" : user?.councilCode || "");
  const [councils, setCouncils] = useState(initialCouncils);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [newDeptName, setNewDeptName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDeptName, setEditDeptName] = useState("");

  const loadDepartments = useCallback(async (scope = selectedScope, targetPage = page, targetLimit = limit) => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await fetchSystemDepartments(user.id, { council: scope, page: targetPage, limit: targetLimit });
      if (data.councils) setCouncils(data.councils);
      setDepartments(scope ? data.items || [] : []);
      setTotal(scope ? data.total ?? 0 : 0);
    } catch (err) {
      onNotify("error", err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedScope, page, limit, onNotify]);

  useEffect(() => {
    loadDepartments(selectedScope, page, limit);
  }, [selectedScope, page, limit, loadDepartments]);

  async function runAction(id, fn, okMsg) {
    setBusyId(id);
    onNotify(null, "");
    try {
      await fn();
      onNotify("success", okMsg);
      await loadDepartments(selectedScope, page, limit);
      return true;
    } catch (err) {
      onNotify("error", err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdd() {
    const err = validateDepartmentName(newDeptName);
    if (err) return onNotify("error", err);
    const councilCode = selectedScope === "NATIONAL" ? null : selectedScope;
    const ok = await runAction(
      "NEW",
      () => createSystemDepartment(user.id, { councilCode, deptName: newDeptName.trim() }),
      `Department "${newDeptName.trim()}" created.`
    );
    if (ok) {
      setNewDeptName("");
      setPage(1);
    }
  }

  async function handleSaveEdit(deptId) {
    const err = validateDepartmentName(editDeptName);
    if (err) return onNotify("error", err);
    const ok = await runAction(
      deptId,
      () => updateSystemDepartment(user.id, deptId, { deptName: editDeptName.trim() }),
      "Department updated."
    );
    if (ok) setEditingId(null);
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">Departments</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage departments within a council or National scope. Department IDs are generated automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedScope}
            disabled={!isNational || loading}
            onChange={(e) => { setSelectedScope(e.target.value); setPage(1); setEditingId(null); }}
            className="w-52 truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100"
          >
            {isNational ? (
              <>
                <option value="">-- Select Council / Scope --</option>
                <option value="NATIONAL">National</option>
                {councils.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </>
            ) : (
              <option value={user?.councilCode || ""}>
                {user?.councilName || user?.councilCode}
              </option>
            )}
          </select>

          <SystemPageSizeSelect
            limit={limit}
            disabled={loading || !selectedScope}
            onChange={(nextLimit) => { setLimit(nextLimit); setPage(1); }}
          />
        </div>
      </div>

      {!selectedScope ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <Building2 className="mx-auto h-7 w-7 text-slate-400" />
          <p className="text-xs font-medium text-slate-600">{systemMessages.selectCouncilPrompt}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] table-fixed text-left text-xs border-collapse">
              <thead className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="w-[155px] px-3 py-3">Dept ID</th>
                  <th className="w-[275px] px-3 py-3">Department Name</th>
                  <th className="w-[150px] px-3 py-3">Last Updated</th>
                  <th className="w-[105px] px-3 py-3 text-center">Status</th>
                  <th className="w-[245px] px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-blue-50/60 border-b-2 border-blue-100 align-middle">
                  <td className="px-3 py-2.5 text-[11px] italic text-slate-500">Auto-generated</td>
                  <td className="px-3 py-2.5" colSpan={2}>
                    <input
                      type="text"
                      maxLength={systemValidationRules.deptNameMaxLength}
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      placeholder="New department name *"
                      className={`${inputClass} border-blue-200`}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-800">
                      New
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      disabled={busyId === "NEW" || !newDeptName.trim()}
                      onClick={handleAdd}
                      className={`${SYSTEM_FIXED_BTN} bg-blue-800 font-semibold text-white hover:bg-blue-900`}
                    >
                      {busyId === "NEW" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>Add</span>
                    </button>
                  </td>
                </tr>

                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Loading departments...</td></tr>
                ) : !departments.length ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No departments found for this scope.</td></tr>
                ) : (
                  departments.map((dept) => {
                    const isEditing = editingId === dept.id;
                    return (
                      <tr key={dept.id} className={`border-b border-slate-100 align-middle ${isEditing ? "bg-amber-50/40" : "hover:bg-slate-50/70"}`}>
                        <td className="px-3 py-2.5 font-mono text-slate-700 truncate" title={dept.id}>{dept.id}</td>
                        <td className="px-3 py-2.5">
                          {isEditing ? (
                            <input
                              type="text"
                              maxLength={systemValidationRules.deptNameMaxLength}
                              value={editDeptName}
                              onChange={(e) => setEditDeptName(e.target.value)}
                              className={inputClass}
                            />
                          ) : (
                            <div className="font-medium text-slate-900 truncate" title={dept.deptName}>{dept.deptName}</div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                          {formatSystemTimestamp(dept.updatedAt || dept.createdAt)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${dept.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                            {dept.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <SystemCrudRowActions
                            isActive={dept.isActive}
                            isEditing={isEditing}
                            busy={busyId === dept.id}
                            onStartEdit={() => { setEditingId(dept.id); setEditDeptName(dept.deptName); }}
                            onSave={() => handleSaveEdit(dept.id)}
                            onCancel={() => setEditingId(null)}
                            onToggleStatus={() =>
                              runAction(
                                dept.id,
                                () => toggleSystemDepartmentStatus(user.id, dept.id, !dept.isActive),
                                `Department "${dept.deptName}" marked ${!dept.isActive ? "active" : "inactive"}.`
                              )
                            }
                            onDelete={() => {
                              if (!window.confirm(systemMessages.confirmDeleteDept(dept.deptName, dept.id))) return;
                              runAction(dept.id, () => deleteSystemDepartment(user.id, dept.id), `Deleted department ${dept.id}.`);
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
      )}
    </section>
  );
}
