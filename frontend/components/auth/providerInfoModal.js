//SSO / MITA Entra ID Placeholder Popup

"use client";

import { X, ShieldCheck } from "lucide-react";
import { authMessages } from "../common/appConfig";

export default function ProviderInfoModal({ provider, onClose }) {
  if (!provider) return null;

  const isEntra = provider === "MITA_ENTRA";
  const title = isEntra
    ? authMessages.mitaEntraPlaceholderTitle
    : authMessages.ssoPlaceholderTitle;
  const body = isEntra
    ? authMessages.mitaEntraPlaceholderBody
    : authMessages.ssoPlaceholderBody;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-blue-800">
          <ShieldCheck className="h-5 w-5" />
          <h3 className="text-base font-bold">{title}</h3>
        </div>

        <p className="text-sm leading-relaxed text-slate-600">{body}</p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-800 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-900"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
