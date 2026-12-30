"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Loader2, Search, X } from "lucide-react";
import { systemMessages, systemValidationRules } from "../common/appConfig";
import { validateCouncilFields, formatSystemTimestamp } from "./systemPermissions";
import {
  fetchSystemCouncils,
  createSystemCouncil,
  updateSystemCouncil,
  toggleSystemCouncilStatus,
  deleteSystemCouncil,
} from "./systemApiService";
import {
  SYSTEM_FIXED_BTN,
  SystemPageSizeSelect,
  SystemPaginationFooter,
  SystemCrudRowActions,
} from "./systemTableControls";

export default function CouncilsTab({ user, onNotify }) {
  const [councils, setCouncils] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [newForm, setNewForm] = useState({ code: "", name: "" });
  const [editingCode, setEditingCode] = useState(null);
  const [editName, setEditName] = useState("");

  const loadCouncils = useCallback(async (targetPage = page, targetLimit = limit, q = activeSearch) => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await fetchSystemCouncils(user.id, { page: targetPage, limit: targetLimit, search: q });
      setCouncils(data.items || []);
      setTotal(data.total ?? 0);
    } catch (err) {
      onNotify("error", err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id, page, limit, activeSearch, onNotify]);

  useEffect(() => {
    loadCouncils(page, limit, activeSearch);
  }, [page, limit, activeSearch, loadCouncils]);

  async function runAction(id, fn, okMsg) {
    setBusyId(id);
    onNotify(null, "");
    try {
      await fn();
      onNotify("success", okMsg);
      await loadCouncils(page, limit, activeSearch);
      return true;
    } catch (err) {
      onNotify("error", err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdd() {
    const payload = { code: newForm.code.trim().toUpperCase(), name: newForm.name.trim() };
    const err = validateCouncilFields(payload, true);
    if (err) return onNotify("error", err);
    const ok = await runAction("NEW", () => createSystemCouncil(user.id, payload), `Council ${payload.name} added.`);
    if (ok) {
      setNewForm({ code: "", name: "" });
      setPage(1);
    }
  }

  async function handleSaveEdit(code) {
    const err = validateCouncilFields({ name: editName }, false);
    if (err) return onNotify("error", err);
    const ok = await runAction(code, () => updateSystemCouncil(user.id, code, { name: editName.trim() }), "Council updated.");
    if (ok) setEditingCode(null);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">Local Councils</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Add or update Malta local councils. Councils with existing departments or users must be deactivated rather than deleted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="inline-flex items-center gap-1.5">
            <div className="relative w-48">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Filter code or name..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
            <button type="submit" disabled={loading} className="rounded-lg bg-blue-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-900">
              Search
            </button>
            {(activeSearch || searchInput) && (
              <button type="button" onClick={handleClearSearch} className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <SystemPageSizeSelect
            limit={limit}
            disabled={loading}
            onChange={(nextLimit) => { setLimit(nextLimit); setPage(1); }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] table-fixed text-left text-xs border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-[110px] px-3 py-3">Code</th>
                <th className="w-[290px] px-3 py-3">Council Name</th>
                <th className="w-[155px] px-3 py-3">Created</th>
                <th className="w-[105px] px-3 py-3 text-center">Status</th>
                <th className="w-[245px] px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-blue-50/60 border-b-2 border-blue-100 align-middle">
                <td className="px-3 py-2.5">
                  <input
                    type="text"
                    maxLength={systemValidationRules.councilCodeMaxLength}
                    value={newForm.code}
                    onChange={(e) => setNewForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    placeholder="SLU *"
                    className={`${inputClass} border-blue-200 font-mono uppercase`}
                  />
                </td>
                <td className="px-3 py-2.5" colSpan={2}>
                  <input
                    type="text"
                    maxLength={systemValidationRules.councilNameMaxLength}
                    value={newForm.name}
                    onChange={(e) => setNewForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Council name *"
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
                    disabled={busyId === "NEW" || !newForm.code.trim() || !newForm.name.trim()}
                    onClick={handleAdd}
                    className={`${SYSTEM_FIXED_BTN} bg-blue-800 font-semibold text-white hover:bg-blue-900`}
                  >
                    {busyId === "NEW" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    <span>Add</span>
                  </button>
                </td>
              </tr>

              {loading ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">Loading councils...</td></tr>
              ) : !councils.length ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">No councils match your filter.</td></tr>
              ) : (
                councils.map((council) => {
                  const isEditing = editingCode === council.code;
                  return (
                    <tr key={council.code} className={`border-b border-slate-100 align-middle ${isEditing ? "bg-amber-50/40" : "hover:bg-slate-50/70"}`}>
                      <td className="px-3 py-2.5 font-mono font-semibold text-slate-800">{council.code}</td>
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <input
                            type="text"
                            maxLength={systemValidationRules.councilNameMaxLength}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className={inputClass}
                          />
                        ) : (
                          <div className="font-medium text-slate-900 truncate" title={council.name}>{council.name}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                        {formatSystemTimestamp(council.createdAt)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${council.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                          {council.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <SystemCrudRowActions
                          isActive={council.isActive}
                          isEditing={isEditing}
                          busy={busyId === council.code}
                          onStartEdit={() => { setEditingCode(council.code); setEditName(council.name); }}
                          onSave={() => handleSaveEdit(council.code)}
                          onCancel={() => setEditingCode(null)}
                          onToggleStatus={() =>
                            runAction(
                              council.code,
                              () => toggleSystemCouncilStatus(user.id, council.code, !council.isActive),
                              `Council ${council.code} marked ${!council.isActive ? "active" : "inactive"}.`
                            )
                          }
                          onDelete={() => {
                            if (!window.confirm(systemMessages.confirmDeleteCouncil(council.name, council.code))) return;
                            runAction(council.code, () => deleteSystemCouncil(user.id, council.code), `Deleted council ${council.code}.`);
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
