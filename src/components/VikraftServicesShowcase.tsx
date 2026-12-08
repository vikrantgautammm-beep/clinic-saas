"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Globe,
  Laptop,
  Palette,
  ShieldCheck,
} from "lucide-react";
import { ScrollReveal } from "@/components/VikraftScrollMotion";

const SERVICES_CATALOG = [
  {
    num: "01",
    icon: Code2,
    tag: "SaaS & Portals",
    featured: true,
    title: "Custom Software & Multi-Tenant SaaS",
    desc: "End-to-end cloud portals with role-based access control, automated GST billing, analytics dashboards, and real-time sync.",
    deliverables: [
      "Owner, Admin & Staff role separation",
      "PostgreSQL cloud database & fast APIs",
      "1-page A4 print & PDF invoice engine",
    ],
  },
  {
    num: "02",
    icon: Globe,
    tag: "Web Engineering",
    featured: false,
    title: "High-Converting Business Websites",
    desc: "Mobile-first, ultra-fast websites with Dark & Light themes, interactive product demos, and direct WhatsApp lead capture.",
    deliverables: [
      "Responsive UI crafted for mobile & desktop",
      "Admin editor to update text & prices anytime",
      "Google Search & WhatsApp lead funnels",
    ],
  },
  {
    num: "03",
    icon: Bot,
    tag: "AI Automation",
    featured: true,
    title: "24/7 Hinglish WhatsApp AI Agents",
    desc: "Official Meta WhatsApp Cloud API bots that understand Hinglish, answer FAQs & fees, book verified slots, and alert staff.",
    deliverables: [
      "Hinglish + English natural AI understanding",
      "Real-time slot checking & auto-booking",
      "Automated 15-minute reminder alerts",
    ],
  },
  {
    num: "04",
    icon: Laptop,
    tag: "Desktop Apps",
    featured: false,
    title: "Windows Desktop Software (.exe)",
    desc: "Lightweight Windows installers built for reception desks and offices — synced live with your web and mobile portal.",
    deliverables: [
      "1-click NSIS installer (.exe) for Windows",
      "Direct A4 thermal & laser printer flow",
      "Instant cloud sync with zero local server",
    ],
  },
  {
    num: "05",
    icon: Palette,
    tag: "Design Systems",
    featured: false,
    title: "Product UI/UX & Brand Identity",
    desc: "Clean, cohesive visual systems that replace cluttered legacy screens with modern typography and effortless mobile flows.",
    deliverables: [
      "Complete color, font & component system",
      "Interactive demos & clickable sandboxes",
      "Dark Mode + Daylight clinical/business UI",
    ],
  },
  {
    num: "06",
    icon: ShieldCheck,
    tag: "SEO & Security",
    featured: false,
    title: "Technical SEO & Cloud Security",
    desc: "Production hardening with strict tenant isolation, HTTP security headers, Schema.org structured data, and Google readiness.",
    deliverables: [
      "XML Sitemap, robots.txt, OG & JSON-LD",
      "Signed HttpOnly sessions & scrypt hashing",
      "Role-protected APIs & cross-tenant guards",
    ],
  },
];

export function VikraftServicesShowcase({
  whatsappDigits,
}: {
  whatsappDigits: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {SERVICES_CATALOG.map((srv, idx) => (
        <ScrollReveal key={srv.num} variant="up" delayMs={(idx % 3) * 90}>
          <ServiceSpotlightCard srv={srv} whatsappDigits={whatsappDigits} />
        </ScrollReveal>
      ))}
    </div>
  );
}

function ServiceSpotlightCard({
  srv,
  whatsappDigits,
}: {
  srv: (typeof SERVICES_CATALOG)[number];
  whatsappDigits: string;
}) {
  const [coords, setCoords] = useState({ x: 50, y: 50, hovered: false });
  const Icon = srv.icon;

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
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-8 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${
        srv.featured
          ? "border-[#7C3AED]/70 bg-[#171821] shadow-xl shadow-[#7C3AED]/10 hover:border-[#7C3AED]"
          : "border-[#2A2D3A] bg-[#171821] hover:border-[#7C3AED]/60 hover:shadow-[#7C3AED]/10"
      }`}
    >
      {/* Interactive Cursor Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.hovered ? 1 : 0,
          background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, rgba(124, 58, 237, 0.16), transparent 70%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex h-13 w-13 items-center justify-center rounded-2xl border transition duration-300 group-hover:scale-110 ${
              srv.featured
                ? "border-[#7C3AED] bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                : "border-[#7C3AED]/35 bg-[#7C3AED]/15 text-violet-300 group-hover:bg-[#7C3AED] group-hover:text-white"
            }`}
            style={{ width: "52px", height: "52px" }}
          >
            <Icon className="h-6 w-6" />
          </div>
          <span
            className={`rounded-full px-3.5 py-1 text-xs font-bold ${
              srv.featured
                ? "bg-[#FF7A3D]/20 text-[#FF7A3D] border border-[#FF7A3D]/40"
                : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF]"
            }`}
          >
            {srv.tag}
          </span>
        </div>

        <h3 className="font-display mt-6 text-2xl font-bold leading-snug text-white">
          {srv.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          {srv.desc}
        </p>

        <ul className="mt-6 space-y-2.5 border-t border-[#2A2D3A] pt-5 text-sm font-medium text-slate-200">
          {srv.deliverables.map((d) => (
            <li key={d} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A3D]" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      </div>

      <a
        href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          `Hi VIKRAFT, I want to discuss: ${srv.title}`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`relative z-10 mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
          srv.featured
            ? "bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25 hover:bg-[#6D28D9]"
            : "border border-[#2A2D3A] bg-[#0B0C12] text-white hover:border-[#7C3AED] hover:bg-[#7C3AED]"
        }`}
      >
        Discuss {srv.tag}
        <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}
