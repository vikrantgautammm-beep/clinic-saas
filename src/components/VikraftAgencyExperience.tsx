"use client";

import React, { useState } from "react";

const TABS = [
  {
    id: "dashboard",
    label: "Clinic Dashboard",
    image: "/screenshots/overview.png",
    url: "vikraft.in/clinic",
  },
  {
    id: "whatsapp",
    label: "WhatsApp AI Studio",
    image: "/screenshots/whatsapp-ai.png",
    url: "vikraft.in/whatsapp-ai",
  },
  {
    id: "billing",
    label: "Billing & A4 Print",
    image: "/screenshots/billing.png",
    url: "vikraft.in/billing",
  },
  {
    id: "appointments",
    label: "OPD & Walk-In Queue",
    image: "/screenshots/appointments.png",
    url: "vikraft.in/appointments",
  },
];

export function AgencyShowcaseFrame() {
  const [active, setActive] = useState("dashboard");
  const current = TABS.find((t) => t.id === active) || TABS[0];

  return (
    <div className="mx-auto mt-14 max-w-5xl">
      {/* Minimal Pill Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
              active === t.id
                ? "bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25"
                : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sleek Browser Frame */}
      <div className="overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between border-b border-[#2A2D3A] bg-[#0B0C12] px-5 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
          </div>
          <span className="font-mono text-xs font-medium text-[#9CA3AF]">{current.url}</span>
          <span className="text-[11px] font-bold text-[#FF7A3D]">Live Product</span>
        </div>
        <img
          src={current.image}
          alt={current.label}
          className="h-auto w-full object-cover object-top"
        />
      </div>
    </div>
  );
}
