/* Audit & Revert Service
 */

export const councilStaffOptions = [
  { id: "ALL", initials: "ALL", label: "ALL — All Council Staff" },
  { id: "staff-ev", initials: "EV", label: "EV — Elena Vella" },
  { id: "staff-mb", initials: "MB", label: "MB — Mark Borg" },
  { id: "staff-sc", initials: "SC", label: "SC — Sarah Camilleri" },
];

export const recordLimitOptions = [5, 10, 20];

const dummyTransactions = [
  {
    txId: "TX-901",
    ticketId: "SLU-WB-2612200810-01A",
    staffId: "staff-ev",
    staffInitials: "EV",
    staffName: "Elena Vella",
    fromStatus: "IN_PROGRESS",
    toStatus: "RESOLVED",
    priority: "LOW",
    department: "Waste Management",
    timestamp: "2026-12-20 11:25",
    summary: "Marked bin replacement resolved before depot confirmation.",
    citizenMessage: "Organic waste bin cracked after collection on Triq il-Knisja #8.",
    aiReply: "Replacement bins are issued by the Local Council office upon photo verification.",
    staffReply: "Replacement bin delivered today.",
    reverted: false,
    history: [
      { status: "NEW", at: "2026-12-20 08:10", note: "Submitted via Web Form." },
      { status: "AI_SOLUTION", at: "2026-12-20 08:11", note: "AI generated waste bin policy answer." },
      { status: "IN_PROGRESS", at: "2026-12-20 10:40", note: "Claimed by Elena Vella." },
      { status: "RESOLVED", at: "2026-12-20 11:25", note: "Elena Vella wrote: Replacement bin delivered today." },
    ],
  },
  {
    txId: "TX-902",
    ticketId: "SLU-WK-2612191645-04M",
    staffId: "staff-ev",
    staffInitials: "EV",
    staffName: "Elena Vella",
    fromStatus: "RESOLVED",
    toStatus: "CLOSED",
    priority: "HIGH",
    department: "Street Lighting",
    timestamp: "2026-12-19 16:50",
    summary: "Closed lighting ticket without attaching Enemalta reference number.",
    citizenMessage: "Lamp outside primary school gate completely dark.",
    aiReply: "Enemalta handles street lighting faults on 8007 2224.",
    staffReply: "Called Enemalta, closing case.",
    reverted: false,
    history: [
      { status: "NEW", at: "2026-12-19 14:00", note: "Logged at Walk-in Counter." },
      { status: "IN_PROGRESS", at: "2026-12-19 15:10", note: "Claimed by Elena Vella." },
      { status: "CLOSED", at: "2026-12-19 16:50", note: "Marked closed by Elena Vella." },
    ],
  },
  {
    txId: "TX-903",
    ticketId: "SLU-PH-2612191210-08B",
    staffId: "staff-mb",
    staffInitials: "MB",
    staffName: "Mark Borg",
    fromStatus: "IN_PROGRESS",
    toStatus: "RESOLVED",
    priority: "URGENT",
    department: "Enemalta Liaison",
    timestamp: "2026-12-19 12:30",
    summary: "Marked feeder pillar fault resolved prematurely.",
    citizenMessage: "Feeder pillar door hanging open near Triq il-Gardan.",
    aiReply: "Electrical enclosure faults are escalated to Enemalta emergency unit.",
    staffReply: "Contractor confirmed pillar closed.",
    reverted: false,
    history: [
      { status: "NEW", at: "2026-12-19 09:05", note: "Reported via Phone Call." },
      { status: "IN_PROGRESS", at: "2026-12-19 10:15", note: "Claimed by Mark Borg." },
      { status: "RESOLVED", at: "2026-12-19 12:30", note: "Resolved by Mark Borg." },
    ],
  },
  {
    txId: "TX-904",
    ticketId: "SLU-WB-2612181515-03K",
    staffId: "staff-sc",
    staffInitials: "SC",
    staffName: "Sarah Camilleri",
    fromStatus: "IN_PROGRESS",
    toStatus: "ESCALATE",
    priority: "MEDIUM",
    department: "Roads & Infrastructure",
    timestamp: "2026-12-18 15:45",
    summary: "Escalated council side-street pothole instead of assigning local contractor.",
    citizenMessage: "Cracked pavement slab outside clinic entrance.",
    aiReply: "Side-street pavement maintenance falls under Santa Lucija Local Council.",
    staffReply: "Escalated to Infrastructure Malta.",
    reverted: false,
    history: [
      { status: "NEW", at: "2026-12-18 13:20", note: "Submitted via Web Form." },
      { status: "ESCALATE", at: "2026-12-18 15:45", note: "Escalated by Sarah Camilleri." },
    ],
  },
  {
    txId: "TX-905",
    ticketId: "SLU-WK-2612181005-09C",
    staffId: "staff-ev",
    staffInitials: "EV",
    staffName: "Elena Vella",
    fromStatus: "IN_PROGRESS",
    toStatus: "RESOLVED",
    priority: "LOW",
    department: "General Council",
    timestamp: "2026-12-18 10:45",
    summary: "Sent wrong bulky refuse date to resident.",
    citizenMessage: "Requesting bulky refuse pickup for sofa.",
    aiReply: "Bulky refuse slots are booked 48 hours ahead.",
    staffReply: "Booked for Tuesday 10:00.",
    reverted: false,
    history: [
      { status: "NEW", at: "2026-12-18 09:30", note: "Logged at Walk-in Counter." },
      { status: "RESOLVED", at: "2026-12-18 10:45", note: "Resolved by Elena Vella." },
    ],
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchStaffTransactions({ staffId, limit }) {
  /* === LIVE AUDIT TRANSACTIONS API ===
  const params = new URLSearchParams({ staffId, limit: String(limit) });
  const res = await fetch(`/api/v1/audit/transactions?${params.toString()}`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to load staff transactions");
  return res.json();
  ==================================== */

  await wait(400);
  const filtered =
    staffId === "ALL" ? dummyTransactions : dummyTransactions.filter((t) => t.staffId === staffId);
  return filtered.slice(0, limit);
}

export async function revertTransactionAsync({ ticketId, txId, adminReason }) {
  /* === LIVE REVERT API (clears assignee + staff replies, resets to fresh AI_SOLUTION ticket) ===
  const res = await fetch(`/api/v1/tickets/${encodeURIComponent(ticketId)}/revert`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ txId, adminReason }),
  });
  if (!res.ok) throw new Error("Failed to revert ticket");
  return res.json();
  ============================================================================================== */

  await wait(300);
  return { ticketId, txId, status: "AI_SOLUTION", assignedTo: null, staffRepliesCleared: true };
}
