import React from "react";

export function BrandBackdrop({ variant = "hero" }: { variant?: "hero" | "cta" }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      {/* Soft blurred Violet & Orange atmospheric gradient waves */}
      <div
        className={`absolute rounded-full blur-[130px] ${
          variant === "hero"
            ? "-right-24 -top-24 h-[500px] w-[620px] bg-[#7C3AED]/28"
            : "-right-16 -top-16 h-72 w-80 bg-[#7C3AED]/30"
        }`}
      />
      <div
        className={`absolute rounded-full blur-[120px] ${
          variant === "hero"
            ? "-bottom-28 right-6 h-[400px] w-[520px] bg-[#FF7A3D]/22"
            : "-bottom-20 left-8 h-64 w-72 bg-[#FF7A3D]/22"
        }`}
      />
      {variant === "hero" && (
        <div className="absolute -left-24 top-1/3 h-[320px] w-[320px] rounded-full bg-[#7C3AED]/12 blur-[120px]" />
      )}
    </div>
  );
}
