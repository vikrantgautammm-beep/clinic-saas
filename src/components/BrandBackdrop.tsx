import React from "react";

export function BrandBackdrop({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Base atmospheric violet & orange glows */}
      <div
        className={`absolute rounded-full blur-[130px] ${
          variant === "hero"
            ? "-right-24 -top-24 h-[520px] w-[640px] bg-[#7C3AED]/30"
            : "-right-16 -top-16 h-72 w-72 bg-[#7C3AED]/35"
        }`}
      />
      <div
        className={`absolute rounded-full blur-[120px] ${
          variant === "hero"
            ? "-bottom-28 right-0 h-[420px] w-[560px] bg-[#FF7A3D]/25"
            : "-bottom-20 left-8 h-64 w-80 bg-[#FF7A3D]/25"
        }`}
      />

      {/* Signature VIKRAFT flowing gradient ribbon waves */}
      <svg
        viewBox="0 0 1440 700"
        fill="none"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <linearGradient id="vikraft-wave-violet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.0" />
            <stop offset="45%" stopColor="#7C3AED" stopOpacity="0.45" />
            <stop offset="80%" stopColor="#9333EA" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF7A3D" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="vikraft-wave-orange" x1="15%" y1="100%" x2="100%" y2="10%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.0" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.22" />
            <stop offset="82%" stopColor="#FF7A3D" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFB067" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="vikraft-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
            <stop offset="50%" stopColor="#A78BFA" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FF7A3D" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Sweeping Violet-to-Orange filled ribbon */}
        <path
          d="M-80 620 C 260 540, 520 260, 860 220 C 1120 190, 1300 80, 1520 -20 L 1520 740 L -80 740 Z"
          fill="url(#vikraft-wave-violet)"
        />
        <path
          d="M120 720 C 440 620, 690 420, 1020 330 C 1220 275, 1360 175, 1520 90 L 1520 740 L 120 740 Z"
          fill="url(#vikraft-wave-orange)"
        />

        {/* Crisp hairline pattern curves */}
        <path
          d="M-60 560 C 280 480, 540 210, 900 170 C 1160 140, 1320 40, 1500 -40"
          stroke="url(#vikraft-stroke)"
          strokeWidth="1.5"
        />
        <path
          d="M80 690 C 420 590, 680 390, 1030 295 C 1240 240, 1380 140, 1520 55"
          stroke="url(#vikraft-stroke)"
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
}
