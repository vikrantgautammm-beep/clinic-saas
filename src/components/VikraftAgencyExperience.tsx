"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  MessageCircle,
  Monitor,
  PlayCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Terminal,
  Zap,
} from "lucide-react";

type ConsoleTab = "saas" | "ai" | "desktop" | "web";

const CONSOLE_TABS: {
  id: ConsoleTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  stack: string[];
  headline: string;
  lines: { key: string; val: string; highlight?: boolean }[];
}[] = [
  {
    id: "saas",
    label: "SaaS & Portals",
    icon: Code2,
    stack: ["Next.js 15", "TypeScript", "PostgreSQL", "Prisma", "RBAC Auth"],
    headline: "Multi-Tenant Cloud Software",
    lines: [
      { key: "architecture", val: "Multi-tenant isolated DB + API" },
      { key: "auth", val: "scrypt + HTTP-only role sessions" },
      { key: "dashboards", val: "Admin, Staff & Client portals", highlight: true },
      { key: "delivery", val: "Live in 7–14 days", highlight: true },
    ],
  },
  {
    id: "ai",
    label: "WhatsApp AI",
    icon: Bot,
    stack: ["Meta Cloud API", "Groq / Gemini", "Hinglish NLP", "Auto-Booking"],
    headline: "24/7 Conversational AI Agent",
    lines: [
      { key: "languages", val: "English + Natural Hinglish" },
      { key: "actions", val: "Slot check, Book, Cancel, Reschedule", highlight: true },
      { key: "intake", val: "Auto-collects & saves customer profile" },
      { key: "alerts", val: "15-min automated WhatsApp reminders", highlight: true },
    ],
  },
  {
    id: "desktop",
    label: "Windows .exe",
    icon: Monitor,
    stack: ["Electron", "Auto-Sync", "A4 Thermal/Laser Print", "Cloud DB"],
    headline: "Native Desktop + Cloud Sync",
    lines: [
      { key: "installer", val: "Signed Windows .exe (No local server)" },
      { key: "sync", val: "Real-time 8s sync across PCs & mobile", highlight: true },
      { key: "printing", val: "1-Click locked A4 Invoice + Rx PDF" },
      { key: "backups", val: "Automated daily cloud snapshots", highlight: true },
    ],
  },
  {
    id: "web",
    label: "Brand Websites",
    icon: Globe,
    stack: ["Brand System", "Dark/Light UI", "SEO Ready", "Interactive Tools"],
    headline: "High-Converting Studio Websites",
    lines: [
      { key: "design", val: "Custom Brand Identity + Motion UI" },
      { key: "widgets", val: "ROI Calculators & Personalized Demos", highlight: true },
      { key: "speed", val: "Edge-cached Next.js on Vercel" },
      { key: "conversion", val: "Direct WhatsApp & Lead Capture", highlight: true },
    ],
  },
];

export function AgencyHeroConsole() {
  const [tab, setTab] = useState<ConsoleTab>("saas");
  const current = CONSOLE_TABS.find((t) => t.id === tab) || CONSOLE_TABS[0];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-6">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-3.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#9CA3AF]">
            <Terminal className="h-3.5 w-3.5 text-[#7C3AED]" />
            vikraft.studio / capabilities
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#FF7A3D]">
          <Zap className="h-3 w-3" />
          Fast Ship
        </span>
      </div>

      {/* Interactive Tabs */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {CONSOLE_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                active
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Output Panel */}
      <div className="mt-4 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-display text-lg font-semibold text-white">
            {current.headline}
          </div>
          <span className="font-mono text-[11px] font-bold text-emerald-400">
            ● PRODUCTION READY
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {current.stack.map((s) => (
            <span
              key={s}
              className="rounded-lg border border-[#2A2D3A] bg-[#171821] px-2.5 py-1 font-mono text-[11px] font-semibold text-violet-200"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-[#2A2D3A] pt-3.5 font-mono text-xs">
          {current.lines.map((line) => (
            <div key={line.key} className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[#9CA3AF]">{line.key}:</span>
              <span className={line.highlight ? "font-bold text-[#FF7A3D]" : "text-white"}>
                {line.val}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Proof Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-4 py-3">
        <div className="text-xs font-semibold text-violet-200">
          Live Proof: <strong className="text-white">VIKRAFT Clinic Suite</strong> running on this
          exact stack
        </div>
        <Link
          href="/clinic"
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#FF7A3D] hover:underline"
        >
          Inspect Product
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

const PRODUCT_SCREENS = [
  {
    id: "overview",
    label: "Live OPD Queue",
    image: "/screenshots/overview.png",
    caption: "Real-time daily token queue, walk-ins & collection overview.",
  },
  {
    id: "appointments",
    label: "30-Sec Walk-In",
    image: "/screenshots/appointments.png",
    caption: "Slot booking + 1-click 15-min leave-home WhatsApp alerts.",
  },
  {
    id: "billing",
    label: "1-Page A4 Bill + Rx",
    image: "/screenshots/billing.png",
    caption: "Combined Prescription + GST/UPI Invoice locked to 1 A4 sheet.",
  },
  {
    id: "whatsapp",
    label: "Hinglish WhatsApp AI",
    image: "/screenshots/whatsapp-ai.png",
    caption: "24/7 AI receptionist that chats, books, cancels & fills patient details.",
  },
];

export function AgencyFlagshipProductShowcase() {
  const [screenId, setScreenId] = useState("overview");
  const current = PRODUCT_SCREENS.find((s) => s.id === screenId) || PRODUCT_SCREENS[0];

  return (
    <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
          <Stethoscope className="h-3.5 w-3.5" />
          Flagship Product · Built by VIKRAFT
        </span>
        <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
          VIKRAFT Clinic Suite
        </h2>
        <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          Our live SaaS + Windows Desktop product for Doctors, Dentists, Vets &amp; Polyclinics —
          proof of the speed, polish, and AI depth we bring to every build.
        </p>

        <div className="flex flex-wrap gap-2">
          {PRODUCT_SCREENS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScreenId(s.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                screenId === s.id
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <p className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3.5 py-2.5 text-xs font-medium text-[#9CA3AF]">
          {current.caption}
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/clinic"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white hover:bg-[#6D28D9]"
          >
            Explore Clinic Suite
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3 text-sm font-bold text-white hover:brightness-110"
          >
            <PlayCircle className="h-4 w-4" />
            Try Live Demo
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] shadow-2xl shadow-black/50">
          <div className="flex items-center gap-1.5 border-b border-[#2A2D3A] bg-[#171821] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 font-mono text-[11px] font-semibold text-[#9CA3AF]">
              vikraft.in/clinic · {current.label}
            </span>
          </div>
          <img
            src={current.image}
            alt={current.label}
            className="h-auto w-full object-cover object-top"
          />
        </div>
      </div>
    </div>
  );
}

export function AgencyProjectScopeBuilder() {
  const [selected, setSelected] = useState<string[]>([
    "Custom SaaS / Web Portal",
    "WhatsApp AI Bot",
  ]);
  const [timeline, setTimeline] = useState<"Express (7 Days)" | "Standard (2–3 Weeks)">(
    "Express (7 Days)"
  );
  const [bizName, setBizName] = useState("");

  const options = [
    { label: "Custom SaaS / Web Portal", icon: Code2 },
    { label: "Modern Brand Website", icon: Globe },
    { label: "WhatsApp AI Bot", icon: Bot },
    { label: "Windows Desktop (.exe)", icon: Monitor },
    { label: "UI/UX & Brand Kit", icon: Layers },
    { label: "VIKRAFT Clinic Trial", icon: Stethoscope },
  ];

  function toggleOption(label: string) {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  }

  const scopeText = `Hi VIKRAFT Team!${bizName.trim() ? ` (${bizName.trim()})` : ""} I want to build: ${
    selected.length > 0 ? selected.join(", ") : "Custom Software / Website"
  }. Preferred Timeline: ${timeline}. Let's discuss!`;

  return (
    <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-violet-200">
            <Rocket className="h-3.5 w-3.5 text-[#FF7A3D]" />
            Interactive Project Builder
          </div>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Configure What You Want Us to Build
          </h2>
          <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Select the modules you need and send your instant brief directly to our engineering
            desk on WhatsApp.
          </p>

          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
            {options.map((opt) => {
              const Icon = opt.icon;
              const active = selected.includes(opt.label);
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => toggleOption(opt.label)}
                  className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${
                    active
                      ? "border-[#7C3AED] bg-[#7C3AED]/20 text-white"
                      : "border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:text-white"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#FF7A3D]" : ""}`} />
                  <span className="flex-1">{opt.label}</span>
                  {active && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7C3AED]" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-6 lg:col-span-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
              Your Name / Business Name (Optional)
            </label>
            <input
              type="text"
              value={bizName}
              onChange={(e) => setBizName(e.target.value)}
              placeholder="e.g. Apex Diagnostics, Pune"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2.5 text-sm text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
              Target Timeline
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["Express (7 Days)", "Standard (2–3 Weeks)"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeline(t)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    timeline === t
                      ? "border-[#FF7A3D] bg-[#FF7A3D]/20 text-white"
                      : "border-[#2A2D3A] bg-[#171821] text-[#9CA3AF]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#2A2D3A] bg-[#171821] p-3.5">
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF7A3D]">
              <Cpu className="h-3.5 w-3.5" />
              Ready Scope Summary
            </div>
            <p className="text-xs leading-relaxed text-[#9CA3AF]">{scopeText}</p>
          </div>

          <a
            href={`https://wa.me/918818980001?text=${encodeURIComponent(scopeText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
          >
            <MessageCircle className="h-4 w-4" />
            Send Scope on WhatsApp
            <ArrowRight className="h-4 w-4" />
          </a>

          <div className="flex items-center justify-center gap-2 text-xs text-[#9CA3AF]">
            <ShieldCheck className="h-4 w-4 text-[#FF7A3D]" />
            <span>Direct founder &amp; developer discussion · +91 88189 80001</span>
          </div>
        </div>
      </div>
    </div>
  );
}
