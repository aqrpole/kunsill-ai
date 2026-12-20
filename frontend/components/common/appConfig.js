// Central app defaults — replace with Redux state hydrated by admin/auth API later
// swap maxClaimLimit and currentStaffUser to Redux selectors once auth/admin settings are wired):

export const staffConfig = {
  maxClaimLimit: 5,
  currentStaffUser: "Elena Vella",
  currentCouncil: "Santa Lucija",
};

export const ticketDropdowns = {
  sentiments: ["POSITIVE", "NEUTRAL", "NEGATIVE"],
  priorities: ["LOW", "MEDIUM", "HIGH"],
  departments: [
    "Waste Management",
    "Street Lighting",
    "Roads & Infrastructure",
    "General Council",
    "Enemalta Liaison",
  ],
};

export const nextStatusMap = {
  NEW: "PENDING_REVIEW",
  AI_TRIAGED: "PENDING_REVIEW",
  PENDING_REVIEW: "IN_PROGRESS",
  REOPENED: "IN_PROGRESS",
  IN_PROGRESS: "RESOLVED",
};

export const statusBadgeStyles = {
  NEW: "bg-slate-100 text-slate-800",
  AI_TRIAGED: "bg-blue-100 text-blue-800",
  PENDING_REVIEW: "bg-amber-100 text-amber-900",
  REOPENED: "bg-purple-100 text-purple-900",
  IN_PROGRESS: "bg-sky-100 text-sky-900",
  RESOLVED: "bg-emerald-100 text-emerald-900",
  ESCALATED: "bg-rose-100 text-rose-900",
};
