"use client";

import { Sparkles, ShieldCheck, X } from "lucide-react";
import { commonStyles } from "./commonStyles";

export default function AboutErutaliaDialog({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close About Erutalia"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          <Sparkles className="h-3.5 w-3.5" />
          Powered by Erutalia
        </div>

        <h2 className="mt-3 text-2xl font-bold text-slate-900">
          Built by Friends. Engineered for Sovereign AI.
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          <strong>Erutalia</strong> started when a small circle of restless AI
          engineers and lifelong friends decided that world-class artificial
          intelligence should not require surrendering sensitive data to distant
          cloud black boxes.
        </p>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          From bespoke <strong>Private RAG engines</strong> that read thousands
          of institutional documents in milliseconds to autonomous multi-channel
          civic resolvers like <strong>Kunsill AI</strong>, Erutalia crafts
          blazing-fast, privacy-first AI systems that turn bureaucratic
          bottlenecks into instant human-grade answers.
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
          <ShieldCheck className="h-4 w-4 shrink-0 text-blue-800" />
          <span>100% Private RAG • Local-First Inference • Zero Data Leakage</span>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className={commonStyles.primaryBtn}>
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
