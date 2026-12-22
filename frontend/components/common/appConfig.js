// Central app defaults — replace with Redux state hydrated by admin/auth API later
// swap maxClaimLimit and currentStaffUser to Redux selectors once auth/admin settings are wired):

export const staffConfig = {
  maxClaimLimit: 5,
  currentStaffUser: "Elena Vella",
  currentCouncil: "Santa Lucija",
};

export const ticketDropdowns = {
  sentiments: ["POSITIVE", "NEUTRAL", "NEGATIVE"],
  priorities: ["LOW", "MEDIUM", "HIGH", "URGENT"],
  departments: [
    "Waste Management",
    "Street Lighting",
    "Roads & Infrastructure",
    "General Council",
    "Enemalta Liaison",
  ],
};

// System/AI states: NEW -> AI_PENDING -> AI_SOLUTION
// Claimed tickets enter IN_PROGRESS -> RESOLVED (or ESCALATE) -> CLOSED
export const caseStatuses = [
  "NEW",
  "AI_PENDING",
  "AI_SOLUTION",
  "IN_PROGRESS",
  "ESCALATE",
  "RESOLVED",
  "CLOSED",
];

// Normal Submit progression (ESCALATE is triggered by the Escalate button)
export const nextStatusMap = {
  NEW: "AI_PENDING",
  AI_PENDING: "AI_SOLUTION",
  AI_SOLUTION: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
  ESCALATE: "RESOLVED",
  RESOLVED: "CLOSED",
};

export const preClaimStatuses = ["NEW", "AI_PENDING", "AI_SOLUTION"];

export const statusBadgeStyles = {
  NEW: "bg-slate-100 text-slate-800",
  AI_PENDING: "bg-indigo-100 text-indigo-800",
  AI_SOLUTION: "bg-blue-100 text-blue-800",
  IN_PROGRESS: "bg-sky-100 text-sky-900",
  ESCALATE: "bg-rose-100 text-rose-900",
  RESOLVED: "bg-emerald-100 text-emerald-900",
  CLOSED: "bg-slate-200 text-slate-700",
};

export const priorityBadgeStyles = {
  LOW: "bg-emerald-100 text-emerald-800",
  MEDIUM: "bg-amber-100 text-amber-800",
  HIGH: "bg-orange-100 text-orange-900",
  URGENT: "bg-red-600 text-white",
};
