"use client";

import { useEffect, useState } from "react";
import TeamRowActions from "./teamRowActions";
import {
  formatRoleLabel,
  getAssignableRoles,
  getAssignableCouncils,
  filterDepartmentsByCouncil,
  filterSupervisorsForTarget,
  formatAuditTooltip,
  canManageTargetUser,
  canSuspendOrRestoreTarget,
  canDeleteTarget,
} from "./teamPermissions";

const STATUS_BADGE = {
  ACTIVE: "bg-emerald-100 text-emerald-800",
  PENDING: "bg-amber-100 text-amber-900",
  SUSPENDED: "bg-red-100 text-red-800",
};

function buildRowDraft(member, currentUser, assignableCouncils, assignableRoles) {
  const lockedToCouncil = Boolean(currentUser?.councilCode);
  const councilCode = lockedToCouncil
    ? currentUser.councilCode
    : member.councilCode || assignableCouncils[0]?.code || "";
  const existingRole = member.role || member.lastRole || "";
  const role = assignableRoles.some((r) => r.value === existingRole)
    ? existingRole
    : assignableRoles[0]?.value || existingRole || "VIEWER";

  return {
    fullName: member.fullName || "",
    email: member.email || "",
    councilCode,
    deptId: member.deptId || "",
    role,
    bossId: role === "SUPER_ADMIN" ? "" : member.bossId || "",
  };
}

export default function TeamTableRow({
  member,
  currentUser,
  councils,
  departments,
  supervisors,
  busy,
  onUpdate,
  onStatusChange,
  onDelete,
}) {
  const canEdit = canManageTargetUser(currentUser, member);
  const canSuspendOrRestore = canSuspendOrRestoreTarget(currentUser, member);
  const canDelete = canDeleteTarget(currentUser, member);
  const assignableRoles = getAssignableRoles(currentUser);
  const assignableCouncils = getAssignableCouncils(currentUser, councils);
  const lockedToCouncil = Boolean(currentUser?.councilCode);

  const [isEditingText, setIsEditingText] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [draft, setDraft] = useState(() =>
    buildRowDraft(member, currentUser, assignableCouncils, assignableRoles)
  );

  useEffect(() => {
    setDraft(buildRowDraft(member, currentUser, assignableCouncils, assignableRoles));
    setIsDirty(false);
    setIsEditingText(false);
  }, [member]);

  function updateField(key, value) {
    setDraft((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "councilCode" ? { deptId: "", bossId: "" } : {}),
      ...(key === "role" ? { bossId: "" } : {}),
    }));
    setIsDirty(true);
  }

  function handleCancel() {
    setDraft(buildRowDraft(member, currentUser, assignableCouncils, assignableRoles));
    setIsDirty(false);
    setIsEditingText(false);
  }

  async function handleSave() {
    const ok = await onUpdate(member.id, {
      ...draft,
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      councilCode: draft.councilCode || null,
      deptId: draft.deptId || null,
      bossId: draft.bossId || null,
    });
    if (ok) {
      setIsDirty(false);
      setIsEditingText(false);
    }
  }

  const scopedDepts = filterDepartmentsByCouncil(departments, draft.councilCode);
  const deptLabel = departments.find((d) => d.id === member.deptId)?.deptName || "—";
  const eligibleSupervisors = filterSupervisorsForTarget(supervisors, draft.councilCode, draft.role, member.id);
	const hasExistingBoss = eligibleSupervisors.some((b) => b.id === draft.bossId);
	const rowSupervisors =
		draft.role !== "SUPER_ADMIN" && draft.bossId && !hasExistingBoss && member.bossName
		? [{ id: draft.bossId, fullName: member.bossName }, ...eligibleSupervisors]
		: eligibleSupervisors;
  const auditTooltip = formatAuditTooltip(member.updatedAt, member.updatedByName);
  const selectClass =
    "w-full min-w-0 truncate rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 disabled:bg-slate-100";

  return (
    <tr className={`border-b border-slate-100 align-middle ${isEditingText || isDirty ? "bg-amber-50/40" : "hover:bg-slate-50/70"}`}>
      <td className="px-3 py-2.5 overflow-hidden">
        {isEditingText ? (
          <input type="text" value={draft.fullName} onChange={(e) => updateField("fullName", e.target.value)} className={selectClass} />
        ) : (
          <div className="font-semibold text-slate-900 truncate" title={member.fullName}>{member.fullName}</div>
        )}
      </td>

      <td className="px-3 py-2.5 text-slate-700 overflow-hidden">
        {isEditingText ? (
          <input type="email" value={draft.email} onChange={(e) => updateField("email", e.target.value)} className={selectClass} />
        ) : (
          <div className="truncate" title={member.email}>{member.email}</div>
        )}
      </td>

      <td className="px-3 py-2.5 text-slate-700">
        {canEdit ? (
          <select value={draft.councilCode} disabled={lockedToCouncil || busy} onChange={(e) => updateField("councilCode", e.target.value)} className={selectClass}>
            {assignableCouncils.map((c) => <option key={c.code || "NAT"} value={c.code}>{c.name}</option>)}
          </select>
        ) : (
          <div className="truncate">{member.councilName || "National"}</div>
        )}
      </td>

      <td className="px-3 py-2.5 text-slate-700">
        {canEdit ? (
          <select value={draft.deptId} disabled={busy} onChange={(e) => updateField("deptId", e.target.value)} className={selectClass}>
            <option value="">None</option>
            {scopedDepts.map((d) => <option key={d.id} value={d.id}>{d.deptName}</option>)}
          </select>
        ) : (
          <div className="truncate" title={deptLabel}>{deptLabel}</div>
        )}
      </td>

      <td className="px-3 py-2.5">
        {canEdit ? (
          <select value={draft.role} disabled={busy || member.id === currentUser?.id} onChange={(e) => updateField("role", e.target.value)} className={selectClass}>
            {assignableRoles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        ) : (
          <div className="truncate font-medium text-slate-800">{formatRoleLabel(member.role || member.lastRole)}</div>
        )}
      </td>

      <td className="px-3 py-2.5 text-slate-600">
	{canEdit ? (
          <select
            value={draft.role === "SUPER_ADMIN" ? "" : draft.bossId}
            disabled={busy || draft.role === "SUPER_ADMIN"}
            onChange={(e) => updateField("bossId", e.target.value)}
            className={`${selectClass} disabled:text-slate-400`}
          >
            <option value="">None (Top Level)</option>
            {rowSupervisors.map((b) => (
              <option key={b.id} value={b.id}>{b.fullName}</option>
            ))}
          </select>
        ) : (
          <div className="truncate">{member.bossName || "None"}</div>
        )}
      </td>

      <td className="px-3 py-2.5 text-center align-middle">
        <div className="flex flex-col items-center justify-center gap-0.5">
          <span
            title={auditTooltip}
            className={`inline-flex cursor-default rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[member.accountStatus] || "bg-slate-100 text-slate-700"}`}
          >
            {member.accountStatus}
          </span>
          {member.updatedByName && (
            <div className="max-w-full truncate text-[10px] text-slate-400" title={auditTooltip}>
              {member.updatedByName}
            </div>
          )}
        </div>
      </td>

      <td className="px-3 py-2.5 text-right align-middle whitespace-nowrap">
        <TeamRowActions
          member={member}
          canEdit={canEdit}
          canSuspendOrRestore={canSuspendOrRestore}
          canDelete={canDelete}
          isEditingText={isEditingText}
          isDirty={isDirty}
          busy={busy}
          onStartEdit={() => setIsEditingText(true)}
          onSave={handleSave}
          onCancel={handleCancel}
          onStatusChange={(action) => onStatusChange(member, action, action === "RESTORE" ? draft.role : null)}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}
