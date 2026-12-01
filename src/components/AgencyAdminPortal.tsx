"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Building2,
  Check,
  Copy,
  Download,
  IndianRupee,
  KeyRound,
  LogOut,
  MessageSquare,
  Monitor,
  PackageCheck,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { ClinicSummary, SessionUser } from "@/types/clinic";
import {
  PRACTICE_TEMPLATES,
  getPracticeTemplate,
  type PracticeType,
} from "@/lib/practice-templates";
import { formatCurrency } from "@/lib/utils";

interface AgencyAdminPortalProps {
  initialClinics: ClinicSummary[];
  currentUser: SessionUser;
}

interface ProvisionedResult {
  clinicName: string;
  email: string;
  password: string;
  portalPath: string;
}

export function AgencyAdminPortal({
  initialClinics,
  currentUser,
}: AgencyAdminPortalProps) {
  const router = useRouter();
  const [clinics, setClinics] = useState<ClinicSummary[]>(initialClinics);
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [distributeClinic, setDistributeClinic] = useState<ClinicSummary | null>(
    null
  );
  const [provisioned, setProvisioned] = useState<ProvisionedResult | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>("ALL");

  const [name, setName] = useState("");
  const [practiceType, setPracticeType] = useState<PracticeType>("GENERAL_CLINIC");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [planTier, setPlanTier] = useState("PRO");
  const [monthlyFee, setMonthlyFee] = useState("4999");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("doctor123");

  async function refreshClinics() {
    const res = await fetch("/api/clinics", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setClinics(data.clinics || []);
    }
  }

  async function handleToggleBot(clinic: ClinicSummary) {
    const nextState = !(clinic.agentConfig?.isEnabled ?? true);
    await fetch(`/api/clinics/${clinic.id}/agent`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isEnabled: nextState }),
    });
    await refreshClinics();
  }

  async function handleOnboard(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/clinics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          practiceType,
          city,
          address,
          phone,
          doctorName,
          whatsappNumber: whatsappNumber || phone,
          planTier,
          monthlyFee: Number(monthlyFee) || 4999,
          adminEmail,
          adminPassword,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setShowOnboardModal(false);
        setProvisioned({
          clinicName: data.clinic.name,
          email: data.credentials.email,
          password: data.credentials.password,
          portalPath: data.credentials.portalPath,
        });
        setName("");
        setCity("");
        setAddress("");
        setPhone("");
        setDoctorName("");
        setWhatsappNumber("");
        setAdminEmail("");
        await refreshClinics();
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function copyValue(key: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  const totalMrr = clinics.reduce((sum, c) => sum + (c.monthlyFee || 0), 0);
  const activeBots = clinics.filter((c) => c.agentConfig?.isEnabled).length;
  const totalBookings = clinics.reduce(
    (sum, c) => sum + c._count.appointments,
    0
  );
  const totalPatients = clinics.reduce((sum, c) => sum + c._count.patients, 0);

  const visibleClinics = clinics.filter((c) =>
    filterType === "ALL" ? true : c.practiceType === filterType
  );

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://clinic-saas-zeta-six.vercel.app";

  return (
    <div className="obsidian-mesh min-h-screen text-slate-100">
      {/* Frosted Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#050811]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-semibold tracking-tight text-white">
                  ClinicFlow OS
                </span>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200">
                  AGENCY ADMIN
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Master Control Panel · Client Portals, Distribution & AI Bots
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-bold text-white">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400">{currentUser.email}</div>
            </div>
            <button
              onClick={() => setShowOnboardModal(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Onboard Clinic
            </button>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="rounded-2xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
        {/* KPI Glass Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Agency Monthly Revenue</span>
              <IndianRupee className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {formatCurrency(totalMrr, "INR")}
            </div>
            <div className="mt-1 text-xs text-cyan-300">
              {clinics.length} active client subscription(s)
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>AI WhatsApp Agents Live</span>
              <Bot className="h-4 w-4 text-sky-400" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {activeBots} / {clinics.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              24/7 automated appointment receptionists
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Network Appointments</span>
              <Sparkles className="h-4 w-4 text-blue-400" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {totalBookings}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Total visits scheduled across clinics
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Total Patients & Pets</span>
              <Users className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {totalPatients}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Isolated tenant workspaces
            </div>
          </div>
        </div>

        {/* Provisioned Credentials Banner */}
        {provisioned && (
          <div className="glass-card rounded-3xl border-cyan-400/40 bg-cyan-500/10 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
                  <ShieldCheck className="h-4 w-4" />
                  Client Portal & AI Bot Ready: {provisioned.clinicName}
                </div>
                <p className="text-xs text-slate-300">
                  Share these dedicated credentials with the doctor/clinic:
                </p>
                <div className="mt-2 flex flex-wrap gap-2.5 font-mono text-xs">
                  <span className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-cyan-200">
                    Portal: {origin}{provisioned.portalPath}
                  </span>
                  <span className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-white">
                    Email: {provisioned.email}
                  </span>
                  <span className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-white">
                    Pass: {provisioned.password}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={provisioned.portalPath}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-300"
                >
                  Open Their Portal
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  onClick={() => setProvisioned(null)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Client Portals & Software Distribution
            </h2>
            <p className="text-xs text-slate-400">
              Click &ldquo;Distribute Kit&rdquo; on any clinic to copy WhatsApp handover message or download their Windows Desktop App launcher
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "GENERAL_CLINIC", "DENTAL", "VETERINARY", "PHYSIO", "DERMATOLOGY"].map(
              (pt) => (
                <button
                  key={pt}
                  onClick={() => setFilterType(pt)}
                  className={`rounded-2xl px-3.5 py-1.5 text-xs font-bold transition ${
                    filterType === pt
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950"
                      : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  {pt === "ALL" ? "All Specialties" : getPracticeTemplate(pt).shortLabel}
                </button>
              )
            )}
          </div>
        </div>

        {/* Client Glass Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {visibleClinics.map((c) => {
            const tpl = getPracticeTemplate(c.practiceType);
            const primaryLogin = c.users?.[0]?.email || c.email;
            const portalUrl = `${origin}/c/${c.slug}`;

            return (
              <div
                key={c.id}
                className="glass-card flex flex-col justify-between rounded-3xl p-6 transition hover:border-cyan-400/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/15 text-cyan-300">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-white">
                          {c.name}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {tpl.shortLabel} · {c.city || "India"}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold text-cyan-200 tabular-nums">
                      {c.planTier} · {formatCurrency(c.monthlyFee || 4999)}/mo
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.06] bg-black/30 p-3 text-center">
                    <div>
                      <div className="text-sm font-bold tabular-nums text-white">
                        {c._count.doctors}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {tpl.practitionerLabel}s
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-bold tabular-nums text-white">
                        {c._count.patients}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {tpl.patientPluralLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-bold tabular-nums text-white">
                        {c._count.appointments}
                      </div>
                      <div className="text-[10px] text-slate-400">Bookings</div>
                    </div>
                  </div>

                  {/* Credentials */}
                  <div className="mt-4 space-y-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Portal URL</span>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(portalUrl);
                          setCopiedSlug(c.slug);
                          setTimeout(() => setCopiedSlug(null), 1600);
                        }}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:underline"
                      >
                        /c/{c.slug}
                        {copiedSlug === c.slug ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-slate-400">
                        <KeyRound className="h-3 w-3" />
                        Admin Login
                      </span>
                      <span className="font-mono text-[11px] text-slate-200">
                        {primaryLogin}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                  <button
                    onClick={() => handleToggleBot(c)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      c.agentConfig?.isEnabled
                        ? "border border-cyan-400/30 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25"
                        : "border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10"
                    }`}
                  >
                    <Bot className="h-3.5 w-3.5" />
                    {c.agentConfig?.isEnabled ? "AI Live" : "Paused"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setDistributeClinic(c)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-400/15"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      Distribute Kit
                    </button>
                    <Link
                      href={`/c/${c.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-300"
                    >
                      Enter
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Distribute Software Kit Modal */}
      {distributeClinic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Client Handover & Software Distribution
                </div>
                <h3 className="font-display text-xl font-semibold">
                  {distributeClinic.name}
                </h3>
              </div>
              <button
                onClick={() => setDistributeClinic(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 1. Web SaaS Portal Link */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
              <div className="text-xs font-bold text-white">
                1. Dedicated Web SaaS Portal URL
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
                <code className="truncate font-mono text-xs text-cyan-300">
                  {origin}/c/{distributeClinic.slug}
                </code>
                <button
                  onClick={() =>
                    copyValue("url", `${origin}/c/${distributeClinic.slug}`)
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold hover:bg-cyan-400 hover:text-slate-950"
                >
                  {copiedKey === "url" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "url" ? "Copied" : "Copy URL"}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Doctor can also click &ldquo;Install App&rdquo; in Chrome/Edge on this URL to pin it as a standalone app.
              </p>
            </div>

            {/* 2. Download Windows Desktop App Launcher */}
            <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/10 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
                <Monitor className="h-4 w-4" />
                2. Instant Windows Desktop App Launcher (Zero Install)
              </div>
              <p className="text-xs text-slate-300">
                Download this custom launcher file and send it to {distributeClinic.name}. Double-clicking it on any Windows 10/11 PC opens their portal in a native app window (no browser tabs).
              </p>
              <a
                href={`/api/clinics/${distributeClinic.slug}/launcher`}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow"
              >
                <Download className="h-4 w-4" />
                Download {distributeClinic.slug}-Desktop-App.bat
              </a>
            </div>

            {/* 3. WhatsApp Handover Message */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <MessageSquare className="h-4 w-4 text-emerald-400" />
                  3. Ready-to-Send WhatsApp Onboarding Message
                </span>
                <button
                  onClick={() => {
                    const loginEmail =
                      distributeClinic.users?.[0]?.email || distributeClinic.email;
                    const msg = `Namaste! Your *${distributeClinic.name}* Portal & AI WhatsApp Assistant is now LIVE 🚀\n\n🔗 *Portal Link:* ${origin}/c/${distributeClinic.slug}\n📧 *Login Email:* ${loginEmail}\n\nInside your portal you can:\n• Manage AI WhatsApp Receptionist\n• View & book appointments\n• Create patient/pet records & GST bills\n\n(Tip: Open the link in Chrome/Edge and click "Install App" to use it as a desktop software!)`;
                    copyValue("wa", msg);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  {copiedKey === "wa" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "wa" ? "Copied!" : "Copy Message"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/40 p-3 font-sans text-[11px] text-slate-300">
{`Namaste! Your *${distributeClinic.name}* Portal & AI WhatsApp Assistant is now LIVE 🚀

🔗 Portal Link: ${origin}/c/${distributeClinic.slug}
📧 Login Email: ${distributeClinic.users?.[0]?.email || distributeClinic.email}`}
              </pre>
            </div>

            {/* 4. Electron .exe Build Command */}
            <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-1.5">
              <div className="text-xs font-bold text-slate-200">
                4. Build Branded Windows `.exe` Installer (Optional)
              </div>
              <p className="text-[11px] text-slate-400">
                Run in your local repo to package a standalone `.exe` installer for this clinic:
              </p>
              <code className="block rounded-xl bg-black/60 p-2.5 font-mono text-[11px] text-cyan-300">
                node scripts/build-clinic-exe.mjs --clinic={distributeClinic.slug} --url={origin}
              </code>
            </div>
          </div>
        </div>
      )}

      {/* Provision New Clinic Modal */}
      {showOnboardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  Provision New Clinic Portal & AI Agent
                </h3>
                <p className="text-xs text-slate-400">
                  Creates an isolated portal (`/c/slug`), login credentials, services & AI WhatsApp bot
                </p>
              </div>
              <button
                onClick={() => setShowOnboardModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleOnboard} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Specialty Template
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(Object.keys(PRACTICE_TEMPLATES) as PracticeType[]).map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPracticeType(pt)}
                      className={`rounded-2xl border p-2.5 text-left text-xs transition ${
                        practiceType === pt
                          ? "border-cyan-400 bg-cyan-400/20 font-bold text-cyan-200"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {PRACTICE_TEMPLATES[pt].shortLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Clinic / Hospital Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Apex Dental Care"
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Lead {PRACTICE_TEMPLATES[practiceType].practitionerLabel} Name
                  </label>
                  <input
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="Dr. Siddharth Rao"
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Clinic Login Email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="doctor@apexdental.in"
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Initial Password
                  </label>
                  <input
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    WhatsApp Business Number
                  </label>
                  <input
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98..."
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    City
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Pune / Delhi"
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Address
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Area / Street"
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Plan Tier
                  </label>
                  <select
                    value={planTier}
                    onChange={(e) => setPlanTier(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  >
                    <option value="STARTER">Starter</option>
                    <option value="PRO">Pro</option>
                    <option value="ENTERPRISE">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-300">
                    Monthly Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={monthlyFee}
                    onChange={(e) => setMonthlyFee(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowOnboardModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
                >
                  {creating ? "Provisioning..." : "Create Portal & Credentials"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
