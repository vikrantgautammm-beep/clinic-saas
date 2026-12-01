import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  KeyRound,
  Monitor,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";
import { getPracticeTemplate } from "@/lib/practice-templates";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let dbError: string | null = null;
  let session = null;
  let clinics: Array<{
    id: string;
    name: string;
    slug: string;
    practiceType: string;
    city: string;
    brandColor: string;
    agentConfig: { isEnabled: boolean; agentName: string } | null;
    _count: { doctors: number; patients: number; appointments: number };
  }> = [];

  try {
    await ensureDatabaseSeeded();
    session = await getCurrentSession();
    clinics = await prisma.clinic.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        agentConfig: { select: { isEnabled: true, agentName: true } },
        _count: { select: { doctors: true, patients: true, appointments: true } },
      },
    });
  } catch (err) {
    dbError = err instanceof Error ? err.message : "Database connection failed";
  }

  return (
    <div className="obsidian-mesh min-h-screen text-slate-100">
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
                Practice Operating System & AI Agents
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session ? (
              <Link
                href={
                  session.role === "AGENCY_ADMIN"
                    ? "/admin"
                    : session.clinic?.slug
                    ? `/c/${session.clinic.slug}`
                    : "/login"
                }
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                Continue as {session.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-cyan-400/15"
              >
                <KeyRound className="h-3.5 w-3.5 text-cyan-300" />
                Portal Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {dbError ? (
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
          <div className="glass-card rounded-3xl border-amber-400/35 p-7 space-y-4">
            <div className="flex items-center gap-3 text-amber-300">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h1 className="font-display text-2xl font-semibold text-white">
                Database Connection Required on Vercel
              </h1>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              Your Vercel deployment is live, but it cannot reach Supabase PostgreSQL yet. Add your Supabase connection string in{" "}
              <strong className="text-white">Vercel → Project Settings → Environment Variables</strong>:
            </p>
            <div className="rounded-2xl border border-white/10 bg-black/50 p-4 font-mono text-xs text-cyan-200 space-y-1.5">
              <div>DATABASE_URL = postgresql://postgres.[ref]:[password]@aws-0-...pooler.supabase.com:6543/postgres?pgbouncer=true</div>
              <div>AUTH_SECRET = clinicflow_prod_secret_2026</div>
            </div>
            <p className="text-xs text-slate-400">
              Technical detail: <code className="text-amber-200">{dbError}</code>
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="relative overflow-hidden border-b border-white/[0.06] py-16 sm:py-24">
            <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-30" />
            <div className="mx-auto max-w-7xl px-4 sm:px-8 relative z-10">
              <div className="max-w-3xl space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  Boutique Multi-Tenant SaaS + Windows Desktop Suite
                </div>
                <h1 className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06]">
                  Your Agency Command.{" "}
                  <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                    Private Portals
                  </span>{" "}
                  for Every Doctor.
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-slate-300">
                  Provision AI WhatsApp receptionists, manage subscriptions, and launch dedicated clinical workspaces for physicians, dental studios, and veterinary hospitals—from one Obsidian glass command center.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:brightness-110"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Open Agency Admin Panel
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition hover:border-cyan-400/40 hover:bg-white/[0.09]"
                  >
                    <Stethoscope className="h-4 w-4 text-cyan-300" />
                    Doctor / Clinic Login
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-white">
                  Dedicated Practice Portals
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Each clinic runs in its own isolated portal with role-scoped doctor access
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-300 backdrop-blur-md">
                <Monitor className="h-3.5 w-3.5 text-cyan-400" />
                Windows Desktop Ready
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {clinics.map((c) => {
                const tpl = getPracticeTemplate(c.practiceType);
                return (
                  <div
                    key={c.id}
                    className="glass-card flex flex-col justify-between rounded-3xl p-6 transition duration-200 hover:border-cyan-400/40"
                  >
                    <div>
                      <div className="flex items-start justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/15 text-cyan-300">
                          <Building2 className="h-6 w-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold text-cyan-200">
                          <Bot className="h-3 w-3" />
                          {c.agentConfig?.isEnabled ? "AI Live" : "Paused"}
                        </span>
                      </div>

                      <h3 className="font-display mt-5 text-xl font-semibold text-white">
                        {c.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {tpl.label} · {c.city}
                      </p>

                      <div className="mt-5 flex items-center gap-4 text-xs text-slate-300">
                        <span>
                          <strong className="font-bold text-white tabular-nums">
                            {c._count.doctors}
                          </strong>{" "}
                          {tpl.practitionerLabel}s
                        </span>
                        <span>
                          <strong className="font-bold text-white tabular-nums">
                            {c._count.patients}
                          </strong>{" "}
                          {tpl.patientPluralLabel}
                        </span>
                        <span>
                          <strong className="font-bold text-white tabular-nums">
                            {c._count.appointments}
                          </strong>{" "}
                          Visits
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                      <code className="font-mono text-[11px] text-cyan-300/80">
                        /c/{c.slug}
                      </code>
                      <Link
                        href={`/c/${c.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-bold text-white transition hover:border-cyan-400/60 hover:bg-cyan-400 hover:text-slate-950"
                      >
                        Open Portal
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
