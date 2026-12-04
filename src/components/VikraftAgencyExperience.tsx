"use client";

import React, { useEffect, useState } from "react";
import { Bot, Code2, Globe } from "lucide-react";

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

export function AgencyHeroSpotlight({ children }: { children: React.ReactNode }) {
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 30,
    active: false,
  });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          active: true,
        });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className="relative"
    >
      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(650px circle at ${pos.x}% ${pos.y}%, rgba(124, 58, 237, 0.16), rgba(255, 122, 61, 0.06) 40%, transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function AgencyShowcaseFrame() {
  const [active, setActive] = useState("dashboard");
  const [paused, setPaused] = useState(false);

  // Subtle live auto-cycle through product screens until user interacts
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => {
        const idx = TABS.findIndex((t) => t.id === prev);
        return TABS[(idx + 1) % TABS.length].id;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const current = TABS.find((t) => t.id === active) || TABS[0];

  return (
    <div
      className="mx-auto mt-14 max-w-5xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Minimal Pill Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setPaused(true);
              setActive(t.id);
            }}
            className={`rounded-full px-4 py-2 text-xs font-bold transition duration-200 sm:text-sm ${
              active === t.id
                ? "scale-[1.03] bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:border-[#7C3AED]/40 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sleek Browser Frame with Ambient Hover Glow */}
      <div className="group relative rounded-3xl p-[1px] bg-gradient-to-b from-[#7C3AED]/40 via-[#2A2D3A] to-[#FF7A3D]/30 shadow-2xl shadow-black/60 transition duration-300 hover:shadow-[#7C3AED]/20">
        <div className="overflow-hidden rounded-[23px] bg-[#171821]">
          <div className="flex items-center justify-between border-b border-[#2A2D3A] bg-[#0B0C12] px-5 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <span className="font-mono text-xs font-medium text-[#9CA3AF]">{current.url}</span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FF7A3D]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Live Product
            </span>
          </div>
          <div className="overflow-hidden bg-[#0B0C12]">
            <img
              key={current.id}
              src={current.image}
              alt={current.label}
              className="h-auto w-full object-cover object-top transition duration-500 group-hover:scale-[1.01]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AgencyMarqueeStrip() {
  const items = [
    "Custom SaaS Portals",
    "24/7 Hinglish WhatsApp AI",
    "Windows Desktop (.exe)",
    "Branded Business Websites",
    "1-Page A4 Print Engine",
    "Role-Based Access Control",
    "VIKRAFT Clinic Suite",
  ];
  const repeated = [...items, ...items];

  return (
    <div className="overflow-hidden border-b border-[#2A2D3A] bg-[#0B0C12] py-4">
      <div className="vikraft-marquee-track items-center gap-8">
        {repeated.map((label, i) => (
          <div key={`${label}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="text-sm font-semibold tracking-wide text-[#9CA3AF] transition hover:text-white">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AgencySpotlightServices() {
  const services = [
    {
      num: "01",
      icon: Code2,
      title: "Custom Software & SaaS",
      desc: "End-to-end cloud portals, role-based dashboards, automated billing, and Windows desktop apps (.exe) tailored to your business.",
    },
    {
      num: "02",
      icon: Globe,
      title: "Websites & Brand Systems",
      desc: "High-converting, mobile-first websites with cohesive brand identity, Dark & Light themes, and instant WhatsApp lead capture.",
    },
    {
      num: "03",
      icon: Bot,
      title: "WhatsApp AI & Automation",
      desc: "24/7 Hinglish & English AI agents that answer customer questions, book appointments, and send automated reminders.",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {services.map((item) => {
        const Icon = item.icon;
        return <SpotlightServiceCard key={item.num} item={item} Icon={Icon} />;
      })}
    </div>
  );
}

function SpotlightServiceCard({
  item,
  Icon,
}: {
  item: { num: string; title: string; desc: string };
  Icon: React.ComponentType<{ className?: string }>;
}) {
  const [coords, setCoords] = useState({ x: 50, y: 50, hovered: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCoords({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          hovered: true,
        });
      }}
      onMouseLeave={() => setCoords((c) => ({ ...c, hovered: false }))}
      className="group relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 transition duration-300 hover:-translate-y-1.5 hover:border-[#7C3AED]/70 hover:shadow-2xl hover:shadow-[#7C3AED]/10"
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.hovered ? 1 : 0,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, rgba(124, 58, 237, 0.16), transparent 70%)`,
        }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300 transition duration-300 group-hover:scale-110 group-hover:bg-[#7C3AED] group-hover:text-white">
            <Icon className="h-5 w-5" />
          </div>
          <span className="font-mono text-xs font-bold text-[#9CA3AF] group-hover:text-[#FF7A3D]">
            {item.num}
          </span>
        </div>
        <h3 className="font-display mt-6 text-2xl font-semibold text-white">{item.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">{item.desc}</p>
      </div>
    </div>
  );
}
