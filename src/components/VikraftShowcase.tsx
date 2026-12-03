"use client";

import React, { useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  FileText,
  Monitor,
  Printer,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

type PreviewTab = "queue" | "rx_bill" | "roles" | "desktop";

const PREVIEW_TABS: Array<{
  id: PreviewTab;
  label: string;
  icon: React.ElementType;
}> = [
  { id: "queue", label: "Today's Queue", icon: CalendarCheck },
  { id: "rx_bill", label: "1-Page Bill + Rx", icon: Printer },
  { id: "roles", label: "Doctor vs Staff", icon: ShieldCheck },
  { id: "desktop", label: "Web + Windows", icon: Monitor },
];

const SPECIALTIES = [
  {
    id: "clinic",
    title: "General & ENT Clinics",
    desc: "Fast OPD token queue, vitals tracking, 1-click common Rx templates, and combined Bill + Rx A4 print.",
    bullets: [
      "30-second Walk-In patient + slot booking",
      "BP, Temp, SpO2 & Weight recording",
      "1-page A4 Consultation + Receipt",
    ],
  },
  {
    id: "dental",
    title: "Dental Studios",
    desc: "FDI tooth-number quick reference inside consultation notes, procedure billing, and follow-up scheduling.",
    bullets: [
      "Quick FDI tooth tags (#11, #16, #36, #46)",
      "Multi-chair / multi-slot time booking",
      "GST-ready dental treatment invoices",
    ],
  },
  {
    id: "vet",
    title: "Veterinary & Pet Care",
    desc: "Dedicated Pet & Pet-Parent records with species, breed, weight tracking, and vaccination visits.",
    bullets: [
      "Pet + Owner linked profiles",
      "Species & weight-based clinical notes",
      "Instant printed prescriptions & bills",
    ],
  },
  {
    id: "poly",
    title: "Multi-Doctor Polyclinics",
    desc: "Each doctor sees their own schedule while front-desk staff manages check-ins and billing without seeing clinic revenue.",
    bullets: [
      "Doctor-scoped schedule & patient view",
      "Front-desk billing without revenue exposure",
      "Real-time sync across all clinic PCs",
    ],
  },
];

export function VikraftHeroPreview() {
  const [tab, setTab] = useState<PreviewTab>("queue");

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2D3A] pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A3D]" />
          <span className="text-xs font-bold text-white">
            VIKRAFT Live Workspace Preview
          </span>
        </div>
        <span className="rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-0.5 text-[10px] font-bold text-violet-200">
          Interactive
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {PREVIEW_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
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

      {tab === "queue" && (
        <div className="space-y-2.5">
          {[
            { token: "#1", name: "Aarav Sharma", time: "10:30 am", status: "CHECKED IN", tone: "border-[#7C3AED]/40 bg-[#7C3AED]/20 text-violet-200" },
            { token: "#2", name: "Meera Nair", time: "11:00 am", status: "IN CONSULT", tone: "border-[#FF7A3D]/40 bg-[#FF7A3D]/20 text-orange-200" },
            { token: "#3", name: "Rohan Verma", time: "11:00 am", status: "SCHEDULED", tone: "border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF]" },
          ].map((row) => (
            <div
              key={row.token}
              className="flex items-center justify-between rounded-2xl border border-[#2A2D3A] bg-[#0B0C12]/80 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/15 px-2 py-0.5 font-mono text-[11px] font-extrabold text-violet-200">
                  {row.token}
                </span>
                <div>
                  <div className="text-xs font-bold text-white">{row.name}</div>
                  <div className="text-[10px] text-[#9CA3AF]">{row.time} · Dr. Lead Specialist</div>
                </div>
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${row.tone}`}>
                {row.status}
              </span>
            </div>
          ))}
          <div className="rounded-xl border border-dashed border-[#7C3AED]/40 bg-[#7C3AED]/10 px-3 py-2 text-[11px] font-medium text-violet-200">
            ✓ Multiple patients can be booked in the same slot (e.g. #2 &amp; #3 at 11:00 am)
          </div>
        </div>
      )}

      {tab === "rx_bill" && (
        <div className="space-y-3 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4 text-xs">
          <div className="flex items-start justify-between border-b border-[#2A2D3A] pb-2">
            <div>
              <div className="font-display font-bold text-white">City Care Clinic</div>
              <div className="text-[10px] text-[#9CA3AF]">Tax Invoice + Prescription (A4)</div>
            </div>
            <span className="font-mono text-[10px] font-bold text-[#FF7A3D]">PAID · UPI</span>
          </div>
          <div className="rounded-xl border border-[#2A2D3A] bg-[#171821] p-2.5">
            <div className="text-[10px] font-extrabold text-violet-300">℞ Prescription</div>
            <div className="mt-1 font-mono text-[10px] text-[#9CA3AF]">
              1. Tab Paracetamol 650mg — 1 tab SOS<br />
              2. Warm saline gargles x 5 days
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-[#2A2D3A] pt-2 text-[11px] font-bold text-white">
            <span>Consultation + Vitals</span>
            <span className="text-[#FF7A3D]">₹500</span>
          </div>
        </div>
      )}

      {tab === "roles" && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="space-y-1.5 rounded-2xl border border-[#7C3AED]/35 bg-[#7C3AED]/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Stethoscope className="h-4 w-4 text-[#7C3AED]" />
              Doctor View
            </div>
            <ul className="space-y-1 text-[11px] text-[#9CA3AF]">
              <li>• My Schedule &amp; Consult Notes</li>
              <li>• Vitals, ℞ &amp; A4 Print</li>
              <li>• Collected Revenue Visible</li>
            </ul>
          </div>
          <div className="space-y-1.5 rounded-2xl border border-[#FF7A3D]/35 bg-[#FF7A3D]/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Users className="h-4 w-4 text-[#FF7A3D]" />
              Front-Desk Staff
            </div>
            <ul className="space-y-1 text-[11px] text-[#9CA3AF]">
              <li>• Quick Walk-In &amp; Tokens</li>
              <li>• Patient Billing &amp; Receipts</li>
              <li>• Revenue Totals Hidden</li>
            </ul>
          </div>
        </div>
      )}

      {tab === "desktop" && (
        <div className="space-y-2.5 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <FileText className="h-4 w-4 text-[#7C3AED]" />
            Works on Browser, Mobile &amp; Windows (.exe)
          </div>
          <p className="text-[11px] leading-relaxed text-[#9CA3AF]">
            Every clinic gets a private cloud portal and an installable Windows Desktop app. Updates sync automatically in real time across reception and doctor cabins.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold">
            <span className="rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/15 px-2.5 py-1 text-violet-200">
              Zero Local Server Needed
            </span>
            <span className="rounded-lg border border-[#FF7A3D]/30 bg-[#FF7A3D]/15 px-2.5 py-1 text-orange-200">
              8-Sec Live Auto-Sync
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function VikraftSpecialtyExplorer() {
  const [activeId, setActiveId] = useState(SPECIALTIES[0].id);
  const current = SPECIALTIES.find((s) => s.id === activeId) || SPECIALTIES[0];

  return (
    <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2D3A] pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A3D]">
            Tailored For Every Practice
          </span>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white">
            Built Around How Your Clinic Actually Works
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeId === s.id
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:text-white"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-3 lg:col-span-7">
          <h3 className="font-display text-xl font-semibold text-white">
            {current.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#9CA3AF]">{current.desc}</p>
        </div>
        <div className="space-y-2 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4 lg:col-span-5">
          {current.bullets.map((b) => (
            <div key={b} className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF7A3D]" />
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
