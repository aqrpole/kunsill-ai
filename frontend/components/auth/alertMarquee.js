"use client";

import { Megaphone } from "lucide-react";

export default function AlertMarquee({ message, loading }) {
  if (loading) {
    return (
      <div className="w-full border-b border-amber-300 bg-amber-100 px-4 py-2">
        <div className="h-4 w-64 rounded bg-amber-200 animate-pulse" />
      </div>
    );
  }

  if (!message) return null;

  return (
    <div className="w-full overflow-hidden border-b border-amber-300 bg-amber-100 text-amber-950">
      <div className="flex w-full items-center gap-3 px-4 py-2 text-xs sm:text-sm font-medium">
        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-amber-300/80 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-950">
          <Megaphone className="h-3.5 w-3.5" /> Alert
        </span>
        <div className="relative flex-1 min-w-0 overflow-hidden whitespace-nowrap">
          <div className="kunsill-marquee-track">
            <span>{message}</span>
          </div>
        </div>
      </div>

      <style>{`
        .kunsill-marquee-track {
          display: inline-block;
          padding-left: 100%;
          will-change: transform;
          animation: kunsillMarqueeRoll 88s linear infinite;
        }
        .kunsill-marquee-track:hover {
          animation-play-state: paused;
        }
        @keyframes kunsillMarqueeRoll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
