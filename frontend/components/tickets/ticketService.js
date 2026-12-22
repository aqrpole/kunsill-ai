import { dummyTicketPool }  from "./dummyTickets";
import { preClaimStatuses } from "../common/appConfig";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function claimTicketsAsync(count, staffUser, existingIds = []) {
  /* === LIVE API CALL (uncomment when backend is ready) ===
  // Backend /claim should atomically move NEW / AI_PENDING / AI_SOLUTION -> IN_PROGRESS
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
    claimedFromStatus: ticket.status,
    status: preClaimStatuses.includes(ticket.status) ? "IN_PROGRESS" : ticket.status,
    originalDepartment: ticket.department,
    assignedTo: staffUser,
    staffNote: "",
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
      staffNote: ticket.staffNote,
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
    body: JSON.stringify({ status: "ESCALATE", feedback }),
  });
  ======================= */

  await wait(250);
  return { id: ticketId, status: "ESCALATE", feedback };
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
      handoffNote: ticket.staffNote,
    }),
  });
  ======================= */

  await wait(250);
  return { id: ticket.id, department: ticket.department, assignedTo: null };
}
