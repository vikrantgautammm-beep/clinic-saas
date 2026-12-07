import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileCheck2,
  HardDriveDownload,
  KeyRound,
  Lock,
  MessageCircle,
  Server,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";

export const metadata = {
  title: "Security & Privacy | VIKRAFT Clinic Software",
  description:
    "How VIKRAFT protects clinic patient records, role-based access control, encrypted data handling, and automated cloud backups.",
  alternates: { canonical: "/security" },
  openGraph: {
    title: "Security & Privacy | VIKRAFT Clinic Software",
    description:
      "How VIKRAFT protects clinic patient records, role-based access control, encrypted data handling, and automated cloud backups.",
    url: "/security",
  },
};

export default function SecurityPage() {
  const pillars = [
    {
      icon: Database,
      badge: "Data Handling",
      title: "Strict Multi-Tenant Clinic Isolation",
      points: [
        "Every clinic's patients, appointments, prescriptions, and invoices are strictly scoped by clinic ID at the database query level.",
        "All traffic between browsers, Windows desktop apps, and cloud APIs runs over HTTPS/TLS encryption.",
        "Patient phone numbers, clinical notes, and billing records are never shared with third-party advertisers or data brokers.",
        "Each clinic's WhatsApp Cloud API tokens and Gemini AI keys are stored per-clinic in isolated server-side configuration.",
      ],
    },
    {
      icon: UserCheck,
      badge: "Access Control",
      title: "Role-Separated Permissions & Salted Auth",
      points: [
        "Four dedicated access roles: Clinic Admin, Doctor, Front-Desk Staff, and Platform Agency Admin.",
        "Front-desk staff can register walk-ins, assign tokens, and collect invoices without viewing total clinic revenue or sensitive owner reports.",
        "Passwords are hashed using cryptographic scrypt with unique per-user random salts — never stored in plain text.",
        "HTTP-only signed session cookies protect every authenticated API route against CSRF and token tampering.",
      ],
    },
    {
      icon: HardDriveDownload,
      badge: "Backups & Continuity",
      title: "Automated Cloud Backups & Data Ownership",
      points: [
        "Hosted on managed PostgreSQL infrastructure with automated daily snapshots and point-in-time recovery.",
        "Real-time sync across Web, Mobile, and Windows Desktop (.exe) — no data loss if a single reception PC crashes.",
        "Instant 1-page A4 Bill + Rx printing and downloadable PDF/record workflows ensure clinics always retain physical and digital copies.",
        "Zero vendor lock-in: clinics retain full ownership of their patient directory, visit history, and billing records.",
      ],
    },
  ];

  const roleMatrix = [
    {
      role: "Clinic Admin / Owner",
      walkin: "Full Access",
      rx: "Full Access",
      billing: "Full Access + Revenue",
      whatsapp: "Full Config & Live Inbox",
      settings: "Users, Doctors & Services",
    },
    {
      role: "Doctor",
      walkin: "Own Queue & Slots",
      rx: "Vitals, Notes & 1-Click Rx",
      billing: "View Consultation Fees",
      whatsapp: "Read-Only / Controlled",
      settings: "Own Profile",
    },
    {
      role: "Front-Desk Staff",
      walkin: "Quick Walk-In & Tokens",
      rx: "Print Only",
      billing: "Create & Collect Bills (No Total Revenue)",
      whatsapp: "Restricted",
      settings: "Restricted",
    },
  ];

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="security" />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] py-14">
        <BrandBackdrop variant="hero" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1.5 text-xs font-extrabold text-violet-200">
              <ShieldCheck className="h-4 w-4 text-[#FF7A3D]" />
              Security, Privacy &amp; Clinical Data Governance
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Your Clinic&apos;s Patient Data Stays{" "}
              <span className="text-[#7C3AED]">
                Private, Isolated &amp; Backed Up
              </span>
              .
            </h1>
            <p className="text-base leading-relaxed text-[#9CA3AF]">
              Healthcare software demands clarity and trust. Here is exactly how VIKRAFT handles
              patient records, enforces role-based access control for doctors and staff, and keeps
              your clinic backed up every day.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Lock, label: "TLS / HTTPS Encrypted", sub: "All web & desktop traffic" },
              { icon: KeyRound, label: "scrypt Salted Hashing", sub: "Zero plaintext passwords" },
              { icon: Server, label: "Tenant-Isolated DB", sub: "Strict clinicId scoping" },
              { icon: FileCheck2, label: "Daily Cloud Backups", sub: "Managed PostgreSQL" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#2A2D3A] bg-[#171821] p-4"
                >
                  <Icon className="h-5 w-5 text-[#7C3AED]" />
                  <div className="mt-2.5 text-sm font-extrabold text-white">{item.label}</div>
                  <div className="text-xs text-[#9CA3AF]">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/35 bg-[#7C3AED]/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-[#FF7A3D]/35 bg-[#FF7A3D]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                    {pillar.badge}
                  </span>
                </div>
                <h2 className="font-display mt-4 text-xl font-semibold text-white">
                  {pillar.title}
                </h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#9CA3AF]">
                  {pillar.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Role-Based Access Control Matrix */}
      <section className="border-y border-[#2A2D3A] bg-[#171821]/50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-6 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              Access Control Matrix
            </span>
            <h2 className="font-display mt-1 text-2xl font-semibold text-white sm:text-3xl">
              Every Team Member Sees Only What They Need
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">
              Built-in permission boundaries prevent front-desk staff from viewing total clinic
              revenue or modifying clinic-wide AI &amp; user settings.
            </p>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-4 md:hidden">
            {roleMatrix.map((row) => (
              <div
                key={row.role}
                className="space-y-2.5 rounded-2xl border border-[#2A2D3A] bg-[#171821] p-5 text-sm"
              >
                <div className="text-base font-extrabold text-white">{row.role}</div>
                <div className="grid grid-cols-1 gap-1.5 text-xs text-[#9CA3AF]">
                  <div><strong className="text-white">Queue:</strong> {row.walkin}</div>
                  <div><strong className="text-white">Vitals &amp; Rx:</strong> {row.rx}</div>
                  <div><strong className="text-white">Billing:</strong> {row.billing}</div>
                  <div><strong className="text-white">WhatsApp AI:</strong> {row.whatsapp}</div>
                  <div><strong className="text-white">Settings:</strong> {row.settings}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-3xl border border-[#2A2D3A] bg-[#171821] md:block">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#2A2D3A] bg-[#0B0C12] text-xs font-extrabold uppercase tracking-wider text-[#9CA3AF]">
                <tr>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Walk-In &amp; Queue</th>
                  <th className="px-5 py-3.5">Vitals &amp; Rx</th>
                  <th className="px-5 py-3.5">Billing &amp; Revenue</th>
                  <th className="px-5 py-3.5">WhatsApp AI</th>
                  <th className="px-5 py-3.5">Clinic Settings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D3A]">
                {roleMatrix.map((row) => (
                  <tr key={row.role} className="hover:bg-[#0B0C12]/60">
                    <td className="px-5 py-4 font-extrabold text-white">{row.role}</td>
                    <td className="px-5 py-4 text-[#9CA3AF]">{row.walkin}</td>
                    <td className="px-5 py-4 text-[#9CA3AF]">{row.rx}</td>
                    <td className="px-5 py-4 text-[#9CA3AF]">{row.billing}</td>
                    <td className="px-5 py-4 text-[#9CA3AF]">{row.whatsapp}</td>
                    <td className="px-5 py-4 text-[#9CA3AF]">{row.settings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* WhatsApp AI & Maintenance Safeguards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                <ShieldAlert className="h-3.5 w-3.5" />
                Operational Safeguards
              </div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Safe AI Guardrails &amp; Instant Maintenance Control
              </h2>
              <p className="text-sm leading-relaxed text-[#9CA3AF]">
                VIKRAFT&apos;s WhatsApp AI never prescribes medicines, never fabricates doctor
                timings, and only books into verified clinic slots. Platform administrators can
                also toggle Maintenance Mode for WhatsApp AI anytime without interrupting
                reception, OPD tokens, or billing.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white hover:bg-[#6D28D9]"
              >
                Try Interactive Demo
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20have%20questions%20about%20VIKRAFT%20security%20and%20trial"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3 text-sm font-bold text-white hover:brightness-110"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Ask Security Questions
              </a>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
