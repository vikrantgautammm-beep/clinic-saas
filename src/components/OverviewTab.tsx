"use client";

import React from "react";
import {
  ArrowUpRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  MessageSquare,
  Plus,
  Receipt,
  Sparkles,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import type { ClinicDetail, SessionUser } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime, formatTime } from "@/lib/utils";

interface OverviewTabProps {
  clinic: ClinicDetail;
  currentUser: SessionUser;
  doctorFilterId: string | null;
  onNavigate: (tab: string) => void;
  onQuickBillFromAppointment: (appointmentId: string) => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: string) => Promise<void>;
}

export function OverviewTab({
  clinic,
  currentUser,
  doctorFilterId,
  onNavigate,
  onQuickBillFromAppointment,
  onUpdateAppointmentStatus,
}: OverviewTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);

  const scopedAppointments = doctorFilterId
    ? clinic.appointments.filter((a) => a.doctorId === doctorFilterId)
    : clinic.appointments;

  const paidRevenue = clinic.invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  const pendingRevenue = clinic.invoices
    .filter((i) => i.status === "PENDING")
    .reduce((sum, i) => sum + i.totalAmount, 0);

  const aiBookedCount = scopedAppointments.filter(
    (a) => a.source === "WHATSAPP_AI"
  ).length;

  const upcomingAppointments = scopedAppointments
    .filter((a) => a.status !== "CANCELLED")
    .slice(0, 6);

  const activeThreads = clinic.threads.slice(0, 4);

  const chartDays = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (5 - idx));
    const dayStr = d.toDateString();
    const dayAppts = scopedAppointments.filter(
      (a) => new Date(a.scheduledAt).toDateString() === dayStr
    );
    const ai = dayAppts.filter((a) => a.source === "WHATSAPP_AI").length;
    const walkin = dayAppts.length - ai;
    return {
      label:
        idx === 5
          ? "Today"
          : idx === 6
          ? "Tmrw"
          : d.toLocaleDateString("en-IN", { weekday: "short" }),
      ai,
      walkin,
      total: dayAppts.length,
    };
  });
  const maxDayTotal = Math.max(3, ...chartDays.map((d) => d.total));

  const greetingName = currentUser.name.split(" ").slice(0, 2).join(" ");

  return (
    <div className="space-y-6">
      {/* Frosted Editorial Hero */}
      <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-cyan-400/15 blur-3xl" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold text-cyan-200">
              <Stethoscope className="h-3.5 w-3.5 text-cyan-300" />
              {doctorFilterId
                ? `Doctor Workspace · ${currentUser.doctor?.specialty || template.practitionerLabel}`
                : `${template.label} Operations`}
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"}, {greetingName}
            </h2>
            <p className="text-xs text-slate-300">
              {scopedAppointments.filter((a) => a.status === "SCHEDULED" || a.status === "CHECKED_IN").length}{" "}
              active visits in queue ·{" "}
              <span className="font-semibold text-cyan-300">
                {clinic.agentConfig?.isEnabled
                  ? `${clinic.agentConfig.agentName} is handling WhatsApp 24/7`
                  : "WhatsApp AI currently paused"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigate("whatsapp")}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-cyan-400/15"
            >
              <Bot className="h-4 w-4 text-cyan-300" />
              Open WhatsApp Phone
            </button>
            <button
              onClick={() => onNavigate("appointments")}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Book Walk-In Slot
            </button>
          </div>
        </div>
      </div>

      {/* KPI Glass Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {doctorFilterId ? "My Appointments" : "Total Appointments"}
            </span>
            <span className="rounded-xl border border-cyan-400/25 bg-cyan-400/15 p-2 text-cyan-300">
              <CalendarCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
            {scopedAppointments.length}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {scopedAppointments.filter((a) => a.status === "CHECKED_IN").length} waiting
            {" · "}
            {scopedAppointments.filter((a) => a.status === "COMPLETED").length} completed
          </p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              AI WhatsApp Bookings
            </span>
            <span className="rounded-xl border border-sky-400/25 bg-sky-400/15 p-2 text-sky-300">
              <Bot className="h-4 w-4" />
            </span>
          </div>
          <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
            {aiBookedCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-cyan-300">
            {scopedAppointments.length > 0
              ? `${Math.round((aiBookedCount / scopedAppointments.length) * 100)}% automated by AI`
              : "Ready for bookings"}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Collected Revenue
            </span>
            <span className="rounded-xl border border-blue-400/25 bg-blue-400/15 p-2 text-blue-300">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
            {formatCurrency(paidRevenue, clinic.currency)}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {formatCurrency(pendingRevenue, clinic.currency)} pending dues
          </p>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {template.patientPluralLabel}
            </span>
            <span className="rounded-xl border border-indigo-400/25 bg-indigo-400/15 p-2 text-indigo-300">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="font-display mt-3 text-3xl font-semibold tabular-nums text-white">
            {clinic.patients.length}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {clinic.doctors.length} active {template.practitionerLabel.toLowerCase()}(s)
          </p>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Timeline Queue (7 cols) */}
        <div className="glass-card lg:col-span-7 rounded-3xl p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Patient Consultation Timeline
              </h3>
              <p className="text-xs text-slate-400">
                Live queue with 1-click check-in, notes & billing
              </p>
            </div>
            <button
              onClick={() => onNavigate("appointments")}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400/40"
            >
              Full Schedule
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingAppointments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-xs text-slate-400">
              No visits queued. Simulate a WhatsApp booking to see it appear live!
            </div>
          ) : (
            <div className="relative space-y-3 before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-px before:bg-white/10">
              {upcomingAppointments.map((appt) => {
                const initials = appt.patient.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={appt.id}
                    className="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 pl-12 transition hover:border-cyan-400/30 hover:bg-white/[0.06]"
                  >
                    <span
                      className={`absolute left-3 top-5 h-3.5 w-3.5 rounded-full border-2 border-[#0a101f] ${
                        appt.status === "COMPLETED"
                          ? "bg-emerald-400"
                          : appt.status === "CHECKED_IN"
                          ? "bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"
                          : "bg-slate-500"
                      }`}
                    />

                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 text-xs font-extrabold text-cyan-200">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-white truncate">
                            {appt.patient.name}
                          </span>
                          {template.isVet && appt.patient.species && (
                            <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                              {appt.patient.species} · {appt.patient.ownerName}
                            </span>
                          )}
                          {appt.source === "WHATSAPP_AI" && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-cyan-400/15 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                              <Sparkles className="h-2.5 w-2.5" />
                              AI
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          <span className="font-mono font-semibold text-cyan-300">
                            {formatTime(appt.scheduledAt)}
                          </span>{" "}
                          · {appt.service?.name || "Consultation"} ·{" "}
                          {appt.doctor?.name || template.practitionerLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {appt.status === "SCHEDULED" && (
                        <button
                          onClick={() => onUpdateAppointmentStatus(appt.id, "CHECKED_IN")}
                          className="rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                        >
                          Check In
                        </button>
                      )}
                      {appt.status === "CHECKED_IN" && (
                        <button
                          onClick={() => onUpdateAppointmentStatus(appt.id, "COMPLETED")}
                          className="inline-flex items-center gap-1 rounded-xl bg-cyan-400 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-300"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Complete
                        </button>
                      )}
                      {appt.status === "COMPLETED" && (
                        <span className="rounded-xl bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                          Done
                        </span>
                      )}
                      <button
                        onClick={() => onQuickBillFromAppointment(appt.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-bold text-cyan-200 hover:bg-cyan-400/15"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        Bill
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: 7-Day Activity Chart + WhatsApp Feed (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Booking Velocity (7-Day)
                </h3>
                <p className="text-[11px] text-slate-400">
                  AI WhatsApp vs Walk-in volume
                </p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-bold">
                <span className="flex items-center gap-1 text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  AI Bot
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Walk-in
                </span>
              </div>
            </div>

            <div className="flex h-36 items-end justify-between gap-2 pt-2">
              {chartDays.map((day, idx) => {
                const aiPct = Math.round((day.ai / maxDayTotal) * 100);
                const walkPct = Math.round((day.walkin / maxDayTotal) * 100);
                return (
                  <div
                    key={idx}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div className="flex h-24 w-full max-w-[28px] flex-col justify-end overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.04]">
                      {day.walkin > 0 && (
                        <div
                          className="w-full bg-blue-500/80 transition-all"
                          style={{ height: `${walkPct}%` }}
                        />
                      )}
                      {day.ai > 0 && (
                        <div
                          className="w-full bg-gradient-to-t from-cyan-500 to-cyan-300 transition-all"
                          style={{ height: `${aiPct}%` }}
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  WhatsApp Conversations
                </h3>
                <p className="text-[11px] text-slate-400">
                  {clinic.agentConfig?.agentName || "AI Receptionist"}
                </p>
              </div>
              <button
                onClick={() => onNavigate("whatsapp")}
                className="text-xs font-bold text-cyan-300 hover:underline"
              >
                Open Inbox →
              </button>
            </div>

            {activeThreads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
                No chats yet. Test your AI bot inside the WhatsApp Studio!
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeThreads.map((t) => {
                  const lastMsg = t.messages[t.messages.length - 1];
                  return (
                    <button
                      key={t.id}
                      onClick={() => onNavigate("whatsapp")}
                      className="w-full rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 text-left transition hover:border-cyan-400/35 hover:bg-cyan-400/10"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <MessageSquare className="h-3.5 w-3.5 text-cyan-400" />
                          {t.contactName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                            t.status === "HUMAN_HANDOFF"
                              ? "bg-rose-500/20 text-rose-300"
                              : "bg-cyan-400/15 text-cyan-200"
                          }`}
                        >
                          {t.status === "HUMAN_HANDOFF" ? "STAFF NEEDED" : "AI LIVE"}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-300">
                        {lastMsg?.body || "Started conversation"}
                      </p>
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(t.lastMessageAt)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
