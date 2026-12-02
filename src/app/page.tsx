import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  CalendarCheck,
  KeyRound,
  Monitor,
  Receipt,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getCurrentSession();

  const workspaceHref = session
    ? session.role === "AGENCY_ADMIN"
      ? "/admin"
      : session.clinic?.slug
      ? `/c/${session.clinic.slug}`
      : "/login"
    : "/login";

  return (
    <div className="clinical-light-mesh min-h-screen text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-slate-900">
                ClinicFlow OS
              </div>
              <div className="text-[11px] font-semibold text-sky-700">
                AI Reception & Practice Suite
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={workspaceHref}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {session ? `Open ${session.name.split(" ")[0]}'s Portal` : "Clinic Sign In"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-200/70 py-16 sm:py-24">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="mx-auto max-w-7xl px-4 sm:px-8 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-1.5 text-xs font-bold text-sky-800">
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              Built for Doctors, Dentists, Vets & Specialty Clinics
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.08]">
              Clear Practice Software &{" "}
              <span className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-transparent">
                24/7 AI WhatsApp
              </span>{" "}
              Reception.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              Every clinic receives a clean, effortless workspace and desktop app—automated WhatsApp appointment booking, doctor-scoped schedules, patient/pet CRM, and instant GST billing.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={workspaceHref}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800"
              >
                <Stethoscope className="h-4 w-4 text-sky-400" />
                {session ? "Go to My Workspace" : "Doctor / Clinic Sign In"}
              </Link>
              <Link
                href="/login?demo=1"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition hover:border-sky-400 hover:bg-sky-50/50"
              >
                <Bot className="h-4 w-4 text-sky-600" />
                Try Interactive Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card-light rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-slate-900">
              AI WhatsApp Desk
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Answers FAQs, fees, and timings automatically, books real slots, and escalates urgent cases to staff.
            </p>
          </div>

          <div className="glass-card-light rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 border border-sky-200">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-slate-900">
              Doctor-Scoped Schedules
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Individual doctor logins show personal queues, vitals, tooth charts, pet records, and digital prescriptions.
            </p>
          </div>

          <div className="glass-card-light rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Receipt className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-slate-900">
              Instant GST Billing
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Generate itemized bills in 1 click from any consultation, track UPI/Cash dues, and print PDF receipts.
            </p>
          </div>

          <div className="glass-card-light rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 border border-cyan-200">
              <Monitor className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-slate-900">
              Web + Desktop App
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Each clinic gets its own private portal URL and installable Windows Desktop application synced live.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
