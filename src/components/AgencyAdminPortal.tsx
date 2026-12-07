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
  Globe,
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
  Printer,
  Settings2,
  Share2,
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
import { getClinicBookingLink } from "@/lib/whatsapp-routing";
import { AdminClinicControlModal } from "@/components/AdminClinicControlModal";
import { AdminSiteEditorTab } from "@/components/AdminSiteEditorTab";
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
  const [copiedWaSlug, setCopiedWaSlug] = useState<string | null>(null);
  const [syncingWa, setSyncingWa] = useState(false);
  const [syncWaMsg, setSyncWaMsg] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [adminSection, setAdminSection] = useState<"clinics" | "cms">("clinics");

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
  const [trialOption, setTrialOption] = useState<"ACTIVE" | "TRIAL_7" | "TRIAL_14">("ACTIVE");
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

  // Personalized Demo Link Generator (Admin-only)
  const [showDemoLinkModal, setShowDemoLinkModal] = useState(false);
  const [demoClinicName, setDemoClinicName] = useState("");
  const [demoDoctorName, setDemoDoctorName] = useState("");
  const [demoCity, setDemoCity] = useState("");
  const [copiedDemoUrl, setCopiedDemoUrl] = useState(false);

  function buildPersonalizedDemoUrl() {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://vikraft.clinic";
    const params = new URLSearchParams();
    if (demoClinicName.trim()) params.set("clinic", demoClinicName.trim());
    if (demoDoctorName.trim()) params.set("doctor", demoDoctorName.trim());
    if (demoCity.trim()) params.set("city", demoCity.trim());
    const qs = params.toString();
    return qs ? `${origin}/demo?${qs}` : `${origin}/demo`;
  }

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

  function handlePrintWelcomeKit(c: ClinicSummary) {
    const portalUrl = `${origin}/c/${c.slug}`;
    const loginEmail = c.users?.[0]?.email || c.email;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
      portalUrl
    )}`;
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>VIKRAFT Welcome Kit - ${c.name}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm; }
    * { box-sizing: border-box; }
    html, body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; margin: 0 auto; padding: 0; width: 100%; max-width: 174mm; font-size: 13px; line-height: 1.55; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 20px; }
    .brand { font-size: 24px; font-weight: 800; color: #0284c7; letter-spacing: -0.02em; }
    .sub { font-size: 11px; color: #475569; font-weight: 600; }
    .badge { background: #e0f2fe; color: #0369a1; font-size: 11px; font-weight: 800; padding: 5px 10px; border-radius: 999px; }
    .hero { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 18px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .clinic-title { font-size: 20px; font-weight: 800; margin: 0 0 4px 0; }
    .cred-box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 20px; }
    .row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px dashed #e2e8f0; }
    .row:last-child { border-bottom: none; }
    .label { color: #64748b; font-weight: 600; font-size: 12px; }
    .val { font-family: monospace; font-weight: 700; color: #0f172a; font-size: 12.5px; }
    .steps { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 24px; }
    .steps h4 { margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #0369a1; }
    .steps ol { margin: 0; padding-left: 18px; color: #334155; }
    .steps li { margin-bottom: 6px; }
    .footer { border-top: 1px solid #cbd5e1; padding-top: 14px; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">VIKRAFT</div>
      <div class="sub">Practice Management &amp; Clinical Suite</div>
    </div>
    <span class="badge">CLIENT WELCOME KIT</span>
  </div>

  <div class="hero">
    <div>
      <div style="font-size:11px;font-weight:700;color:#0284c7;text-transform:uppercase;">Live Clinic Workspace</div>
      <h1 class="clinic-title">${c.name}</h1>
      <div class="sub">${c.city || "India"} · ${c.planTier} Plan (${formatCurrency(c.monthlyFee || 4999)}/mo)</div>
    </div>
    <div style="text-align:center;">
      <img src="${qrUrl}" width="110" height="110" style="border:1px solid #cbd5e1;border-radius:8px;padding:4px;background:#fff;" alt="Portal QR" />
      <div style="font-size:10px;color:#64748b;margin-top:3px;">Scan to Open Portal</div>
    </div>
  </div>

  <div class="cred-box">
    <div class="row"><span class="label">Clinic Portal URL</span><span class="val">${portalUrl}</span></div>
    <div class="row"><span class="label">Admin Login Email</span><span class="val">${loginEmail}</span></div>
    <div class="row"><span class="label">Supported Devices</span><span class="val">Web Browser, Mobile &amp; Windows Desktop App</span></div>
  </div>

  <div class="steps">
    <h4>Quick Start Guide (3 Easy Steps)</h4>
    <ol>
      <li><strong>Open Your Portal:</strong> Visit <code>${portalUrl}</code> or scan the QR code above and sign in with your email.</li>
      <li><strong>Manage Team &amp; Services:</strong> Add doctors, clinic services/fees, and staff logins under <em>Team &amp; Setup</em>.</li>
      <li><strong>Daily OPD Flow:</strong> Book 30-sec walk-ins with Token #, write Vitals/Rx, and print 1-page A4 Bill + Rx.</li>
    </ol>
  </div>

  <div class="footer">
    <span><strong>VIKRAFT Support &amp; Renewals:</strong> +91 88189 80001</span>
    <span>Thank you for choosing VIKRAFT</span>
  </div>
</body>
</html>`;

    const printWin = window.open("", "_blank", "width=700,height=950");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => printWin.print(), 350);
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-9999px";
    iframe.style.top = "0";
    iframe.style.width = "650px";
    iframe.style.height = "1000px";
    iframe.style.border = "0";
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1500);
    }, 350);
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

  async function handleToggleWaMaintenance(clinic: ClinicSummary) {
    const meta = parseClinicMeta(clinic.workingHoursJson);
    const nextVal = !Boolean(meta.whatsappMaintenance);
    await fetch(`/api/clinics/${clinic.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workingHoursJson: mergeClinicMeta(clinic.workingHoursJson, {
          whatsappMaintenance: nextVal,
        }),
      }),
    });
    await refreshClinics();
  }

  async function handleSetAllWaMaintenance(maintenance: boolean) {
    setBroadcasting(true);
    try {
      await Promise.all(
        clinics.map((c) =>
          fetch(`/api/clinics/${c.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              workingHoursJson: mergeClinicMeta(c.workingHoursJson, {
                whatsappMaintenance: maintenance,
              }),
            }),
          })
        )
      );
      await refreshClinics();
      setBroadcastStatus(
        maintenance
          ? "WhatsApp AI put under Maintenance for all clinics!"
          : "WhatsApp AI reopened for all clinics!"
      );
    } finally {
      setBroadcasting(false);
    }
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
          setupStatus: trialOption === "ACTIVE" ? "ACTIVE" : "TRIAL",
          trialDays: trialOption === "TRIAL_7" ? 7 : trialOption === "TRIAL_14" ? 14 : 0,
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

  async function handleSyncWaConfigToAll() {
    setSyncingWa(true);
    setSyncWaMsg("");
    try {
      const res = await fetch("/api/admin/sync-whatsapp-config", {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setSyncWaMsg(`Synced ${data.updated} clinics from ${data.sourceClinicName}`);
        await refreshClinics();
        setTimeout(() => setSyncWaMsg(""), 4000);
      }
    } finally {
      setSyncingWa(false);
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
    <div className="min-h-screen bg-[#0B0C12] text-white">
      <header className="sticky top-0 z-30 border-b border-[#2A2D3A] bg-[#0B0C12]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <img src="/vikraft-logo.png" alt="VIKRAFT" className="h-6 w-auto sm:h-7" />
            <span className="rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/20 px-3 py-1 text-xs font-extrabold tracking-wider text-violet-200">
              ADMIN CONSOLE
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block mr-1">
              <div className="text-sm font-bold text-white">{currentUser.name}</div>
              <div className="text-xs text-[#9CA3AF]">{currentUser.email}</div>
            </div>
            <button
              onClick={handleSyncWaConfigToAll}
              disabled={syncingWa}
              title="Copy Dhwani WhatsApp Number, Meta Phone ID, Cloud Token & AI Key to all clinics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-60"
            >
              <Bot className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {syncingWa ? "Syncing..." : syncWaMsg || "Sync WA Keys"}
              </span>
            </button>
            <button
              onClick={() => {
                setCopiedDemoUrl(false);
                setShowDemoLinkModal(true);
              }}
              title="Generate Personalized Demo Link for Prospects"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-2 text-xs font-bold text-violet-200 hover:bg-[#7C3AED]/30"
            >
              <Share2 className="h-3.5 w-3.5 text-[#FF7A3D]" />
              <span className="hidden md:inline">Demo Link</span>
            </button>
            <button
              onClick={() => {
                setPwdMsg("");
                setBroadcastStatus("");
                setSettingsTab("account");
                setShowAdminPwdModal(true);
              }}
              title="Agency Admin Settings"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2 text-xs font-bold text-white hover:border-[#7C3AED]/60"
            >
              <Settings2 className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span className="hidden sm:inline">Settings</span>
            </button>
            <button
              onClick={() => setShowOnboardModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-extrabold text-white shadow-lg shadow-[#7C3AED]/25 hover:bg-[#6D28D9]"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Onboard Clinic</span>
            </button>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="rounded-xl border border-[#2A2D3A] bg-[#171821] p-2 text-[#9CA3AF] hover:border-[#FF7A3D]/60 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Master Command Tabs */}
        <div className="border-t border-white/[0.06] bg-[#0B0C12]/90 px-4 py-2 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAdminSection("clinics")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                adminSection === "clinics"
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Clinics &amp; Revenue ({clinics.length})
            </button>
            <button
              type="button"
              onClick={() => setAdminSection("cms")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                adminSection === "cms"
                  ? "bg-[#FF7A3D] text-white shadow-md shadow-[#FF7A3D]/25"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Website Editor (Live CMS)
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
        {adminSection === "cms" ? (
          <AdminSiteEditorTab />
        ) : (
          <>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span>Agency Monthly Revenue</span>
              <IndianRupee className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
              {formatCurrency(totalMrr, "INR")}
            </div>
            <div className="mt-1 text-xs text-[#FF7A3D]">
              {clinics.length} active client subscription(s)
            </div>
          </div>

          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5">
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

          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5">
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

          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-5">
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
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 border-[#7C3AED]/40 bg-[#7C3AED]/15 p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-violet-200">
                  <ShieldCheck className="h-4 w-4" />
                  Client Portal & AI Bot Ready: {provisioned.clinicName}
                </div>
                <p className="text-xs text-slate-300">
                  Share these dedicated credentials with the doctor/clinic:
                </p>
                <div className="mt-2 flex flex-wrap gap-2.5 font-mono text-xs">
                  <span className="rounded-xl border border-white/10 bg-black/40 px-3 py-1.5 text-violet-200">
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
                      ? "bg-[#7C3AED] text-white"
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
                className="flex flex-col justify-between rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7C3AED]/35 bg-[#7C3AED]/15 text-[#FF7A3D]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {c.name}
                        </h3>
                        <p className="text-xs font-medium text-[#9CA3AF]">
                          {tpl.shortLabel} · {c.city || "India"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-2.5 py-1 text-xs font-bold text-violet-200 tabular-nums">
                        {c.planTier} · {formatCurrency(c.monthlyFee || 4999)}/mo
                      </span>
                      {c.setupStatus === "TRIAL" && (
                        <span className="rounded-lg border border-sky-400/30 bg-sky-500/20 px-2 py-0.5 text-[10px] font-extrabold text-sky-200">
                          {(() => {
                            const meta = parseClinicMeta(c.workingHoursJson);
                            const tDays = getRenewalDaysRemaining(meta.trialEndsAt);
                            if (tDays === null) return "FREE TRIAL";
                            return tDays <= 0 ? "TRIAL EXPIRED" : `TRIAL · ${tDays}d left`;
                          })()}
                        </span>
                      )}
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

                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-3.5 text-center">
                    <div>
                      <div className="text-base font-extrabold tabular-nums text-white">
                        {c._count.doctors}
                      </div>
                      <div className="text-xs font-medium text-[#9CA3AF]">
                        {tpl.practitionerLabel}s
                      </div>
                    </div>
                    <div>
                      <div className="text-base font-extrabold tabular-nums text-white">
                        {c._count.patients}
                      </div>
                      <div className="text-xs font-medium text-[#9CA3AF]">
                        {tpl.patientPluralLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-base font-extrabold tabular-nums text-white">
                        {c._count.appointments}
                      </div>
                      <div className="text-xs font-medium text-[#9CA3AF]">Bookings</div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#9CA3AF]">Portal URL</span>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(portalUrl);
                          setCopiedSlug(c.slug);
                          setTimeout(() => setCopiedSlug(null), 1600);
                        }}
                        className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#FF7A3D] hover:underline"
                      >
                        /c/{c.slug}
                        {copiedSlug === c.slug ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1 font-medium text-[#9CA3AF]">
                        <KeyRound className="h-3.5 w-3.5" />
                        Admin Login
                      </span>
                      <span className="truncate font-mono text-xs text-slate-200">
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
                            <div className="truncate text-[10px] text-violet-200">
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
                    {(c.setupStatus === "PAUSED" ||
                      c.setupStatus === "SUSPENDED" ||
                      c.setupStatus === "TRIAL") && (
                      <button
                        onClick={() => handleSetClinicStatus(c, "ACTIVE")}
                        title="Activate paid clinic access"
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        {c.setupStatus === "TRIAL" ? "Activate Paid" : "Reactivate"}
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
                    {(() => {
                      const isMaint = Boolean(
                        parseClinicMeta(c.workingHoursJson).whatsappMaintenance
                      );
                      return (
                        <button
                          onClick={() => handleToggleWaMaintenance(c)}
                          title={
                            isMaint
                              ? "Reopen WhatsApp AI tab for this clinic"
                              : "Put WhatsApp AI tab under maintenance"
                          }
                          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                            isMaint
                              ? "border-amber-400/40 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30"
                              : "border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-200 hover:bg-[#7C3AED]/25"
                          }`}
                        >
                          <Bot className="h-3.5 w-3.5" />
                          {isMaint ? "WA: Maint." : "WA: Live"}
                        </button>
                      );
                    })()}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openManageModal(c)}
                      title="Configure APIs, Plan & Reset Password"
                      className="rounded-xl border border-white/15 bg-white/[0.06] p-1.5 text-slate-300 hover:border-[#7C3AED]/50 hover:text-violet-200"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(getClinicBookingLink(c.slug));
                        setCopiedWaSlug(c.slug);
                        setTimeout(() => setCopiedWaSlug(null), 1600);
                      }}
                      title="Copy 1-Click Central WhatsApp Bot Booking Link"
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      {copiedWaSlug === c.slug ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedWaSlug === c.slug ? "Copied WA" : "WA Link"}
                    </button>
                    <button
                      onClick={() => setDistributeClinic(c)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1.5 text-xs font-bold text-violet-200 hover:border-[#7C3AED]/50 hover:bg-[#7C3AED]/15"
                    >
                      <PackageCheck className="h-3.5 w-3.5" />
                      Distribute
                    </button>
                    <Link
                      href={`/c/${c.slug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#6D28D9]"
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
          </>
        )}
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
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A3D]">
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

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white">
                  1. Dedicated Web SaaS Portal URL &amp; QR Kit
                </div>
                <button
                  onClick={() => handlePrintWelcomeKit(distributeClinic)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] text-white px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:brightness-110"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save Welcome PDF
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                    `${origin}/c/${distributeClinic.slug}`
                  )}`}
                  alt="Clinic Portal QR"
                  className="h-16 w-16 rounded-xl border border-white/15 bg-white p-1"
                />
                <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2 min-w-[200px]">
                  <code className="truncate font-mono text-xs text-[#FF7A3D]">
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
            </div>

            <div className="rounded-2xl border border-[#7C3AED]/25 bg-cyan-400/10 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
                <Monitor className="h-4 w-4" />
                2. Windows Desktop Software (.exe Installer)
              </div>
              <p className="text-xs text-slate-300">
                Give doctors the VIKRAFT Desktop Setup (in <code className="text-violet-200">dist-desktop/</code>), or build a dedicated `.exe` locked straight to {distributeClinic.name}:
              </p>
              <code className="block rounded-xl bg-black/60 p-2.5 font-mono text-[11px] text-[#FF7A3D]">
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
                    const msg = `Namaste! Your *${distributeClinic.name}* VIKRAFT Software is now LIVE 🚀\n\n🔗 *Portal Link:* ${origin}/c/${distributeClinic.slug}\n📧 *Login Email:* ${loginEmail}\n\nInside your software you can:\n• Manage doctors & appointment schedules\n• Create patient/pet records & prescriptions\n• Generate instant GST bills & receipts`;
                    copyValue("wa", msg);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  {copiedKey === "wa" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedKey === "wa" ? "Copied!" : "Copy Message"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-black/40 p-3 font-sans text-[11px] text-slate-300">
{`Namaste! Your *${distributeClinic.name}* VIKRAFT Software is now LIVE 🚀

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
                  <Settings2 className="h-4 w-4 text-[#FF7A3D]" />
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
                      ? "border border-[#7C3AED]/30 bg-[#7C3AED]/25 text-violet-200"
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
                      pwdMsg.startsWith("Error") ? "text-rose-300" : "text-[#FF7A3D]"
                    }`}
                  >
                    {pwdMsg}
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#7C3AED] text-white px-5 py-2 text-xs font-extrabold text-slate-950"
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

                <div className="mt-4 border-t border-white/10 pt-4 space-y-2">
                  <div className="text-xs font-bold text-white">
                    Global WhatsApp AI Tab Maintenance
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Put the WhatsApp AI tab under maintenance across all clinics, or reopen it anytime:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={broadcasting}
                      onClick={() => handleSetAllWaMaintenance(true)}
                      className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                    >
                      Put WA AI in Maintenance
                    </button>
                    <button
                      type="button"
                      disabled={broadcasting}
                      onClick={() => handleSetAllWaMaintenance(false)}
                      className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      Reopen WA AI for All
                    </button>
                  </div>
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
                    className="rounded-xl bg-[#7C3AED] text-white px-5 py-2 text-xs font-extrabold text-slate-950"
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
                          ? "border-[#7C3AED] bg-cyan-400/20 font-bold text-violet-200"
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

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Account Start Mode (Paid or Free Trial)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "ACTIVE", label: "Active Paid" },
                      { id: "TRIAL_7", label: "7-Day Free Trial" },
                      { id: "TRIAL_14", label: "14-Day Free Trial" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTrialOption(opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        trialOption === opt.id
                          ? "border-[#7C3AED] bg-cyan-400/20 text-violet-200"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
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
                  className="rounded-xl bg-[#7C3AED] text-white px-5 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
                >
                  {creating ? "Provisioning..." : "Create Portal & Credentials"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Personalized Demo Link Modal (Admin Only) */}
      {showDemoLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/15 bg-slate-950 p-6 text-white shadow-2xl">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-200">
                  <Share2 className="h-3 w-3" />
                  Sales Outreach Tool
                </div>
                <h3 className="font-display mt-2 text-xl font-semibold">
                  Send Personalized Demo Link
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Prospect opens the link and sees their own Clinic Name, Doctor Name, A4 Bill + Rx
                  and WhatsApp AI.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoLinkModal(false)}
                className="rounded-xl border border-white/10 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Clinic Name
                </label>
                <input
                  type="text"
                  value={demoClinicName}
                  onChange={(e) => setDemoClinicName(e.target.value)}
                  placeholder="e.g. Verma ENT Clinic"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Doctor Name
                </label>
                <input
                  type="text"
                  value={demoDoctorName}
                  onChange={(e) => setDemoDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Amit Verma"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  City / Address
                </label>
                <input
                  type="text"
                  value={demoCity}
                  onChange={(e) => setDemoCity(e.target.value)}
                  placeholder="e.g. Civil Lines, Raipur"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/40 p-3">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Generated Link Preview
                </div>
                <div className="break-all font-mono text-[11px] text-[#FF7A3D]">
                  {buildPersonalizedDemoUrl()}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(buildPersonalizedDemoUrl());
                  setCopiedDemoUrl(true);
                  setTimeout(() => setCopiedDemoUrl(false), 2500);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-500"
              >
                {copiedDemoUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDemoUrl ? "Copied!" : "Copy Link"}
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Namaste ${demoDoctorName || "Doctor"}, aapke ${demoClinicName || "clinic"} ke liye VIKRAFT clinic software ka live demo ready kiya hai. Yahan dekhein: ${buildPersonalizedDemoUrl()}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Send on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
