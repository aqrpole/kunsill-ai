/* Reusable Attachment Row
 */

"use client";

import { useState } from "react";
import { Image, Mic, Video, MapPin, FileText, Paperclip } from "lucide-react";
import AttachmentPreviewModal from "./attachmentPreviewModal";

const MEDIA_META = {
  photo: { icon: Image, label: "Photo", style: "bg-blue-50 text-blue-800 border-blue-200" },
  voice: { icon: Mic, label: "Voice", style: "bg-purple-50 text-purple-800 border-purple-200" },
  video: { icon: Video, label: "Video", style: "bg-rose-50 text-rose-800 border-rose-200" },
  location: { icon: MapPin, label: "Location", style: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  document: { icon: FileText, label: "File", style: "bg-slate-100 text-slate-700 border-slate-200" },
};

export default function AttachmentRow({ attachments = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs">
      <span className="inline-flex items-center gap-1 font-semibold text-slate-500">
        <Paperclip className="h-3.5 w-3.5" />
        Attachments:
      </span>

      {attachments.length === 0 ? (
        <span className="text-slate-400 italic">No files attached</span>
      ) : (
        attachments.map((item, idx) => {
          const meta = MEDIA_META[item.type] || MEDIA_META.document;
          const Icon = meta.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold hover:opacity-85 transition ${meta.style}`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.shortLabel || meta.label}</span>
            </button>
          );
        })
      )}

      <AttachmentPreviewModal
        attachments={attachments}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </div>
  );
}
