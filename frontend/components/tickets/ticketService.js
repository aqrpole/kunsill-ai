/* returns 5 distinct statuses when claiming 5: NEW, AI_TRIAGED, PENDING_REVIEW, IN_PROGRESS, REOPENED)
 */
const dummyTicketPool = [
  {
    id: "SLU-WB-2612200810-01A",
    council: "Santa Lucija",
    status: "NEW",
    sentiment: "NEUTRAL",
    priority: "LOW",
    department: "Waste Management",
    createdAt: "2026-12-20 08:10",
    summary: "Requesting replacement organic waste bin for Triq il-Knisja #8.",
  },
  {
    id: "SLU-WK-2612200845-02B",
    council: "Santa Lucija",
    status: "AI_TRIAGED",
    sentiment: "NEGATIVE",
    priority: "HIGH",
    department: "Street Lighting",
    createdAt: "2026-12-20 08:45",
    summary: "Two street lamps out outside playground; 3 duplicate reports linked.",
  },
  {
    id: "SLU-PH-2612191730-03C",
    council: "Santa Lucija",
    status: "PENDING_REVIEW",
    sentiment: "NEGATIVE",
    priority: "MEDIUM",
    department: "Roads & Infrastructure",
    createdAt: "2026-12-19 17:30",
    summary: "Deep pothole near bus stop causing water splash onto pavement.",
  },
  {
    id: "SLU-WB-2612191420-04D",
    council: "Santa Lucija",
    status: "IN_PROGRESS",
    sentiment: "POSITIVE",
    priority: "LOW",
    department: "General Council",
    createdAt: "2026-12-19 14:20",
    summary: "Elderly resident asking for confirmation on bulky refuse slot.",
  },
  {
    id: "SLU-WK-2612181105-05E",
    council: "Santa Lucija",
    status: "REOPENED",
    sentiment: "NEGATIVE",
    priority: "HIGH",
    department: "Enemalta Liaison",
    createdAt: "2026-12-18 11:05",
    summary: "Flickering feeder pillar cable reopened after last week's repair.",
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function claimTicketsAsync(count, staffUser, existingIds = []) {
  /* === LIVE API CALL (uncomment when backend is ready) ===
  const res = await fetch("/api/v1/tickets/claim", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ count }),
  });
  if (!res.ok) throw new Error("Could not claim tickets");
  return res.json();
  ======================================================== */

  await wait(450);
  const available = dummyTicketPool.filter((t) => !existingIds.includes(t.id));
  return available.slice(0, count).map((ticket) => ({
    ...ticket,
    originalDepartment: ticket.department,
    assignedTo: staffUser,
  }));
}

export async function submitTicketNextStatus(ticket, nextStatus) {
  /* === LIVE API CALL ===
  const res = await fetch(`/api/v1/tickets/${encodeURIComponent(ticket.id)}/advance`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      status: nextStatus,
      sentiment: ticket.sentiment,
      priority: ticket.priority,
      department: ticket.department,
    }),
  });
  if (!res.ok) throw new Error("Failed to submit ticket");
  return res.json();
  ======================= */

  await wait(250);
  return { ...ticket, status: nextStatus };
}

export async function escalateTicketAsync(ticketId, feedback) {
  /* === LIVE API CALL ===
  await fetch(`/api/v1/tickets/${encodeURIComponent(ticketId)}/escalate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ feedback }),
  });
  ======================= */

  await wait(250);
  return { id: ticketId, status: "ESCALATED", feedback };
}

export async function reassignTicketAsync(ticket) {
  /* === LIVE API CALL ===
  await fetch(`/api/v1/tickets/${encodeURIComponent(ticket.id)}/reassign`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      department: ticket.department,
      sentiment: ticket.sentiment,
      priority: ticket.priority,
    }),
  });
  ======================= */

  await wait(250);
  return { id: ticket.id, department: ticket.department, assignedTo: null };
}
