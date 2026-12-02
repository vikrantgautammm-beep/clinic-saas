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
  Megaphone,
  MessageSquare,
  Monitor,
  PackageCheck,
  PauseCircle,
  PlayCircle,
  Plus,
  Settings2,
  ShieldAlert,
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
import { AdminClinicControlModal } from "@/components/AdminClinicControlModal";
import {
  getRenewalDaysRemaining,
  mergeClinicMeta,
  parseClinicMeta,
} from "@/lib/clinic-meta";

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

  // Admin Settings Modal (Account & Password, Broadcast Notice, Defaults)
  const [settingsTab, setSettingsTab] = useState<"account" | "broadcast" | "defaults">("account");
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastText, setBroadcastText] = useState("");
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastStatus, setBroadcastStatus] = useState("");

  async function refreshClinics() {
    const res = await fetch("/api/clinics", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setClinics(data.clinics || []);
    }
  }

  async function handleBroadcastNotice(text: string) {
    setBroadcasting(true);
    try {
      await Promise.all(
        clinics.map((c) =>
          fetch(`/api/clinics/${c.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workingHoursJson: mergeClinicMeta(c.workingHoursJson, {
                adminNotice: text,
              }),
            }),
          })
        )
      );
      await refreshClinics();
      setBroadcastStatus(text ? "Notice sent to all clinics!" : "All notices cleared!");
      setShowBroadcastModal(false);
    } finally {
      setBroadcasting(false);
    }
  }

  async function handleSetClinicStatus(
    clinic: ClinicSummary,
    nextStatus: "ACTIVE" | "PAUSED" | "SUSPENDED"
  ) {
    await fetch(`/api/clinics/${clinic.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ setupStatus: nextStatus }),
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
                setBroadcastStatus("");
                setSettingsTab("account");
                setShowAdminPwdModal(true);
              }}
              title="Agency Admin Settings"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/15"
            >
              <Settings2 className="h-3.5 w-3.5 text-cyan-300" />
              <span>Settings</span>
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
              <span>Active Clinic Portals</span>
              <Bot className="h-4 w-4 text-sky-400" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {activeBots} / {clinics.length}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Live practice management workspaces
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
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold text-cyan-200 tabular-nums">
                        {c.planTier} · {formatCurrency(c.monthlyFee || 4999)}/mo
                      </span>
                      {c.setupStatus === "PAUSED" && (
                        <span className="rounded-lg border border-amber-400/30 bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold text-amber-300">
                          PAUSED (FEES)
                        </span>
                      )}
                      {c.setupStatus === "SUSPENDED" && (
                        <span className="rounded-lg border border-rose-500/30 bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-300">
                          SUSPENDED
                        </span>
                      )}
                    </div>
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
                    {(() => {
                      const meta = parseClinicMeta(c.workingHoursJson);
                      const days = getRenewalDaysRemaining(meta.renewalDate);
                      if (!meta.renewalDate && !meta.adminNotice) return null;
                      return (
                        <div className="mt-1.5 space-y-1 border-t border-white/[0.06] pt-2">
                          {meta.renewalDate && (
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-400">Next Due</span>
                              <span
                                className={`font-bold ${
                                  days !== null && days <= 3
                                    ? "text-amber-300"
                                    : "text-emerald-300"
                                }`}
                              >
                                {meta.renewalDate}
                                {days !== null && days <= 3
                                  ? days < 0
                                    ? ` (${Math.abs(days)}d overdue)`
                                    : days === 0
                                    ? " (Due today)"
                                    : ` (${days}d left)`
                                  : ""}
                              </span>
                            </div>
                          )}
                          {meta.adminNotice && (
                            <div className="truncate text-[10px] text-cyan-200">
                              📢 {meta.adminNotice}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(c.setupStatus === "PAUSED" || c.setupStatus === "SUSPENDED") && (
                      <button
                        onClick={() => handleSetClinicStatus(c, "ACTIVE")}
                        title="Reactivate clinic access"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Reactivate
                      </button>
                    )}
                    {c.setupStatus !== "PAUSED" && (
                      <button
                        onClick={() => handleSetClinicStatus(c, "PAUSED")}
                        title="Temporarily pause clinic (e.g. pending fees)"
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                      >
                        <PauseCircle className="h-3.5 w-3.5" />
                        Pause
                      </button>
                    )}
                    {c.setupStatus !== "SUSPENDED" && (
                      <button
                        onClick={() => handleSetClinicStatus(c, "SUSPENDED")}
                        title="Suspend clinic account"
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/15 px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    )}
                  </div>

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

      {/* Full Clinic Control Modal (Clinic, Doctors, Services, Users, Patients & Appts) */}
      {manageClinic && (
        <AdminClinicControlModal
          clinicSummary={manageClinic}
          onClose={() => setManageClinic(null)}
          onRefreshList={refreshClinics}
          onDeleteClinic={handleDeleteClinic}
        />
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
                  3. Ready-to-Send Client Onboarding Message
                </span>
                <button
                  onClick={() => {
                    const loginEmail =
                      distributeClinic.users?.[0]?.email || distributeClinic.email;
                    const msg = `Namaste! Your *${distributeClinic.name}* ClinicFlow Software is now LIVE 🚀\n\n🔗 *Portal Link:* ${origin}/c/${distributeClinic.slug}\n📧 *Login Email:* ${loginEmail}\n\nInside your software you can:\n• Manage doctors & appointment schedules\n• Create patient/pet records & prescriptions\n• Generate instant GST bills & receipts`;
                    copyValue("wa", msg);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  {copiedKey === "wa" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "wa" ? "Copied!" : "Copy Message"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/40 p-3 font-sans text-[11px] text-slate-300">
{`Namaste! Your *${distributeClinic.name}* ClinicFlow Software is now LIVE 🚀

🔗 Portal Link: ${origin}/c/${distributeClinic.slug}
📧 Login Email: ${distributeClinic.users?.[0]?.email || distributeClinic.email}`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Unified Agency Admin Settings Modal */}
      {(showAdminPwdModal || showBroadcastModal) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card w-full max-w-lg rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display flex items-center gap-2 text-lg font-semibold">
                  <Settings2 className="h-4 w-4 text-cyan-300" />
                  Agency Admin Settings
                </h3>
                <p className="text-[11px] text-slate-400">
                  Manage admin password, broadcast notices &amp; default clinic plan
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAdminPwdModal(false);
                  setShowBroadcastModal(false);
                }}
                className="rounded-xl p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "account", label: "Admin Password" },
                  { id: "broadcast", label: "Broadcast Notice" },
                  { id: "defaults", label: "Default Plan & Fee" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSettingsTab(t.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    settingsTab === t.id
                      ? "border border-cyan-400/30 bg-cyan-500/20 text-cyan-200"
                      : "border border-white/10 bg-white/5 text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {settingsTab === "account" && (
              <form onSubmit={handleChangeAdminPassword} className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-300">
                  Signed in as <strong className="text-white">{currentUser.email}</strong>
                </div>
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
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            )}

            {settingsTab === "broadcast" && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Appears at the top of every clinic&apos;s portal ({clinics.length} clinic(s)).
                </p>
                <textarea
                  rows={3}
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="e.g. New Rx + Bill 1-page print is now live! / Maintenance tonight at 11 PM."
                  className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                />
                {broadcastStatus && (
                  <div className="text-xs font-bold text-emerald-300">
                    ✓ {broadcastStatus}
                  </div>
                )}
                <div className="flex flex-wrap justify-between gap-2">
                  <button
                    type="button"
                    disabled={broadcasting}
                    onClick={() => handleBroadcastNotice("")}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                  >
                    Clear All Notices
                  </button>
                  <button
                    type="button"
                    disabled={broadcasting || !broadcastText.trim()}
                    onClick={() => handleBroadcastNotice(broadcastText)}
                    className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50"
                  >
                    {broadcasting ? "Sending..." : "Send to All Clinics"}
                  </button>
                </div>
              </div>
            )}

            {settingsTab === "defaults" && (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Set default subscription tier &amp; fee prefilled when onboarding a new clinic:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Default Plan
                    </label>
                    <select
                      value={planTier}
                      onChange={(e) => setPlanTier(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="STARTER" className="bg-slate-900">STARTER</option>
                      <option value="PRO" className="bg-slate-900">PRO</option>
                      <option value="ENTERPRISE" className="bg-slate-900">ENTERPRISE</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Default Monthly Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={monthlyFee}
                      onChange={(e) => setMonthlyFee(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminPwdModal(false);
                      setShowBroadcastModal(false);
                    }}
                    className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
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
                    Secondary / Clinic Phone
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
