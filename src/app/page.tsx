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
    <div className="obsidian-mesh min-h-screen text-slate-100">
      {/* Clean Public Header — Zero Tenant Leakage, Zero Admin Links */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050811]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/25">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-white">
                ClinicFlow OS
              </div>
              <div className="text-[11px] font-medium text-cyan-300/90">
                AI Reception & Practice Suite
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={workspaceHref}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {session ? `Open ${session.name.split(" ")[0]}'s Portal` : "Clinic Sign In"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.06] py-16 sm:py-24">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="mx-auto max-w-7xl px-4 sm:px-8 relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Built for Doctors, Dentists, Vets & Specialty Clinics
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06]">
              Dedicated Practice Software &{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                24/7 AI WhatsApp
              </span>{" "}
              Reception.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-300">
              Every clinic receives a private, isolated workspace and desktop app—automated WhatsApp appointment booking, doctor-scoped schedules, patient/pet CRM, and instant GST billing.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={workspaceHref}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:brightness-110"
              >
                <Stethoscope className="h-4 w-4" />
                {session ? "Go to My Workspace" : "Doctor / Clinic Sign In"}
              </Link>
              <Link
                href="/login?demo=1"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:border-cyan-400/40 hover:bg-white/[0.09]"
              >
                <Bot className="h-4 w-4 text-cyan-300" />
                Try Interactive Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/15 text-cyan-300">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-white">
              AI WhatsApp Desk
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Answers FAQs, fees, and timings automatically, books real slots, and escalates urgent cases to staff.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-400/15 text-sky-300">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-white">
              Doctor-Scoped Schedules
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Individual doctor logins show personal queues, vitals, tooth charts, pet records, and digital prescriptions.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-400/15 text-blue-300">
              <Receipt className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-white">
              Instant GST Billing
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Generate itemized bills in 1 click from any consultation, track UPI/Cash dues, and print PDF receipts.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-400/15 text-indigo-300">
              <Monitor className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-lg font-semibold text-white">
              Web + Desktop App
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Each clinic gets its own private portal URL and installable Windows Desktop application synced live.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
