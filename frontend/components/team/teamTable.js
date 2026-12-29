"use client";

import TeamAddRow         from "./teamAddRow";
import TeamTableRow       from "./teamTableRow";
import { canCreateUsers } from "./teamPermissions";

const TABLE_HEADERS = [
	{ label: "Name Surname",    width: "w-[180px]" },
	{ label: "Email ID",        width: "w-[195px]" },
	{ label: "Council / Scope", width: "w-[140px]" },
	{ label: "Department",      width: "w-[165px]" },
	{ label: "Role",            width: "w-[135px]" },
	{ label: "Supervisor",      width: "w-[145px]" },
	{ label: "Status / Audit",  width: "w-[125px] text-center" },
	{ label: "Actions",         width: "w-[235px] text-right" },
];

export default function TeamTable({
  members,
  loading,
  busyId,
  hasActiveFilters,
  activeSearch,
  currentUser,
  councils,
  departments,
  supervisors,
  onAddUser,
  onUpdateUser,
  onStatusChange,
  onDeleteUser,
}) {
  const showAddRow = canCreateUsers(currentUser);
  const emptyText = hasActiveFilters
    ? `No users found matching${activeSearch ? ` "${activeSearch}"` : " the selected filters"} within your scope.`
    : "No pending users waiting for approval. Use the Search bar above to find an existing team member.";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto max-h-[calc(100vh-17rem)]">
        <table className="w-full min-w-[1320px] table-fixed text-left text-xs border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-600">
            <tr>
              {TABLE_HEADERS.map((col) => (
                <th key={col.label} className={`px-3 py-3 ${col.width}`}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {showAddRow && (
              <TeamAddRow
                currentUser={currentUser}
                councils={councils}
                departments={departments}
                supervisors={supervisors}
                busy={busyId === "NEW"}
                onAddUser={onAddUser}
              />
            )}

            {loading ? (
              <tr>
                <td colSpan={TABLE_HEADERS.length} className="px-4 py-10 text-center text-slate-500">
                  Loading records...
                </td>
              </tr>
            ) : !members.length ? (
              <tr>
                <td colSpan={TABLE_HEADERS.length} className="px-4 py-10 text-center text-slate-500">
                  {emptyText}
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <TeamTableRow
                  key={member.id}
                  member={member}
                  currentUser={currentUser}
                  councils={councils}
                  departments={departments}
                  supervisors={supervisors}
                  busy={busyId === member.id}
                  onUpdate={onUpdateUser}
                  onStatusChange={onStatusChange}
                  onDelete={onDeleteUser}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
