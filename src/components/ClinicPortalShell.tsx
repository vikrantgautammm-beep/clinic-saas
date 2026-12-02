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
    <div className="glass-rail-light flex h-full flex-col text-slate-800">
      <div className="border-b border-slate-200/80 px-4 py-5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: clinicDetail.brandColor || "#0284c7" }}
          >
            <Activity className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="font-display truncate text-sm font-semibold tracking-tight text-slate-900">
              {clinicDetail.name}
            </div>
            <div className="text-[10px] font-bold text-sky-700">
              {template.shortLabel}
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/90 px-3 py-2 text-[11px]">
          <span className="font-semibold text-slate-500">WhatsApp Bot</span>
          <span
            className={`inline-flex items-center gap-1.5 font-bold ${
              clinicDetail.agentConfig?.isEnabled
                ? "text-emerald-700"
                : "text-slate-500"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                clinicDetail.agentConfig?.isEnabled
                  ? "bg-emerald-500 animate-pulse"
                  : "bg-slate-400"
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
              className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                isActive
                  ? "border border-sky-200 bg-gradient-to-r from-sky-50 to-cyan-50 text-sky-900 shadow-sm"
                  : "border border-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-sky-600" : "text-slate-500"}`} />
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

      <div className="border-t border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[11px] font-extrabold text-sky-800">
            {currentUser.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900">
              {currentUser.name}
            </div>
            <div className="truncate text-[10px] font-semibold text-slate-500">
              {currentUser.role.replace("_", " ")}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
          <Monitor className="h-3 w-3 text-sky-600" />
          {isElectron ? "Windows Desktop OS" : "Cloud Practice Portal"}
        </div>
      </div>
    </div>
  );

  return (
    <div className="clinical-light-mesh flex min-h-screen text-slate-900">
      <aside className="no-print hidden w-60 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="w-60">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/35 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        {currentUser.role === "AGENCY_ADMIN" && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-sky-200 bg-sky-50 px-4 py-2 text-xs text-sky-900 sm:px-6">
            <span className="flex items-center gap-2 font-bold">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
              Agency Admin Preview — {clinicDetail.name}
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-bold text-sky-800 hover:bg-sky-100"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Agency Admin
            </Link>
          </div>
        )}

        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/80 px-4 py-3.5 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div>
              <h1 className="font-display text-lg font-semibold tracking-tight text-slate-900">
                {clinicDetail.name}
              </h1>
              <p className="text-xs text-slate-500">
                {clinicDetail.tagline || template.label}
                {clinicDetail.city ? ` · ${clinicDetail.city}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-600">
              <Radio className="h-3 w-3 text-emerald-600 animate-pulse" />
              {loadingClinic ? "Syncing..." : "Live Auto-Sync"}
            </span>

            {currentUser.doctorId && (
              <button
                onClick={() => setOnlyMyPatients(!onlyMyPatients)}
                className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-bold transition ${
                  onlyMyPatients
                    ? "border-sky-300 bg-sky-50 text-sky-900"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Stethoscope className="h-3.5 w-3.5 text-sky-600" />
                {onlyMyPatients ? "My Schedule Only" : "Full Clinic View"}
              </button>
            )}

            {!isDoctorOnly && (
              <button
                onClick={() => setActiveTab("whatsapp")}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <Bot className="h-3.5 w-3.5 text-emerald-600" />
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
