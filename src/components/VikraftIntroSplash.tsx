"use client";

import React, { useEffect, useState } from "react";

export function VikraftIntroSplash() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"active" | "split" | "gone">("active");

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 1750; // smooth 0 -> 100 counter

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);

    const tSplit = setTimeout(() => setPhase("split"), 1950);
    const tGone = setTimeout(() => setPhase("gone"), 2650);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(tSplit);
      clearTimeout(tGone);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-auto overflow-hidden"
      style={{ pointerEvents: phase === "split" ? "none" : "auto" }}
    >
      {/* Top & Bottom Split Shutters */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-[#0B0C12] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === "split" ? "-translate-y-full" : "translate-y-0"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-[#0B0C12] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
          phase === "split" ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Center Content (fades cleanly right as shutters part) */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-300 ${
          phase === "split" ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        {/* Subtle ambient glow (no harsh edges) */}
        <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-[#7C3AED]/15 blur-[130px]" />

        {/* Masked Logo Reveal (zero box/sticker) */}
        <div className="overflow-hidden py-1">
          <img
            src="/vikraft-logo.png"
            alt="VIKRAFT"
            className="h-10 w-auto sm:h-14"
            style={{
              animation: "vikraftLogoReveal 0.85s cubic-bezier(0.22,1,0.36,1) both",
            }}
          />
        </div>

        {/* Hairline Gradient Divider expanding from center */}
        <div
          className="mt-5 h-[1px] w-44 origin-center bg-gradient-to-r from-transparent via-[#7C3AED] to-transparent sm:w-56"
          style={{
            animation: "vikraftProgressFill 1.1s cubic-bezier(0.22,1,0.36,1) 0.2s both",
          }}
        />

        <p
          className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9CA3AF] sm:text-[11px]"
          style={{
            animation: "vikraftLogoReveal 0.8s cubic-bezier(0.22,1,0.36,1) 0.35s both",
          }}
        >
          Software Studio · AI · Clinic OS
        </p>

        {/* Bottom-Right Minimalist Studio Counter + Skip */}
        <div className="absolute bottom-7 right-7 flex items-center gap-4">
          <span className="font-mono text-xs font-bold tabular-nums text-[#FF7A3D]">
            {String(progress).padStart(2, "0")}%
          </span>
          <button
            type="button"
            onClick={() => setPhase("split")}
            className="font-mono text-[11px] font-medium text-[#9CA3AF] transition hover:text-white"
          >
            Skip →
          </button>
        </div>
      </div>
    </div>
  );
}
