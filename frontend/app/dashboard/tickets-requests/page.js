"use client";

import { useState } from "react";
import { toast } from "sonner";
import { staffConfig, nextStatusMap } from "@/components/common/appConfig";
import {
  claimTicketsAsync,
  submitTicketNextStatus,
  escalateTicketAsync,
  reassignTicketAsync,
} from "@/components/tickets/ticketService";
import TicketsHeaderBar from "@/components/tickets/ticketsHeaderBar";
import TicketRowCard from "@/components/tickets/ticketRowCard";
import TicketsSkeleton from "@/components/tickets/ticketsSkeleton";
import EscalateModal from "@/components/tickets/escalateModal";

export default function TicketsRequestsPage() {
  const [claimedTickets, setClaimedTickets] = useState([]);
  const [claiming, setClaiming] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [escalateTarget, setEscalateTarget] = useState(null);

  async function handleClaim(requestedCount) {
    const remaining = staffConfig.maxClaimLimit - claimedTickets.length;
    const countToClaim = Math.min(requestedCount, remaining);
    if (countToClaim <= 0) return;

    setClaiming(true);
    try {
      const existingIds = claimedTickets.map((t) => t.id);
      const newlyClaimed = await claimTicketsAsync(
        countToClaim,
        staffConfig.currentStaffUser,
        existingIds
      );
      setClaimedTickets((prev) => [...prev, ...newlyClaimed]);
      toast.success(`Claimed ${newlyClaimed.length} ticket(s) to your queue.`);
    } catch (err) {
      toast.error(err.message || "Could not claim tickets.");
    } finally {
      setClaiming(false);
    }
  }

  function handleFieldChange(ticketId, field, value) {
    setClaimedTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const updated = { ...ticket, [field]: value };
        if (field === "department") {
          updated.assignedTo =
            value !== ticket.originalDepartment ? null : staffConfig.currentStaffUser;
        }
        return updated;
      })
    );
  }

  async function handleSubmitTicket(ticket) {
    const nextStatus = nextStatusMap[ticket.status] || "RESOLVED";
    setBusyId(ticket.id);
    try {
      await submitTicketNextStatus(ticket, nextStatus);
      if (nextStatus === "RESOLVED") {
        setClaimedTickets((prev) => prev.filter((t) => t.id !== ticket.id));
        toast.success(`${ticket.id} marked RESOLVED and closed.`);
      } else {
        setClaimedTickets((prev) =>
          prev.map((t) => (t.id === ticket.id ? { ...t, status: nextStatus } : t))
        );
        toast.success(`${ticket.id} moved to ${nextStatus}.`);
      }
    } finally {
      setBusyId("");
    }
  }

  async function handleConfirmEscalate(ticketId, feedback) {
    setEscalateTarget(null);
    setBusyId(ticketId);
    try {
      await escalateTicketAsync(ticketId, feedback);
      setClaimedTickets((prev) => prev.filter((t) => t.id !== ticketId));
      toast.warning(`${ticketId} escalated with feedback.`);
    } finally {
      setBusyId("");
    }
  }

  async function handleReassign(ticket) {
    setBusyId(ticket.id);
    try {
      await reassignTicketAsync(ticket);
      setClaimedTickets((prev) => prev.filter((t) => t.id !== ticket.id));
      toast.info(`${ticket.id} returned for ${ticket.department} reassignment.`);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-5">
      <TicketsHeaderBar
        claimedCount={claimedTickets.length}
        claiming={claiming}
        onClaim={handleClaim}
      />

      {claiming && claimedTickets.length === 0 && <TicketsSkeleton rows={3} />}

      {!claiming && claimedTickets.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No tickets currently claimed</p>
          <p className="mt-1 text-xs text-slate-500">
            Click <strong>Claim 5</strong> or <strong>Claim 2</strong> above to pull open requests into your workspace.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {claimedTickets.map((ticket) => (
          <TicketRowCard
            key={ticket.id}
            ticket={ticket}
            busy={busyId === ticket.id}
            onFieldChange={handleFieldChange}
            onSubmit={handleSubmitTicket}
            onEscalateClick={setEscalateTarget}
            onReassign={handleReassign}
          />
        ))}
      </div>

      <EscalateModal
        ticket={escalateTarget}
        onClose={() => setEscalateTarget(null)}
        onConfirm={handleConfirmEscalate}
      />
    </div>
  );
}
