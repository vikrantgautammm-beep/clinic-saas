import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  KeyRound,
  Monitor,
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
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 text-xs font-bold text-sky-800">
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              Built for Doctors, Dentists, Vets &amp; Polyclinics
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
                href="#features"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-50/50"
              >
                Explore Features
              </a>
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

          <div className="lg:col-span-6">
            <VikraftHeroPreview />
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

      {/* Clean CTA & Footer */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="glass-card-light flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50/90 via-white to-teal-50/90 p-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Ready to open your clinic workspace?
            </h2>
            <p className="text-xs text-slate-600">
              Sign in with your clinic or doctor credentials on any browser or desktop app.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800"
          >
            <Receipt className="h-4 w-4 text-sky-400" />
            Clinic Sign In
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            VIKRAFT · Practice Management &amp; Clinical Suite
          </span>
          <span>Clear Daylight Edition · Web &amp; Windows Desktop</span>
        </footer>
      </section>
    </div>
  );
}
