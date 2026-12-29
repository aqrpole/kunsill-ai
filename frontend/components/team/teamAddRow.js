"use client";

import { useState } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import {
  getAssignableRoles,
  getAssignableCouncils,
  filterDepartmentsByCouncil,
  filterSupervisorsForTarget,
} from "./teamPermissions";

function buildEmptyForm(defaultCouncil, defaultRole) {
  return {
    fullName: "",
    email: "",
    councilCode: defaultCouncil,
    deptId: "",
    role: defaultRole,
    bossId: "",
  };
}

export default function TeamAddRow({
  currentUser,
  councils,
  departments,
  supervisors,
  busy,
  onAddUser,
}) {
  const assignableRoles = getAssignableRoles(currentUser);
  const assignableCouncils = getAssignableCouncils(currentUser, councils);
  const lockedToCouncil = Boolean(currentUser?.councilCode);
  const defaultCouncil = lockedToCouncil
    ? currentUser.councilCode
    : assignableCouncils[0]?.code ?? "";
  const defaultRole = assignableRoles.some((r) => r.value === "STAFF")
    ? "STAFF"
    : assignableRoles[0]?.value || "VIEWER";

  const [form, setForm] = useState(() => buildEmptyForm(defaultCouncil, defaultRole));
  const scopedDepts = filterDepartmentsByCouncil(departments, form.councilCode);
  const eligibleSupervisors = filterSupervisorsForTarget(supervisors, form.councilCode, form.role);
  const canSubmit = Boolean(form.fullName.trim() && form.email.trim());

  function updateField(key, value) {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "councilCode" ? { deptId: "", bossId: "" } : {}),
      ...(key === "role" ? { bossId: "" } : {}),
    }));
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    const ok = await onAddUser({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      councilCode: form.councilCode || null,
      deptId: form.deptId || null,
      bossId: form.bossId || null,
    });
    if (ok) setForm(buildEmptyForm(defaultCouncil, defaultRole));
  }

  const inputClass =
    "w-full min-w-0 truncate rounded-lg border border-blue-200 bg-white px-2 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700";

  return (
    <tr className="bg-blue-50/60 border-b-2 border-blue-100 align-middle">
      <td className="px-3 py-2.5">
        <input
          type="text"
          value={form.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          placeholder="Name Surname *"
          className={inputClass}
        />
      </td>
      <td className="px-3 py-2.5">
        <input
          type="email"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="name.surname@gov.mt *"
          className={inputClass}
        />
      </td>
      <td className="px-3 py-2.5">
        <select value={form.councilCode} disabled={lockedToCouncil} onChange={(e) => updateField("councilCode", e.target.value)} className={`${inputClass} disabled:bg-slate-100`}>
          {assignableCouncils.map((c) => <option key={c.code || "NAT"} value={c.code}>{c.name}</option>)}
        </select>
      </td>
      <td className="px-3 py-2.5">
        <select value={form.deptId} onChange={(e) => updateField("deptId", e.target.value)} className={inputClass}>
          <option value="">Select department</option>
          {scopedDepts.map((d) => <option key={d.id} value={d.id}>{d.deptName}</option>)}
        </select>
      </td>
      <td className="px-3 py-2.5">
        <select value={form.role} onChange={(e) => updateField("role", e.target.value)} className={inputClass}>
          {assignableRoles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
      </td>
      <td className="px-3 py-2.5">
        <select
          value={form.role === "SUPER_ADMIN" ? "" : form.bossId}
          disabled={form.role === "SUPER_ADMIN"}
          onChange={(e) => updateField("bossId", e.target.value)}
          className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400`}
        >
          <option value="">None (Top Level)</option>
          {eligibleSupervisors.map((b) => <option key={b.id} value={b.id}>{b.fullName}</option>)}
        </select>
      </td>
      <td className="px-3 py-2.5 text-center align-middle">
        <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-blue-800">
          New
        </span>
      </td>
      <td className="px-3 py-2.5 text-right align-middle">
        <button
          type="button"
          disabled={busy || !canSubmit}
          onClick={handleSubmit}
          className="inline-flex w-[88px] h-7 items-center justify-center gap-1 rounded-lg bg-blue-800 px-2 text-xs font-semibold text-white hover:bg-blue-900 disabled:bg-slate-300 transition"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : <UserPlus className="h-3.5 w-3.5 shrink-0" />}
          <span className="truncate">Add</span>
        </button>
      </td>
    </tr>
  );
}
