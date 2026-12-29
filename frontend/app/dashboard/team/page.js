/*export default function Page() {
  return (
    <div className="p-6 text-slate-900">
      <h1 className="text-xl font-semibold">Hello from dashboard/team/page.js</h1>
    </div>
  );
}*/
"use client";

import { useCallback, useEffect, useState }      from "react";
import { useDispatch, useSelector }              from "react-redux";
import { AlertCircle, CheckCircle2, RefreshCw, ShieldAlert } from "lucide-react";
import { setAuthSession }                        from "@/store/authSlice";
import {
  canAccessTeamPage,
  isNationalOperator,
  validateMemberFields,
} from "@/components/team/teamPermissions";
import {
  fetchTeamRecords,
  createTeamMember,
  updateTeamMember,
  updateTeamMemberStatus,
  deleteTeamMember,
} from "@/components/team/teamApiService";
import TeamSearchBar from "@/components/team/teamSearchBar";
import TeamTable from "@/components/team/teamTable";

export default function TeamManagementPage() {
  const dispatch = useDispatch();
  const { user, metadata } = useSelector((state) => state.auth);
  const hasAccess = canAccessTeamPage(user);

  const [members, setMembers] = useState([]);
  const [councils, setCouncils] = useState(metadata?.councils || []);
  const [departments, setDepartments] = useState(metadata?.departments || []);
  const [supervisors, setSupervisors] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [councilFilter, setCouncilFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [banner, setBanner] = useState(null);

  const loadRecords = useCallback(
    async (searchTerm = activeSearch, scope = councilFilter, dept = deptFilter) => {
      if (!user?.id || !hasAccess) return;
      setLoading(true);
      try {
        const data = await fetchTeamRecords(user.id, { search: searchTerm, council: scope, dept });
        setMembers(data.users || []);
        setPendingCount(data.pendingCount ?? 0);
        if (data.councils) setCouncils(data.councils);
        if (data.departments) setDepartments(data.departments);
        if (data.supervisors) setSupervisors(data.supervisors);
      } catch (err) {
        setBanner({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    },
    [user?.id, hasAccess, activeSearch, councilFilter, deptFilter]
  );

  useEffect(() => {
    if (hasAccess) loadRecords("", "ALL", "ALL");
  }, [hasAccess, user?.id]);

  if (!hasAccess) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-white p-6 text-center space-y-2">
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-600" />
        <h2 className="text-base font-bold text-slate-900">Restricted Access</h2>
        <p className="text-xs text-slate-600">
          Team Management is restricted to IT Support, Council Admins, and Super Admins.
        </p>
      </div>
    );
  }

  const hasActiveFilters = Boolean(activeSearch || councilFilter !== "ALL" || deptFilter !== "ALL");

  function handleSearchSubmit() {
    const clean = searchInput.trim();
    setActiveSearch(clean);
    setBanner(null);
    loadRecords(clean, councilFilter, deptFilter);
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveSearch("");
    setCouncilFilter("ALL");
    setDeptFilter("ALL");
    setBanner(null);
    loadRecords("", "ALL", "ALL");
  }

  function handleScopeChange (nextScope) {
    setCouncilFilter (nextScope);
    setDeptFilter ("ALL");
    //Auto-fetch disabled on dropdown change so users can pick Scope and Dept before clicking Search.
    //loadRecords (activeSearch, nextScope, "ALL");
  }

  function handleDeptChange (nextDept) {
    setDeptFilter (nextDept);
    // Auto-fetch disabled on dropdown change; search executes explicitly via the Search button.
    //loadRecords (activeSearch, councilFilter, nextDept);
  }

  async function runAction(id, actionFn, successText) {
    setBusyId(id);
    setBanner(null);
    try {
      const res = await actionFn();
      if (id === user?.id && res?.user) {
        dispatch(setAuthSession({ user: res.user, metadata }));
      }
      setBanner({ type: "success", text: successText });
      await loadRecords(activeSearch, councilFilter, deptFilter);
      return true;
    } catch (err) {
      setBanner({ type: "error", text: err.message });
      return false;
    } finally {
      setBusyId(null);
    }
  }

	const handleAddUser = (payload) => {
		const validationError = validateMemberFields(payload);
		if (validationError) {
			setBanner({ type: "error", text: validationError });
			return Promise.resolve(false);
		}
		return runAction("NEW", () => createTeamMember(user.id, payload), `Added ${payload.fullName} successfully.`);
	};

	const handleUpdateUser = (userId, payload) => {
		const validationError = validateMemberFields(payload);
		if (validationError) {
			setBanner({ type: "error", text: validationError });
			return Promise.resolve(false);
		}
		return runAction(userId, () => updateTeamMember(user.id, userId, payload), "User details updated successfully.");
	};

  const handleStatusChange = (member, action, role = null) => {
    const verb = action === "SUSPEND" ? "suspend" : "restore";
    if (!window.confirm(`Are you sure you want to ${verb} ${member.fullName}?`)) return;
    runAction(member.id, () => updateTeamMemberStatus(user.id, member.id, action, role), `${member.fullName} updated.`);
  };

	const handleDeleteUser = (member) => {
		if (!window.confirm(`Permanently delete ${member.fullName} (${member.email})?`)) return;
		runAction(member.id, () => deleteTeamMember(user.id, member.id), `Removed ${member.fullName}.`);
	};

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Team Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Approve pending sign-ins directly below, or search by scope, department, or user to manage roles and access.
          </p>
        </div>
        <button type="button" onClick={() => loadRecords(activeSearch, councilFilter, deptFilter)} disabled={loading} className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {banner && (
        <div className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${banner.type === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
          {banner.type === "error" ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{banner.text}</span>
        </div>
      )}

      <TeamSearchBar
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        activeSearch={activeSearch}
        councilFilter={councilFilter}
        onCouncilFilterChange={handleScopeChange}
        deptFilter={deptFilter}
        onDeptFilterChange={handleDeptChange}
        councils={councils}
        departments={departments}
        showScopeFilter={isNationalOperator(user)}
        isSuperAdmin={user?.role === "SUPER_ADMIN"}
        pendingCount={pendingCount}
        loading={loading}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
      />

      <TeamTable
        members={members}
        loading={loading}
        busyId={busyId}
        hasActiveFilters={hasActiveFilters}
        activeSearch={activeSearch}
        currentUser={user}
        councils={councils}
        departments={departments}
        supervisors={supervisors}
        onAddUser={handleAddUser}
        onUpdateUser={handleUpdateUser}
        onStatusChange={handleStatusChange}
        onDeleteUser={handleDeleteUser}
      />
    </div>
  );
}
