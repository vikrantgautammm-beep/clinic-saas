"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calendar,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Monitor,
  Radio,
  Receipt,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import type { ClinicDetail, SessionUser } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { getRenewalDaysRemaining, parseClinicMeta } from "@/lib/clinic-meta";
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
  const isStaff = currentUser.role === "STAFF";
  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: isDoctorOnly ? "My Schedule" : "Appointments", icon: Calendar },
    { id: "patients", label: template.patientPluralLabel, icon: Users },
    { id: "billing", label: isStaff ? "Front Desk Billing" : "Billing", icon: Receipt },
    ...(!isDoctorOnly && !isStaff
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
      </div>

      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isWaMaint =
            item.id === "whatsapp" &&
            Boolean(parseClinicMeta(clinicDetail.workingHoursJson).whatsappMaintenance);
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
              <span className="flex-1 text-left">{item.label}</span>
              {isWaMaint && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-700">
                  Maint.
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

  const isPaused = clinicDetail.setupStatus === "PAUSED";
  const isSuspended = clinicDetail.setupStatus === "SUSPENDED";

  if ((isPaused || isSuspended) && currentUser.role !== "AGENCY_ADMIN") {
    return (
      <div className="clinical-light-mesh flex min-h-screen items-center justify-center p-6 text-slate-900">
        <div className="glass-card-light w-full max-w-lg rounded-3xl p-8 text-center shadow-xl space-y-5">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
              isSuspended
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-amber-200 bg-amber-50 text-amber-600"
            }`}
          >
            {isSuspended ? (
              <ShieldAlert className="h-7 w-7" />
            ) : (
              <AlertTriangle className="h-7 w-7" />
            )}
          </div>

          <div className="space-y-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                isSuspended
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {isSuspended ? "Account Suspended" : "Account Temporarily Paused"}
            </div>
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              {clinicDetail.name}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              {isSuspended ? (
                <>
                  This clinic account has been <strong>suspended</strong> by the software
                  administrator. Access to patient records, scheduling, and billing is
                  currently restricted.
                </>
              ) : (
                <>
                  Your clinic workspace is <strong>temporarily paused</strong> due to pending
                  subscription renewal ({clinicDetail.planTier} Plan). All your patient records,
                  appointments, and billing history remain <strong>100% safe</strong>.
                </>
              )}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-4 text-xs ${
              isSuspended
                ? "border-rose-200 bg-rose-50/60 text-rose-800"
                : "border-amber-200 bg-amber-50/60 text-amber-900"
            }`}
          >
            {isSuspended
              ? "Please contact your software administrator or support team to review and restore your account."
              : "Please clear the pending subscription fee and notify your administrator to reactivate immediate access."}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => refreshActiveClinic()}
              className="rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20 hover:brightness-105"
            >
              {loadingClinic ? "Checking..." : "Check Status Again"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const clinicMeta = parseClinicMeta(clinicDetail.workingHoursJson);
  const daysUntilDue = getRenewalDaysRemaining(clinicMeta.renewalDate);
  const trialDaysLeft = getRenewalDaysRemaining(clinicMeta.trialEndsAt);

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
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/30 bg-slate-900 px-4 py-2.5 text-xs text-white sm:px-6">
            <span className="flex items-center gap-2 font-bold">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
                Agency Admin Mode
              </span>
              <span className="text-slate-200">Inspecting {clinicDetail.name}</span>
              {(clinicDetail.setupStatus === "PAUSED" ||
                clinicDetail.setupStatus === "SUSPENDED") && (
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${
                    clinicDetail.setupStatus === "SUSPENDED"
                      ? "border-rose-400/40 bg-rose-500/25 text-rose-200"
                      : "border-amber-400/40 bg-amber-500/25 text-amber-200"
                  }`}
                >
                  {clinicDetail.setupStatus === "SUSPENDED"
                    ? "SUSPENDED FOR CLINIC USERS"
                    : "PAUSED FOR CLINIC USERS"}
                </span>
              )}
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-3 py-1 text-[11px] font-extrabold text-slate-950 hover:brightness-110"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Agency Master (/admin)
            </Link>
          </div>
        )}

        {clinicDetail.setupStatus === "TRIAL" && (
          <div
            className={`no-print flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs font-bold sm:px-6 ${
              trialDaysLeft !== null && trialDaysLeft <= 0
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-indigo-200 bg-indigo-50 text-indigo-900"
            }`}
          >
            <span>
              {trialDaysLeft === null
                ? "🎁 Free Trial Active — Contact +91 88189 80001 to upgrade to your full plan."
                : trialDaysLeft <= 0
                ? `⏳ Your Free Trial ended on ${clinicMeta.trialEndsAt}. Contact +91 88189 80001 to activate your subscription.`
                : `🎁 Free Trial Active: ${trialDaysLeft} day(s) remaining (Ends ${clinicMeta.trialEndsAt}). Upgrade anytime: +91 88189 80001`}
            </span>
          </div>
        )}

        {clinicMeta.adminNotice && (
          <div className="no-print flex items-center gap-2 border-b border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-900 sm:px-6">
            <Megaphone className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span>{clinicMeta.adminNotice}</span>
          </div>
        )}

        {daysUntilDue !== null && daysUntilDue <= 3 && (
          <div
            className={`no-print flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs font-bold sm:px-6 ${
              daysUntilDue < 0
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-amber-200 bg-amber-50 text-amber-900"
            }`}
          >
            <span className="flex items-center gap-2">
              <AlertTriangle
                className={`h-3.5 w-3.5 shrink-0 ${
                  daysUntilDue < 0 ? "text-rose-600" : "text-amber-600"
                }`}
              />
              {daysUntilDue < 0
                ? `Subscription overdue by ${Math.abs(daysUntilDue)} day(s) (Due: ${clinicMeta.renewalDate}). Please clear payment to avoid account pause.`
                : daysUntilDue === 0
                ? `Subscription renewal is due today (${clinicMeta.renewalDate}). Please renew to keep uninterrupted access.`
                : `Subscription renewal due in ${daysUntilDue} day(s) (${clinicMeta.renewalDate}).`}
            </span>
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
            {!isDoctorOnly && !isStaff && (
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
              hideRevenue={isStaff}
              prefillAppointmentId={prefillAppointmentId}
              onClearPrefill={() => setPrefillAppointmentId(null)}
              onRefresh={() => refreshActiveClinic()}
            />
          )}

          {activeTab === "whatsapp" && !isDoctorOnly && !isStaff && (
            clinicMeta.whatsappMaintenance && currentUser.role !== "AGENCY_ADMIN" ? (
              <div className="mx-auto max-w-2xl py-10">
                <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600">
                    <AlertTriangle className="h-7 w-7" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                    Scheduled Maintenance
                  </div>
                  <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                    WhatsApp AI Studio is Under Maintenance
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Our team at VIKRAFT is currently upgrading and calibrating the WhatsApp AI
                    assistant for better accuracy and reliability. This section will reopen
                    shortly.
                  </p>
                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-600">
                    All other clinic modules —{" "}
                    <span className="font-bold text-slate-800">
                      Appointments, Patients, Doctors &amp; Billing
                    </span>{" "}
                    — continue working normally.
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {clinicMeta.whatsappMaintenance && currentUser.role === "AGENCY_ADMIN" && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        <strong>Maintenance Mode Active:</strong> Clinic users currently see a
                        maintenance notice on this tab. You can still configure and test WhatsApp AI
                        as Agency Admin.
                      </span>
                    </div>
                  </div>
                )}
                <WhatsAppStudioTab
                  clinic={clinicDetail}
                  onRefresh={() => refreshActiveClinic()}
                />
              </div>
            )
          )}

          {activeTab === "setup" && !isDoctorOnly && !isStaff && (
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
