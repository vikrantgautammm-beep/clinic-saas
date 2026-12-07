"use client";

import React, { useEffect, useState } from "react";

export function VikraftIntroSplash() {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("vikraft_intro_seen") === "1") {
        setPhase("gone");
        return;
      }
      sessionStorage.setItem("vikraft_intro_seen", "1");
    } catch {}

    const t1 = setTimeout(() => setPhase("fading"), 950);
    const t2 = setTimeout(() => setPhase("gone"), 1450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0C12] transition-all duration-500 ease-out ${
        phase === "fading" ? "pointer-events-none opacity-0 scale-105" : "opacity-100 scale-100"
      }`}
    >
      {/* Soft Violet & Orange Ambient Glow */}
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#7C3AED]/30 blur-[110px]" />
      <div className="pointer-events-none absolute translate-x-20 translate-y-16 h-64 w-64 rounded-full bg-[#FF7A3D]/25 blur-[100px]" />

      <div className="relative flex flex-col items-center gap-3 px-6 text-center animate-[fadeIn_0.5s_ease-out]">
        <img
          src="/vikraft-logo.png"
          alt="VIKRAFT"
          className="h-11 w-auto sm:h-14 drop-shadow-[0_0_24px_rgba(124,58,237,0.45)]"
        />
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-[#FF7A3D]">
          Software Studio · Clinic OS · AI
        </span>
      </div>
    </div>
  );
}
