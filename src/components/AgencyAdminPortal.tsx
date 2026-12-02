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
  IndianRupee,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  Monitor,
  PackageCheck,
  Plus,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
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
  const [manageClinic, setManageClinic] = useState<ClinicSummary | null>(null);
  const [showAdminPwdModal, setShowAdminPwdModal] = useState(false);

  const [provisioned, setProvisioned] = useState<ProvisionedResult | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>("ALL");

  // Onboarding form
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

  // Manage clinic API/Plan/Reset state
  const [editPlan, setEditPlan] = useState("PRO");
  const [editFee, setEditFee] = useState("4999");
  const [editPhoneId, setEditPhoneId] = useState("");
  const [editWaToken, setEditWaToken] = useState("");
  const [editGeminiKey, setEditGeminiKey] = useState("");
  const [savingManage, setSavingManage] = useState(false);

  // Admin password change
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");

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

  function openManageModal(c: ClinicSummary) {
    setManageClinic(c);
    setEditPlan(c.planTier || "PRO");
    setEditFee(String(c.monthlyFee || 4999));
    setEditPhoneId(c.agentConfig?.phoneNumberId || "");
    setEditWaToken(c.agentConfig?.whatsappAccessToken || "");
    setEditGeminiKey(c.agentConfig?.geminiApiKey || "");
  }

  async function handleSaveManage(e: React.FormEvent) {
    e.preventDefault();
    if (!manageClinic) return;
    setSavingManage(true);
    try {
      await fetch(`/api/clinics/${manageClinic.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planTier: editPlan,
          monthlyFee: Number(editFee) || 4999,
        }),
      });
      await fetch(`/api/clinics/${manageClinic.id}/agent`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumberId: editPhoneId,
          whatsappAccessToken: editWaToken,
          geminiApiKey: editGeminiKey,
        }),
      });
      setManageClinic(null);
      await refreshClinics();
    } finally {
      setSavingManage(false);
    }
  }

  async function handleResetClinicPassword(c: ClinicSummary) {
    const primaryUser = c.users?.[0];
    if (!primaryUser) {
      alert("No login user found for this clinic.");
      return;
    }
    const next = prompt(`Enter new password for ${primaryUser.email}:`, "doctor123");
    if (!next || next.length < 6) return;
    await fetch(`/api/clinics/${c.id}/users`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: primaryUser.id, newPassword: next }),
    });
    alert(`Password updated for ${primaryUser.email}!`);
  }

  async function handleDeleteClinic(c: ClinicSummary) {
    if (!confirm(`Permanently delete ${c.name} and ALL its patients, bookings & bills?`)) {
      return;
    }
    await fetch(`/api/clinics/${c.id}`, { method: "DELETE" });
    setManageClinic(null);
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

  async function handleChangeAdminPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg("");
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwdMsg(`Error: ${data.error}`);
      return;
    }
    setCurPwd("");
    setNewPwd("");
    setPwdMsg("Password updated!");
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
                Master Control Panel · Client Portals, AI APIs & Subscriptions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block mr-1">
              <div className="text-xs font-bold text-white">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400">{currentUser.email}</div>
            </div>
            <button
              onClick={() => {
                setPwdMsg("");
                setShowAdminPwdModal(true);
              }}
              title="Change Admin Password"
              className="rounded-2xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <Lock className="h-4 w-4" />
            </button>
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Client Portals & Software Distribution
            </h2>
            <p className="text-xs text-slate-400">
              Manage client subscriptions, AI/Meta API keys, and software handover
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
                      onClick={() => openManageModal(c)}
                      title="Configure APIs, Plan & Reset Password"
                      className="rounded-xl border border-white/15 bg-white/[0.06] p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDistributeClinic(c)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:border-cyan-400/50 hover:bg-cyan-400/15"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      Distribute
                    </button>
                    <Link
                      href={`/c/${c.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-cyan-300"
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

      {/* Manage Clinic APIs / Plan / Password / Delete Modal */}
      {manageClinic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  Manage {manageClinic.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Subscription, per-clinic Gemini & Meta WhatsApp API keys
                </p>
              </div>
              <button
                onClick={() => setManageClinic(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveManage} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    Plan Tier
                  </label>
                  <select
                    value={editPlan}
                    onChange={(e) => setEditPlan(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                  >
                    <option value="STARTER">Starter</option>
                    <option value="PRO">Pro</option>
                    <option value="ENTERPRISE">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    Monthly Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={editFee}
                    onChange={(e) => setEditFee(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-cyan-300">
                  Gemini API Key (Clinic-Specific)
                </label>
                <input
                  type="password"
                  value={editGeminiKey}
                  onChange={(e) => setEditGeminiKey(e.target.value)}
                  placeholder="AIza... (optional if set in global .env)"
                  className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Meta WhatsApp Phone Number ID
                </label>
                <input
                  value={editPhoneId}
                  onChange={(e) => setEditPhoneId(e.target.value)}
                  placeholder="From Meta Developer App"
                  className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Meta WhatsApp Permanent Access Token
                </label>
                <input
                  type="password"
                  value={editWaToken}
                  onChange={(e) => setEditWaToken(e.target.value)}
                  placeholder="EAAG..."
                  className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleResetClinicPassword(manageClinic)}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-white/10"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Reset Login
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClinic(manageClinic)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={savingManage}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                >
                  {savingManage ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
            </div>

            <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/10 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-200">
                <Monitor className="h-4 w-4" />
                2. Windows Desktop Software (.exe Installer)
              </div>
              <p className="text-xs text-slate-300">
                Give doctors <code className="text-cyan-200">ClinicFlow OS Setup 1.0.0.exe</code> (in <code className="text-cyan-200">dist-desktop/</code>), or build a dedicated `.exe` locked straight to {distributeClinic.name}:
              </p>
              <code className="block rounded-xl bg-black/60 p-2.5 font-mono text-[11px] text-cyan-300">
                node scripts/build-clinic-exe.mjs --clinic={distributeClinic.slug} --url={origin}
              </code>
            </div>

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
                    const msg = `Namaste! Your *${distributeClinic.name}* Software & AI WhatsApp Assistant is now LIVE 🚀\n\n🔗 *Portal Link:* ${origin}/c/${distributeClinic.slug}\n📧 *Login Email:* ${loginEmail}\n\nInside your software you can:\n• Manage AI WhatsApp Receptionist\n• View & book appointments\n• Create patient/pet records & GST bills`;
                    copyValue("wa", msg);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  {copiedKey === "wa" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "wa" ? "Copied!" : "Copy Message"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/40 p-3 font-sans text-[11px] text-slate-300">
{`Namaste! Your *${distributeClinic.name}* Software & AI WhatsApp Assistant is now LIVE 🚀

🔗 Portal Link: ${origin}/c/${distributeClinic.slug}
📧 Login Email: ${distributeClinic.users?.[0]?.email || distributeClinic.email}`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Change Admin Password Modal */}
      {showAdminPwdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card w-full max-w-md rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">
                Change Agency Admin Password
              </h3>
              <button
                onClick={() => setShowAdminPwdModal(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleChangeAdminPassword} className="space-y-3">
              <input
                type="password"
                required
                value={curPwd}
                onChange={(e) => setCurPwd(e.target.value)}
                placeholder="Current Password"
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              />
              {pwdMsg && (
                <div
                  className={`text-xs font-bold ${
                    pwdMsg.startsWith("Error") ? "text-rose-300" : "text-cyan-300"
                  }`}
                >
                  {pwdMsg}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdminPwdModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-slate-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                >
                  Update Password
                </button>
              </div>
            </form>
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
