import React from "react";

export function BrandBackdrop({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  return (
    <div className="vikraft-backdrop pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Atmospheric Violet & Orange glows with smooth live drift */}
      <div
        className={`vikraft-float-slow absolute rounded-full blur-[110px] ${
          variant === "hero"
            ? "-right-24 -top-24 h-[480px] w-[600px] bg-[#7C3AED]/30"
            : "-right-16 -top-16 h-72 w-80 bg-[#7C3AED]/35"
        }`}
      />
      <div
        className={`vikraft-float-reverse absolute rounded-full blur-[110px] ${
          variant === "hero"
            ? "-bottom-28 right-6 h-[380px] w-[500px] bg-[#FF7A3D]/25"
            : "-bottom-20 left-8 h-64 w-72 bg-[#FF7A3D]/25"
        }`}
      />

      {/* Blurred flowing Violet-to-Orange gradient waves */}
      <svg
        viewBox="0 0 1440 700"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-85 blur-3xl"
      >
        <defs>
          <linearGradient id="vikraft-wave-violet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="45%" stopColor="#7C3AED" stopOpacity="0.65" />
            <stop offset="80%" stopColor="#9333EA" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FF7A3D" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="vikraft-wave-orange" x1="15%" y1="100%" x2="100%" y2="10%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.35" />
            <stop offset="82%" stopColor="#FF7A3D" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFB067" stopOpacity="0.5" />
          </linearGradient>
        </defs>

        <path
          d="M-80 620 C 260 540, 520 260, 860 220 C 1120 190, 1300 80, 1520 -20 L 1520 740 L -80 740 Z"
          fill="url(#vikraft-wave-violet)"
        />
        <path
          d="M120 720 C 440 620, 690 420, 1020 330 C 1220 275, 1360 175, 1520 90 L 1520 740 L 120 740 Z"
          fill="url(#vikraft-wave-orange)"
        />
      </svg>
    </div>
  );
}
