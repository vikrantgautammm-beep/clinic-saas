"use client";

import React, { useEffect, useState } from "react";

export function VikraftIntroSplash() {
  const [phase, setPhase] = useState<"enter" | "lift" | "gone">("enter");

  useEffect(() => {
    const tLift = setTimeout(() => setPhase("lift"), 2250);
    const tGone = setTimeout(() => setPhase("gone"), 2900);
    return () => {
      clearTimeout(tLift);
      clearTimeout(tGone);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0B0C12] transition-all duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
        phase === "lift"
          ? "pointer-events-none -translate-y-full rounded-b-[48px] opacity-95"
          : "translate-y-0 opacity-100"
      }`}
    >
      {/* Subtle Tech Grid Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, #2A2D3A 1px, transparent 1px), linear-gradient(to bottom, #2A2D3A 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(circle at center, black 35%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle at center, black 35%, transparent 78%)",
        }}
      />

      {/* Ambient Violet & Orange Aura */}
      <div className="vikraft-float-slow pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[#7C3AED]/30 blur-[120px]" />
      <div className="vikraft-float-reverse pointer-events-none absolute translate-x-24 translate-y-20 h-72 w-72 rounded-full bg-[#FF7A3D]/25 blur-[110px]" />

      {/* Expanding Energy Shockwave Rings */}
      <div
        className="pointer-events-none absolute h-64 w-64 rounded-full border border-[#7C3AED]/50"
        style={{ animation: "vikraftRingPulse 1.8s ease-out infinite" }}
      />
      <div
        className="pointer-events-none absolute h-64 w-64 rounded-full border border-[#FF7A3D]/40"
        style={{
          animation: "vikraftRingPulse 1.8s ease-out infinite",
          animationDelay: "0.7s",
        }}
      />

      {/* Center Stage Logo + Laser Sweep + Progress Bar */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div
          className="relative overflow-hidden px-4 py-2"
          style={{ animation: "vikraftLogoReveal 0.9s cubic-bezier(0.22,1,0.36,1) both" }}
        >
          <img
            src="/vikraft-logo.png"
            alt="VIKRAFT"
            className="h-12 w-auto sm:h-16 drop-shadow-[0_0_32px_rgba(124,58,237,0.55)]"
          />
          {/* Glossy Light Sweep Across Logo */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg]"
            style={{
              animation: "vikraftSweepLine 1.4s ease-in-out 0.45s both",
            }}
          />
        </div>

        <p
          className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-[#FF7A3D] sm:text-xs"
          style={{
            animation: "vikraftLogoReveal 0.8s cubic-bezier(0.22,1,0.36,1) 0.35s both",
          }}
        >
          Software Studio · Clinic OS · AI
        </p>

        {/* Sleek Gradient Progress Bar */}
        <div className="mt-7 h-[3px] w-52 overflow-hidden rounded-full bg-[#171821] sm:w-64">
          <div
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#FF7A3D]"
            style={{
              animation: "vikraftProgressFill 2.0s cubic-bezier(0.22,1,0.36,1) 0.15s both",
            }}
          />
        </div>
      </div>

      {/* Unobtrusive Skip Button */}
      <button
        type="button"
        onClick={() => setPhase("lift")}
        className="absolute bottom-7 right-7 z-20 rounded-full border border-[#2A2D3A] bg-[#171821]/80 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#9CA3AF] transition hover:border-[#7C3AED] hover:text-white"
      >
        Skip →
      </button>
    </div>
  );
}
