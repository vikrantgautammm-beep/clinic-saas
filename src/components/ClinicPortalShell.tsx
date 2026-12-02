"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Bot,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Radio,
  Receipt,
  Settings,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import type { ClinicDetail, SessionUser } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { OverviewTab } from "@/components/OverviewTab";
import { AppointmentsTab } from "@/components/AppointmentsTab";
import { PatientsTab } from "@/components/PatientsTab";
import { BillingTab } from "@/components/BillingTab";
import { WhatsAppStudioTab } from "@/components/WhatsAppStudioTab";
import { ClinicSetupTab } from "@/components/ClinicSetupTab";

interface ClinicPortalShellProps {
  initialClinic: ClinicDetail;
  currentUser: SessionUser;
}

export function ClinicPortalShell({
  initialClinic,
  currentUser,
}: ClinicPortalShellProps) {
  const router = useRouter();
  const [clinicDetail, setClinicDetail] = useState<ClinicDetail>(initialClinic);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [loadingClinic, setLoadingClinic] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefillAppointmentId, setPrefillAppointmentId] = useState<string | null>(
    null
  );
  const [isElectron, setIsElectron] = useState(false);

  const [onlyMyPatients, setOnlyMyPatients] = useState(
    currentUser.role === "DOCTOR" && Boolean(currentUser.doctorId)
  );

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      navigator.userAgent.toLowerCase().includes("electron")
    ) {
      setIsElectron(true);
    }
  }, []);

  const refreshActiveClinic = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingClinic(true);
      try {
        const res = await fetch(`/api/clinics/${clinicDetail.id}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setClinicDetail(data.clinic);
        }
      } finally {
        if (!silent) setLoadingClinic(false);
      }
    },
    [clinicDetail.id]
  );

  // Live Auto-Sync polling every 8 seconds when tab is visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        refreshActiveClinic(true);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [refreshActiveClinic]);

  async function handleUpdateAppointmentStatus(
    appointmentId: string,
    status: string
  ) {
    await fetch(`/api/clinics/${clinicDetail.id}/appointments`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: appointmentId, status }),
    });
    await refreshActiveClinic();
  }

  function handleQuickBillFromAppointment(appointmentId: string) {
    setPrefillAppointmentId(appointmentId);
    setActiveTab("billing");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const template = getPracticeTemplate(clinicDetail.practiceType);
  const doctorFilterId =
    onlyMyPatients && currentUser.doctorId ? currentUser.doctorId : null;

  const isDoctorOnly = currentUser.role === "DOCTOR";
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: isDoctorOnly ? "My Schedule" : "Appointments", icon: Calendar },
    { id: "patients", label: template.patientPluralLabel, icon: Users },
    { id: "billing", label: "Billing", icon: Receipt },
    ...(!isDoctorOnly
      ? [
          { id: "whatsapp", label: "WhatsApp AI", icon: Bot },
          { id: "setup", label: "Team & Setup", icon: Settings },
        ]
      : []),
  ];

  const SidebarContent = (
    <div className="glass-rail flex h-full flex-col text-slate-200">
      <div className="border-b border-white/[0.08] px-4 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
            <Activity className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="font-display truncate text-sm font-semibold tracking-tight text-white">
              {clinicDetail.name}
            </div>
            <div className="text-[10px] font-semibold text-cyan-300/90">
              {template.shortLabel}
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px]">
          <span className="text-slate-400">WhatsApp Bot</span>
          <span
            className={`inline-flex items-center gap-1.5 font-bold ${
              clinicDetail.agentConfig?.isEnabled
                ? "text-cyan-300"
                : "text-slate-400"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                clinicDetail.agentConfig?.isEnabled
                  ? "bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"
                  : "bg-slate-500"
              }`}
            />
            {clinicDetail.agentConfig?.isEnabled ? "Live" : "Paused"}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition ${
                isActive
                  ? "border border-cyan-400/35 bg-gradient-to-r from-cyan-400/20 to-blue-500/20 text-cyan-200 shadow-sm"
                  : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-cyan-300" : ""}`} />
              <span>{item.label}</span>
              {item.id === "whatsapp" &&
                clinicDetail.threads.some((t) => t.status === "HUMAN_HANDOFF") && (
                  <span className="ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    !
                  </span>
                )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.08] p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/15 text-[11px] font-bold text-cyan-200">
            {currentUser.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-white">
              {currentUser.name}
            </div>
            <div className="truncate text-[10px] text-slate-400">
              {currentUser.role.replace("_", " ")}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
          <Monitor className="h-3 w-3 text-cyan-400" />
          {isElectron ? "Windows Desktop OS" : "Cloud Practice Portal"}
        </div>
      </div>
    </div>
  );

  return (
    <div className="obsidian-mesh flex min-h-screen text-slate-100">
      <aside className="no-print hidden w-60 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="w-60">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        {currentUser.role === "AGENCY_ADMIN" && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-xs text-cyan-100 backdrop-blur-md sm:px-6">
            <span className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              Agency Admin Preview — {clinicDetail.name}
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/30 bg-black/30 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-black/50"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Agency Admin
            </Link>
          </div>
        )}

        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#050811]/65 px-4 py-3.5 backdrop-blur-2xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <h1 className="font-display text-lg font-semibold tracking-tight text-white">
                {clinicDetail.name}
              </h1>
              <p className="text-xs text-slate-400">
                {clinicDetail.tagline || template.label}
                {clinicDetail.city ? ` · ${clinicDetail.city}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-bold text-slate-300">
              <Radio className="h-3 w-3 text-cyan-400 animate-pulse" />
              {loadingClinic ? "Syncing..." : "Live Auto-Sync"}
            </span>

            {currentUser.doctorId && (
              <button
                onClick={() => setOnlyMyPatients(!onlyMyPatients)}
                className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-bold transition ${
                  onlyMyPatients
                    ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                }`}
              >
                <Stethoscope className="h-3.5 w-3.5" />
                {onlyMyPatients ? "My Schedule Only" : "Full Clinic View"}
              </button>
            )}

            {!isDoctorOnly && (
              <button
                onClick={() => setActiveTab("whatsapp")}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-400/20"
              >
                <Bot className="h-3.5 w-3.5" />
                WhatsApp Studio
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          {activeTab === "overview" && (
            <OverviewTab
              clinic={clinicDetail}
              currentUser={currentUser}
              doctorFilterId={doctorFilterId}
              onNavigate={setActiveTab}
              onQuickBillFromAppointment={handleQuickBillFromAppointment}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            />
          )}

          {activeTab === "appointments" && (
            <AppointmentsTab
              clinic={clinicDetail}
              doctorFilterId={doctorFilterId}
              onRefresh={() => refreshActiveClinic()}
              onQuickBillFromAppointment={handleQuickBillFromAppointment}
            />
          )}

          {activeTab === "patients" && (
            <PatientsTab
              clinic={clinicDetail}
              onRefresh={() => refreshActiveClinic()}
            />
          )}

          {activeTab === "billing" && (
            <BillingTab
              clinic={clinicDetail}
              prefillAppointmentId={prefillAppointmentId}
              onClearPrefill={() => setPrefillAppointmentId(null)}
              onRefresh={() => refreshActiveClinic()}
            />
          )}

          {activeTab === "whatsapp" && !isDoctorOnly && (
            <WhatsAppStudioTab
              clinic={clinicDetail}
              onRefresh={() => refreshActiveClinic()}
            />
          )}

          {activeTab === "setup" && !isDoctorOnly && (
            <ClinicSetupTab
              clinic={clinicDetail}
              onRefresh={() => refreshActiveClinic()}
            />
          )}
        </main>
      </div>
    </div>
  );
}
