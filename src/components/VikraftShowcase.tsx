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
    <div className="glass-card-light relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/90 p-5 shadow-xl shadow-sky-900/5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-slate-800">
            VIKRAFT Live Workspace Preview
          </span>
        </div>
        <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-800">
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
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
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
            { token: "#1", name: "Aarav Sharma", time: "10:30 am", status: "CHECKED IN", tone: "bg-sky-100 text-sky-800" },
            { token: "#2", name: "Meera Nair", time: "11:00 am", status: "IN CONSULT", tone: "bg-emerald-100 text-emerald-800" },
            { token: "#3", name: "Rohan Verma", time: "11:00 am", status: "SCHEDULED", tone: "bg-slate-100 text-slate-700" },
          ].map((row) => (
            <div
              key={row.token}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-extrabold text-sky-800">
                  {row.token}
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">{row.name}</div>
                  <div className="text-[10px] text-slate-500">{row.time} · Dr. Lead Specialist</div>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${row.tone}`}>
                {row.status}
              </span>
            </div>
          ))}
          <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50/50 px-3 py-2 text-[11px] font-medium text-sky-900">
            ✓ Multiple patients can be booked in the same slot (e.g. #2 &amp; #3 at 11:00 am)
          </div>
        </div>
      )}

      {tab === "rx_bill" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-inner space-y-3">
          <div className="flex items-start justify-between border-b border-slate-200 pb-2">
            <div>
              <div className="font-display font-bold text-slate-900">City Care Clinic</div>
              <div className="text-[10px] text-slate-500">Tax Invoice + Prescription (A4)</div>
            </div>
            <span className="font-mono text-[10px] font-bold text-emerald-700">PAID · UPI</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
            <div className="text-[10px] font-extrabold text-sky-800">℞ Prescription</div>
            <div className="mt-1 font-mono text-[10px] text-slate-700">
              1. Tab Paracetamol 650mg — 1 tab SOS<br />
              2. Warm saline gargles x 5 days
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-[11px] font-bold text-slate-900">
            <span>Consultation + Vitals</span>
            <span>₹500</span>
          </div>
        </div>
      )}

      {tab === "roles" && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
              <Stethoscope className="h-4 w-4 text-sky-700" />
              Doctor View
            </div>
            <ul className="space-y-1 text-[11px] text-slate-700">
              <li>• My Schedule &amp; Consult Notes</li>
              <li>• Vitals, ℞ &amp; A4 Print</li>
              <li>• Collected Revenue Visible</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
              <Users className="h-4 w-4 text-teal-700" />
              Front-Desk Staff
            </div>
            <ul className="space-y-1 text-[11px] text-slate-700">
              <li>• Quick Walk-In &amp; Tokens</li>
              <li>• Patient Billing &amp; Receipts</li>
              <li>• Revenue Totals Hidden</li>
            </ul>
          </div>
        </div>
      )}

      {tab === "desktop" && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <FileText className="h-4 w-4 text-sky-600" />
            Works on Browser, Mobile &amp; Windows (.exe)
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600">
            Every clinic gets a private cloud portal and an installable Windows Desktop app. Updates sync automatically in real time across reception and doctor cabins.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold text-emerald-800">
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1">Zero Local Server Needed</span>
            <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sky-800">8-Sec Live Auto-Sync</span>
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
    <div className="glass-card-light rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Tailored For Every Practice
          </span>
          <h2 className="font-display mt-1 text-2xl font-semibold text-slate-900">
            Built Around How Your Clinic Actually Works
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition ${
                activeId === s.id
                  ? "bg-gradient-to-r from-sky-600 to-teal-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            {current.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">{current.desc}</p>
        </div>
        <div className="lg:col-span-5 space-y-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
          {current.bullets.map((b) => (
            <div key={b} className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
