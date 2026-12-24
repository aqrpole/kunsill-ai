"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { fetchStaffTransactions, revertTransactionAsync } from "@/components/auditRevert/auditRevertService";
import AuditFilterBar from "@/components/auditRevert/auditFilterBar";
import AuditSkeleton from "@/components/auditRevert/auditSkeleton";
import AuditTransactionRow from "@/components/auditRevert/auditTransactionRow";
import RevertConfirmModal from "@/components/auditRevert/revertConfirmModal";

export default function AuditRevertPage() {
  const [staffId, setStaffId] = useState("ALL");
  const [limit, setLimit] = useState(5);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState("");
  const [revertTarget, setRevertTarget] = useState(null);
  const [reverting, setReverting] = useState(false);

  async function loadTransactions(selectedStaff = staffId, selectedLimit = limit) {
    setLoading(true);
    setExpandedId("");
    try {
      const rows = await fetchStaffTransactions({ staffId: selectedStaff, limit: selectedLimit });
      setTransactions(rows);
    } catch (err) {
      toast.error(err.message || "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions("ALL", 5);
  }, []);

  async function handleConfirmRevert(tx, adminReason) {
    setReverting(true);
    try {
      await revertTransactionAsync({ ticketId: tx.ticketId, txId: tx.txId, adminReason });
      setTransactions((prev) =>
        prev.map((item) => (item.txId === tx.txId ? { ...item, reverted: true } : item))
      );
      setRevertTarget(null);
      toast.success(`${tx.ticketId} reverted: assignee & replies cleared, ready to claim fresh.`);
    } catch (err) {
      toast.error(err.message || "Failed to revert ticket.");
    } finally {
      setReverting(false);
    }
  }

  return (
    <div className="space-y-5">
      <AuditFilterBar
        staffId={staffId}
        limit={limit}
        loading={loading}
        onStaffChange={setStaffId}
        onLimitChange={setLimit}
        onSearch={() => loadTransactions(staffId, limit)}
      />

      {loading ? (
        <AuditSkeleton rows={Math.min(limit, 5)} />
      ) : transactions.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No recent transactions found for this selection.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <AuditTransactionRow
              key={tx.txId}
              tx={tx}
              expanded={expandedId === tx.txId}
              onToggle={() => setExpandedId((prev) => (prev === tx.txId ? "" : tx.txId))}
              onRevertClick={setRevertTarget}
            />
          ))}
        </div>
      )}

      <RevertConfirmModal
        tx={revertTarget}
        busy={reverting}
        onClose={() => setRevertTarget(null)}
        onConfirm={handleConfirmRevert}
      />
    </div>
  );
}
