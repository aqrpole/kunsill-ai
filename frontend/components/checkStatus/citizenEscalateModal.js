"use client";

import { useState } from "react";
import { AlertTriangle, X, Loader2 } from "lucide-react";
import { submitCitizenEscalation } from "./dummyCaseData";

export default function CitizenEscalateModal({ open, caseData, onClose, onSuccess }) {
  const [verificationInput, setVerificationInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await submitCitizenEscalation({
        ticketId: caseData.id,
        verificationInput,
        feedback: feedback.trim(),
        caseData,
      });
      setVerificationInput("");
      setFeedback("");
      onSuccess();
    } catch (err) {
      setError(err.message || "Could not verify your details.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-rose-700">
          <AlertTriangle className="h-5 w-5" />
          <h3 className="text-base font-bold">Escalate Resolved Ticket</h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Verify the phone number or email used when submitting <strong className="font-mono">{caseData.id}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Phone Number or Email</span>
            <input
              type="text"
              required
              value={verificationInput}
              onChange={(e) => setVerificationInput(e.target.value)}
              placeholder="e.g. +356 7922 4434 or name@email.mt"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-semibold text-slate-700 mb-1">Why are you not satisfied?</span>
            <textarea
              rows={3}
              required
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Describe what is still unresolved..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:bg-slate-400"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Verify &amp; Escalate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
