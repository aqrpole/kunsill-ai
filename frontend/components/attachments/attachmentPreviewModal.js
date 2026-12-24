"use client";

import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, MapPin, FileText, Loader2, ExternalLink } from "lucide-react";
import { fetchAttachmentPreviewUrl } from "./attachmentService";

export default function AttachmentPreviewModal({ attachments = [], activeIndex, onChangeIndex, onClose }) {
  const [previewState, setPreviewState] = useState({ itemKey: null, url: null });

  const isOpen = activeIndex !== null && activeIndex >= 0 && attachments[activeIndex];
  const item = isOpen ? attachments[activeIndex] : null;
  const itemKey = item ? item.id || item.blobName || String(activeIndex) : null;
  const isLoading = Boolean(itemKey) && previewState.itemKey !== itemKey;
  const resolvedUrl = isLoading ? null : previewState.url;

  useEffect(() => {
    if (!item || !itemKey) return;
    let active = true;
    fetchAttachmentPreviewUrl(item)
      .then((url) => active && setPreviewState({ itemKey, url: url || null }))
      .catch(() => active && setPreviewState({ itemKey, url: null }));
    return () => { active = false; };
  }, [item, itemKey]);

  if (!isOpen || !item) return null;

  const mapsLink = item.lat && item.lng ? `https://www.google.com/maps?q=${item.lat},${item.lng}` : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4" onClick={onClose}>
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-slate-900">{item.fileName || item.label}</h3>
            <p className="truncate text-[11px] font-mono text-slate-400">{item.blobName}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close preview" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 flex min-h-48 items-center justify-center rounded-xl bg-slate-50 p-4">
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-blue-700" />
          ) : item.type === "photo" ? (
            resolvedUrl ? (
              <img src={resolvedUrl} alt={item.fileName} className="max-h-72 rounded-lg object-contain" />
            ) : (
              <p className="text-xs text-slate-500">Photo preview unavailable.</p>
            )
          ) : item.type === "voice" ? (
            resolvedUrl ? (
              <audio controls src={resolvedUrl} className="w-full" />
            ) : (
              <p className="text-xs text-slate-500">Audio preview unavailable.</p>
            )
          ) : item.type === "video" ? (
            resolvedUrl ? (
              <video controls src={resolvedUrl} className="max-h-72 w-full rounded-lg" />
            ) : (
              <p className="text-xs text-slate-500">Video stream ready once Azurite / Azure Blob URL is connected.</p>
            )
          ) : item.type === "location" ? (
            <div className="text-center space-y-2">
              <MapPin className="mx-auto h-8 w-8 text-rose-600" />
              <p className="text-sm font-semibold text-slate-800">{item.label}</p>
              <p className="text-xs font-mono text-slate-500">{item.lat}, {item.lng}</p>
              {mapsLink && (
                <a href={mapsLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
                  Open in Maps <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <div className="text-center space-y-2">
              <FileText className="mx-auto h-8 w-8 text-slate-500" />
              <p className="text-xs font-medium text-slate-700">{item.fileName}</p>
            </div>
          )}
        </div>

        {attachments.length > 1 && (
          <div className="flex items-center justify-between text-xs text-slate-500">
            <button type="button" onClick={() => onChangeIndex((activeIndex - 1 + attachments.length) % attachments.length)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-100">
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span>{activeIndex + 1} / {attachments.length}</span>
            <button type="button" onClick={() => onChangeIndex((activeIndex + 1) % attachments.length)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-100">
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
