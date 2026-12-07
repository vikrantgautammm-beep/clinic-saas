"use client";

import React, { useEffect, useState } from "react";

export function VikraftIntroSplash() {
  const [phase, setPhase] = useState<"hold" | "zoom" | "gone">("hold");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("vikraft_intro_seen") === "1") {
        setPhase("gone");
        return;
      }
      sessionStorage.setItem("vikraft_intro_seen", "1");
    } catch {}

    const tZoom = setTimeout(() => setPhase("zoom"), 1250);
    const tGone = setTimeout(() => {
      try {
        document.documentElement.dataset.vikraftIntroSeen = "1";
      } catch {}
      setPhase("gone");
    }, 2050);

    return () => {
      clearTimeout(tZoom);
      clearTimeout(tGone);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className={`vikraft-intro-splash fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0B0C12] transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        phase === "zoom" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle Violet & Orange Ambient Aura */}
      <div
        className={`pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[#7C3AED]/15 blur-[130px] transition-transform duration-700 ease-out ${
          phase === "zoom" ? "scale-150" : "scale-100"
        }`}
      />
      <div
        className={`pointer-events-none absolute translate-x-20 translate-y-16 h-72 w-72 rounded-full bg-[#FF7A3D]/12 blur-[110px] transition-transform duration-700 ease-out ${
          phase === "zoom" ? "scale-150" : "scale-100"
        }`}
      />

      {/* Center Logo — Instant on open, then smooth Zoom-Through into the Hero */}
      <div
        className={`relative z-10 flex flex-col items-center px-6 text-center transition-all duration-700 ease-[cubic-bezier(0.7,0,0.3,1)] will-change-transform ${
          phase === "zoom"
            ? "scale-[3.1] opacity-0 blur-[4px]"
            : "scale-100 opacity-100 blur-0"
        }`}
      >
        <img
          src="/vikraft-logo.png"
          alt="VIKRAFT"
          className="vikraft-logo-img h-10 w-auto sm:h-16"
          style={{
            animation: "vikraftLogoReveal 0.75s cubic-bezier(0.22,1,0.36,1) both",
          }}
        />

        <div
          className={`mt-5 flex flex-col items-center transition-opacity duration-300 ${
            phase === "zoom" ? "opacity-0" : "opacity-100"
          }`}
        >
          <div
            className="h-[1px] w-44 origin-center bg-gradient-to-r from-transparent via-[#7C3AED] to-transparent sm:w-56"
            style={{
              animation: "vikraftProgressFill 0.9s cubic-bezier(0.22,1,0.36,1) 0.1s both",
            }}
          />
          <p
            className="vikraft-intro-tagline mt-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.34em] text-[#9CA3AF] sm:text-[11px]"
            style={{
              animation: "vikraftLogoReveal 0.7s cubic-bezier(0.22,1,0.36,1) 0.2s both",
            }}
          >
            Software Studio · AI · Clinic OS
          </p>
        </div>
      </div>

      {/* Skip Button */}
      <button
        type="button"
        onClick={() => setPhase("zoom")}
        className={`vikraft-intro-skip absolute bottom-7 right-7 z-20 font-mono text-[11px] font-medium text-[#9CA3AF] transition hover:text-white ${
          phase === "zoom" ? "opacity-0" : "opacity-100"
        }`}
      >
        Skip →
      </button>
    </div>
  );
}
