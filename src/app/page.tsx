import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  KeyRound,
  MessageCircle,
  Monitor,
  Phone,
  Printer,
  Receipt,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserPlus,
} from "lucide-react";
import {
  VikraftHeroPreview,
  VikraftSpecialtyExplorer,
} from "@/components/VikraftShowcase";

export default function HomePage() {
  return (
    <div className="clinical-light-mesh min-h-screen text-slate-900">
      {/* Top Contact Strip */}
      <div className="border-b border-sky-500/20 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 px-4 py-2 text-center text-xs text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="font-semibold text-sky-200">
            For your own Clinic Software &amp; Website:
          </span>
          <a
            href="tel:+918818980001"
            className="inline-flex items-center gap-1.5 font-mono font-extrabold text-cyan-300 hover:text-white"
          >
            <Phone className="h-3 w-3" />
            +91 88189 80001
          </a>
          <a
            href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20VIKRAFT%20software%20%26%20website%20for%20my%20clinic"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
          >
            <MessageCircle className="h-3 w-3" />
            WhatsApp Now
          </a>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-teal-600 text-white shadow-md shadow-sky-600/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-slate-900">
                VIKRAFT
              </div>
              <div className="text-[11px] font-semibold text-sky-700">
                Practice Management &amp; Clinical Suite
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#features"
              className="hidden text-xs font-bold text-slate-600 hover:text-slate-900 sm:inline"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hidden text-xs font-bold text-slate-600 hover:text-slate-900 sm:inline"
            >
              How It Works
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Clinic Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Split Hero + Interactive Preview */}
      <section className="relative overflow-hidden border-b border-slate-200/70 py-14 sm:py-20">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-75" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12 relative z-10">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 text-xs font-bold text-sky-800">
                <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                Built for Doctors, Dentists, Vets &amp; Polyclinics
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800">
                7-Day Free Trial Available
              </div>
            </div>

            <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl leading-[1.08]">
              Clear Practice Software &amp;{" "}
              <span className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-transparent">
                Effortless Clinic
              </span>{" "}
              Operations.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              VIKRAFT gives every clinic a calm, daylight-clear workspace for 30-second walk-in
              bookings, OPD token queues, vitals &amp; digital prescriptions, and 1-page A4
              combined Bill + Rx printing — synced live across Web, Mobile, and Windows.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800"
              >
                <Stethoscope className="h-4 w-4 text-sky-400" />
                Doctor / Clinic Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20the%207-Day%20Free%20Trial%20of%20VIKRAFT%20for%20my%20clinic"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                Get 7-Day Free Trial (8818980001)
              </a>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-white/80 px-4 py-3 text-xs text-slate-700 shadow-sm">
              <span className="font-bold text-slate-900">Want a 7-Day Free Trial for your clinic?</span>{" "}
              Call{" "}
              <a href="tel:+918818980001" className="font-mono font-extrabold text-sky-700 hover:underline">
                +91 88189 80001
              </a>{" "}
              or message on WhatsApp to get your trial portal ready in minutes.
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                30-Sec Quick Walk-In
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                1-Page Bill + Rx A4 Print
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Web &amp; Windows App
              </span>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="pointer-events-none absolute -left-8 -top-8 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-8 -right-8 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />
            <div className="relative">
              <VikraftHeroPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Specialty Explorer */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-8">
        <VikraftSpecialtyExplorer />
      </section>

      {/* Core Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="mb-8 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
            Everything A Modern Clinic Needs
          </span>
          <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            Simple for Reception. Fast for Doctors.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: UserPlus,
              color: "bg-emerald-50 text-emerald-700 border-emerald-200",
              title: "1-Click Quick Walk-In & Tokens",
              desc: "Register a new walk-in patient and confirm their slot in one screen with automatic daily token numbers (#1, #2, #3).",
            },
            {
              icon: CalendarCheck,
              color: "bg-sky-50 text-sky-700 border-sky-200",
              title: "Flexible Time-Slot Scheduling",
              desc: "Book single or multiple patients in the same time slot with Today's Queue, Upcoming, and Doctor-scoped filters.",
            },
            {
              icon: ClipboardList,
              color: "bg-teal-50 text-teal-700 border-teal-200",
              title: "Vitals, Notes & 1-Click Rx",
              desc: "Record BP, Temp, SpO2, and Weight, insert common Rx templates in 1 click, and maintain clean digital visit records.",
            },
            {
              icon: Printer,
              color: "bg-indigo-50 text-indigo-700 border-indigo-200",
              title: "1-Page Combined Bill + Rx (A4)",
              desc: "Print a crisp full-page A4 sheet with both Prescription (or ruled writing space) and Tax Invoice together.",
            },
            {
              icon: ShieldCheck,
              color: "bg-amber-50 text-amber-700 border-amber-200",
              title: "Role-Separated Dashboards",
              desc: "Doctors see schedules and revenue, while Front-Desk Staff handle check-ins and billing without seeing total revenue.",
            },
            {
              icon: Monitor,
              color: "bg-cyan-50 text-cyan-700 border-cyan-200",
              title: "Cloud + Windows Desktop App",
              desc: "Access from any phone, browser, or dedicated Windows .exe software with instant live sync across all rooms.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="glass-card-light rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-sky-200"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200/80 bg-white/60 py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-8 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
              Smooth Daily Flow
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold text-slate-900">
              From Check-In to Printed Bill + Rx in 3 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Reception Books Walk-In",
                desc: "Search by phone or add a new walk-in in 30 seconds — patient gets a daily Token # automatically.",
              },
              {
                step: "02",
                title: "Doctor Consults & Writes Rx",
                desc: "Doctor logs vitals, clinical findings, and taps 1-click Rx templates in their clean cabin view.",
              },
              {
                step: "03",
                title: "Print 1-Page Bill + Rx (A4)",
                desc: "Generate the GST/Cash/UPI receipt and hand over a single crisp A4 Prescription + Invoice sheet.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="glass-card-light rounded-3xl p-6 space-y-2"
              >
                <span className="inline-block rounded-xl bg-sky-100 px-2.5 py-1 font-mono text-xs font-extrabold text-sky-800">
                  STEP {s.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {s.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eye-Catching Contact + CTA & Footer */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-8 text-white shadow-2xl sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 left-10 h-56 w-56 rounded-full bg-teal-500/15 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                7-Day Free Trial · For Your Own Software &amp; Website
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Launch Your Clinic&apos;s Own Branded Software &amp; Website
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Try VIKRAFT free for 7 days! Get your dedicated clinic portal, Windows Desktop software (.exe),
                OPD token queue, and 1-page A4 Bill + Rx setup — contact us to start your trial.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="tel:+918818980001"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                <Phone className="h-4 w-4" />
                Call: 8818980001
              </a>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20VIKRAFT%20software%20%26%20website%20for%20my%20clinic"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3.5 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Receipt className="h-4 w-4 text-cyan-300" />
                Clinic Sign In
              </Link>
            </div>
          </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            VIKRAFT · Practice Management &amp; Clinical Suite
          </span>
          <span>
            For your own software &amp; website:{" "}
            <a href="tel:+918818980001" className="font-mono font-bold text-sky-700 hover:underline">
              +91 88189 80001
            </a>
          </span>
        </footer>
      </section>
    </div>
  );
}
