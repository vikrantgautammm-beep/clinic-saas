"use client";

import React, { useEffect, useState } from "react";
import { Bot, CheckCircle2, Code2, Cpu, Globe, MessageCircle } from "lucide-react";
import { ScrollPerspectiveFrame, ScrollReveal } from "@/components/VikraftScrollMotion";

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

export function AgencyMorphingWord() {
  const words = ["Your Business", "Your Clinic", "Your SaaS", "Your AI Agent"];
  const [wordIdx, setWordIdx] = useState(0);
  const [charCount, setCharCount] = useState(words[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIdx];

    if (!deleting && charCount === currentWord.length) {
      const pause = setTimeout(() => setDeleting(true), 1700);
      return () => clearTimeout(pause);
    }

    if (deleting && charCount === 0) {
      setDeleting(false);
      setWordIdx((i) => (i + 1) % words.length);
      return;
    }

    const speed = deleting ? 42 : 72;
    const timer = setTimeout(() => {
      setCharCount((c) => c + (deleting ? -1 : 1));
    }, speed);
    return () => clearTimeout(timer);
  }, [charCount, deleting, wordIdx]);

  const text = words[wordIdx].slice(0, charCount);

  return (
    <span className="inline-flex items-baseline text-[#7C3AED]">
      <span>{text}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.85em] w-[3px] animate-pulse rounded-full bg-[#FF7A3D]"
      />
    </span>
  );
}

export function AgencySignalBeamWorkflow() {
  const [activeNode, setActiveNode] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveNode((n) => (n + 1) % 3);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const nodes = [
    {
      icon: MessageCircle,
      badge: "01 · Input",
      title: "Patient / Client Message",
      desc: "WhatsApp, web inquiry, or walk-in arrives in English or Hinglish.",
    },
    {
      icon: Cpu,
      badge: "02 · VIKRAFT AI Core",
      title: "Instant Intent & Slot Check",
      desc: "AI understands context, verifies live calendar, and collects missing details.",
    },
    {
      icon: CheckCircle2,
      badge: "03 · Live Execution",
      title: "Booked + A4 Bill + 15m Alert",
      desc: "Saved to Cloud & Windows .exe with automated 15-min WhatsApp alerts.",
    },
  ];

  return (
    <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            Live Signal Workflow
          </span>
          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
            How VIKRAFT Connects Everything in Real Time
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1 text-xs font-bold text-violet-200">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
          &lt; 1.2s End-to-End Sync
        </span>
      </div>

      {/* Desktop Animated SVG Signal Beams + 3 Nodes */}
      <div className="relative">
        <svg
          viewBox="0 0 1000 60"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 right-0 top-12 hidden h-12 w-full md:block"
        >
          <defs>
            <linearGradient id="beamGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#FF7A3D" />
            </linearGradient>
          </defs>
          {/* Base dim track */}
          <path d="M 180 30 L 820 30" stroke="#2A2D3A" strokeWidth="2.5" strokeLinecap="round" />
          {/* Animated glowing pulse beams */}
          <path
            d="M 180 30 L 820 30"
            stroke="url(#beamGrad1)"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="vikraft-beam-line"
          />
          <path
            d="M 180 30 L 820 30"
            stroke="#FF7A3D"
            strokeWidth="3"
            strokeLinecap="round"
            className="vikraft-beam-line-delay"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {nodes.map((n, idx) => {
            const Icon = n.icon;
            const isLit = activeNode === idx;
            return (
              <div
                key={n.title}
                onMouseEnter={() => setActiveNode(idx)}
                className={`rounded-2xl border p-6 transition duration-300 ${
                  isLit
                    ? "border-[#7C3AED] bg-[#0B0C12] shadow-xl shadow-[#7C3AED]/15 -translate-y-1"
                    : "border-[#2A2D3A] bg-[#0B0C12]/80 hover:border-[#7C3AED]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition duration-300 ${
                      isLit
                        ? "border-[#7C3AED] bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                        : "border-[#2A2D3A] bg-[#171821] text-violet-300"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      isLit
                        ? "border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 text-[#FF7A3D]"
                        : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF]"
                    }`}
                  >
                    {n.badge}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-semibold text-white">{n.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">{n.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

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

      {/* Sleek Browser Frame with 3D Scroll Unfold + Ambient Hover Glow */}
      <ScrollPerspectiveFrame>
        <div className="group relative rounded-2xl sm:rounded-3xl p-[1px] bg-gradient-to-b from-[#7C3AED]/40 via-[#2A2D3A] to-[#FF7A3D]/30 shadow-2xl shadow-black/60 transition duration-300 hover:shadow-[#7C3AED]/20">
        <div className="overflow-hidden rounded-[15px] sm:rounded-[23px] bg-[#171821]">
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2D3A] bg-[#0B0C12] px-3.5 py-2.5 sm:px-5 sm:py-3">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            <span className="truncate font-mono text-[11px] font-medium text-[#9CA3AF] sm:text-xs">{current.url}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-[#FF7A3D]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Live Product
            </span>
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0C12]">
            {TABS.map((t) => (
              <img
                key={t.id}
                src={t.image}
                alt={t.label}
                loading="eager"
                className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 group-hover:scale-[1.01] ${
                  active === t.id ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              />
            ))}
          </div>
        </div>
        </div>
      </ScrollPerspectiveFrame>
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
      {services.map((item, idx) => {
        const Icon = item.icon;
        return (
          <ScrollReveal key={item.num} variant="up" delayMs={idx * 110}>
            <SpotlightServiceCard item={item} Icon={Icon} />
          </ScrollReveal>
        );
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
