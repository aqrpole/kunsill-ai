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
  const [claimingState, setClaimingState] = useState({ target: null, count: 0 });
  const [busyId, setBusyId] = useState("");
  const [escalateTarget, setEscalateTarget] = useState(null);

  async function handleClaim(requestedCount, target) {
    const remaining = staffConfig.maxClaimLimit - claimedTickets.length;
    const countToClaim = Math.min(requestedCount, remaining);
    if (countToClaim <= 0) return;

    setClaimingState({ target, count: countToClaim });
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
      setClaimingState({ target: null, count: 0 });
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

  function handleCopyAiDraft(ticketId) {
    setClaimedTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId && t.aiSolution ? { ...t, staffNote: t.aiSolution } : t
      )
    );
    toast.info("AI draft copied into Staff Response.");
  }

  async function handleSubmitTicket(ticket) {
    if (!ticket.staffNote?.trim()) {
      toast.error("Please enter a staff response before submitting.");
      return;
    }
    const nextStatus = nextStatusMap[ticket.status] || "CLOSED";
    setBusyId(ticket.id);
    try {
      await submitTicketNextStatus(ticket, nextStatus);
      if (nextStatus === "CLOSED") {
        setClaimedTickets((prev) => prev.filter((t) => t.id !== ticket.id));
        toast.success(`${ticket.id} marked CLOSED and removed from active queue.`);
      } else {
        setClaimedTickets((prev) =>
          prev.map((t) =>
            t.id === ticket.id ? { ...t, status: nextStatus, staffNote: "" } : t
          )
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
      setClaimedTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: "ESCALATE" } : t))
      );
      toast.warning(`${ticketId} moved to ESCALATE with feedback.`);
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
        claimingTarget={claimingState.target}
        onClaim={handleClaim}
      />

      {claimingState.target && claimedTickets.length === 0 && (
        <TicketsSkeleton rows={claimingState.count || 2} />
      )}

      {!claimingState.target && claimedTickets.length === 0 && (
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
            onCopyAiDraft={handleCopyAiDraft}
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
