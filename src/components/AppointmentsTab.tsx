"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  FileText,
  Plus,
  Receipt,
  Send,
  Sparkles,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import type { Appointment, ClinicDetail } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { TimeSlotInfo } from "@/lib/slots";

interface AppointmentsTabProps {
  clinic: ClinicDetail;
  doctorFilterId: string | null;
  onRefresh: () => Promise<void>;
  onQuickBillFromAppointment: (appointmentId: string) => void;
}

export function AppointmentsTab({
  clinic,
  doctorFilterId,
  onRefresh,
  onQuickBillFromAppointment,
}: AppointmentsTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>(
    doctorFilterId || "ALL"
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create modal & smart slot state
  const [patientId, setPatientId] = useState(clinic.patients[0]?.id || "");
  const [doctorId, setDoctorId] = useState(
    doctorFilterId || clinic.doctors[0]?.id || ""
  );
  const [serviceId, setServiceId] = useState(clinic.services[0]?.id || "");
  const [dateStr, setDateStr] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [slots, setSlots] = useState<TimeSlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotIso, setSelectedSlotIso] = useState("");
  const [forceOverride, setForceOverride] = useState(false);
  const [reason, setReason] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [saving, setSaving] = useState(false);

  // Clinical consultation sheet state
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [prescription, setPrescription] = useState("");
  const [drawerStatus, setDrawerStatus] = useState("SCHEDULED");
  const [vitals, setVitals] = useState({ bp: "", temp: "", spo2: "", weight: "" });
  const [sendingWa, setSendingWa] = useState(false);

  useEffect(() => {
    if (!showCreateModal) return;
    let active = true;
    setLoadingSlots(true);
    const srv = clinic.services.find((s) => s.id === serviceId);
    const dur = srv?.durationMin || 30;
    fetch(
      `/api/clinics/${clinic.id}/slots?date=${dateStr}&doctorId=${doctorId || ""}&durationMin=${dur}`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const list: TimeSlotInfo[] = data.slots || [];
        setSlots(list);
        const firstFree = list.find((s) => s.available);
        setSelectedSlotIso(firstFree?.iso || list[0]?.iso || "");
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [showCreateModal, clinic.id, clinic.services, dateStr, doctorId, serviceId]);

  const filtered = clinic.appointments.filter((a) => {
    const matchStatus = statusFilter === "ALL" ? true : a.status === statusFilter;
    const activeDoc =
      doctorFilterId ||
      (selectedDoctorFilter === "ALL" ? null : selectedDoctorFilter);
    const matchDoctor = activeDoc ? a.doctorId === activeDoc : true;
    return matchStatus && matchDoctor;
  });

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId || !selectedSlotIso) return;
    setSaving(true);
    setBookingError("");
    try {
      const selectedService = clinic.services.find((s) => s.id === serviceId);
      const res = await fetch(`/api/clinics/${clinic.id}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          doctorId: doctorId || null,
          serviceId: serviceId || null,
          scheduledAt: selectedSlotIso,
          durationMin: selectedService?.durationMin || 20,
          source: "WALK_IN",
          reason,
          forceOverride,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Could not book slot");
        return;
      }
      setShowCreateModal(false);
      setReason("");
      setForceOverride(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  }

  function openDrawer(appt: Appointment) {
    setSelectedAppt(appt);
    setClinicalNotes(appt.clinicalNotes || "");
    setPrescription(appt.prescription || "");
    setDrawerStatus(appt.status);
    try {
      const v = JSON.parse(appt.vitalsJson || "{}");
      setVitals({
        bp: v.bp || "",
        temp: v.temp || "",
        spo2: v.spo2 || "",
        weight: v.weight || "",
      });
    } catch {
      setVitals({ bp: "", temp: "", spo2: "", weight: "" });
    }
  }

  async function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAppt) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinic.id}/appointments`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedAppt.id,
          status: drawerStatus,
          clinicalNotes,
          prescription,
          vitalsJson: JSON.stringify(vitals),
        }),
      });
      if (res.ok) {
        setSelectedAppt(null);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStatus(id: string, status: string) {
    await fetch(`/api/clinics/${clinic.id}/appointments`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await onRefresh();
  }

  async function handleDeleteAppointment(id: string) {
    if (!confirm("Delete this appointment permanently?")) return;
    await fetch(`/api/clinics/${clinic.id}/appointments?appointmentId=${id}`, {
      method: "DELETE",
    });
    await onRefresh();
  }

  async function handleSendWhatsAppReminder(appt: Appointment) {
    setSendingWa(true);
    try {
      const msg = `Namaste ${appt.patient.name}! Reminder for your upcoming visit at *${clinic.name}*:\n📅 ${formatDateTime(appt.scheduledAt)}\n👨‍⚕️ ${appt.doctor?.name || template.practitionerLabel}\n📍 ${clinic.address}, ${clinic.city}`;
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinic.id,
          toPhone: appt.patient.phone,
          toName: appt.patient.name,
          body: msg,
          intent: "APPOINTMENT_REMINDER",
        }),
      });
      const data = await res.json();
      if (data.sentVia === "CLOUD_API") {
        showToastMsg(`WhatsApp reminder sent to ${appt.patient.name} via Cloud API!`);
      } else if (data.waMeUrl) {
        window.open(data.waMeUrl, "_blank");
        showToastMsg(`Opened WhatsApp reminder for ${appt.patient.name}`);
      }
    } finally {
      setSendingWa(false);
    }
  }

  async function handleSendPrescriptionWA() {
    if (!selectedAppt) return;
    setSendingWa(true);
    try {
      const msg = `*${clinic.name} — Digital Prescription (Rx)*\nPatient: ${selectedAppt.patient.name}\nDate: ${formatDateTime(selectedAppt.scheduledAt)}\n${selectedAppt.doctor?.name ? `Doctor: ${selectedAppt.doctor.name}\n` : ""}\n*Notes:* ${clinicalNotes || "—"}\n\n*Rx:*\n${prescription || "Follow general care advice"}`;
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinic.id,
          toPhone: selectedAppt.patient.phone,
          toName: selectedAppt.patient.name,
          body: msg,
          intent: "PRESCRIPTION",
        }),
      });
      const data = await res.json();
      if (data.sentVia === "CLOUD_API") {
        showToastMsg("Prescription sent via WhatsApp Cloud API!");
      } else if (data.waMeUrl) {
        window.open(data.waMeUrl, "_blank");
        showToastMsg("Opened WhatsApp with formatted Prescription!");
      }
    } finally {
      setSendingWa(false);
    }
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-2xl border border-cyan-400/40 bg-cyan-400/15 px-4 py-2.5 text-xs font-bold text-cyan-200">
          ✓ {toast}
        </div>
      )}

      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "SCHEDULED", "CHECKED_IN", "COMPLETED", "CANCELLED"].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-2xl px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === st
                    ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950"
                    : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            )
          )}

          {!doctorFilterId && clinic.doctors.length > 1 && (
            <select
              value={selectedDoctorFilter}
              onChange={(e) => setSelectedDoctorFilter(e.target.value)}
              className="glass-input rounded-2xl px-3 py-1.5 text-xs font-semibold"
            >
              <option value="ALL">All {template.practitionerLabel}s</option>
              {clinic.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={() => {
            if (!patientId && clinic.patients[0]) setPatientId(clinic.patients[0].id);
            if (!doctorId && clinic.doctors[0]) setDoctorId(clinic.doctors[0].id);
            if (!serviceId && clinic.services[0]) setServiceId(clinic.services[0].id);
            setBookingError("");
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="h-4 w-4" />
          New Appointment
        </button>
      </div>

      {/* Appointments Table */}
      <div className="glass-card overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.08] bg-white/[0.03] text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Slot & Duration</th>
                <th className="px-5 py-3.5">{template.patientLabel}</th>
                <th className="px-5 py-3.5">{template.practitionerLabel}</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Channel</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-xs text-slate-400">
                    No appointments match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((appt) => (
                  <tr key={appt.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 text-white">
                        <Calendar className="h-4 w-4 text-cyan-400" />
                        <span className="tabular-nums text-xs font-bold">
                          {formatDateTime(appt.scheduledAt)}
                        </span>
                      </div>
                      <span className="ml-6 text-[11px] text-slate-400">
                        {appt.durationMin} mins
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-white">{appt.patient.name}</div>
                      <div className="text-xs text-slate-400">
                        {template.isVet && appt.patient.ownerName
                          ? `${appt.patient.species} · Owner: ${appt.patient.ownerName}`
                          : appt.patient.phone}
                      </div>
                      {appt.reason && (
                        <div className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
                          {appt.reason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-300">
                      {appt.doctor?.name || "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-xs font-bold text-slate-200">
                        {appt.service?.name || "Consultation"}
                      </div>
                      {appt.service && (
                        <div className="tabular-nums text-[11px] text-cyan-300">
                          {formatCurrency(appt.service.price, clinic.currency)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {appt.source === "WHATSAPP_AI" ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/25 bg-cyan-400/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200">
                          <Sparkles className="h-3 w-3" />
                          WhatsApp AI
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                          {appt.source.replace("_", " ")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={appt.status}
                        onChange={(e) => handleQuickStatus(appt.id, e.target.value)}
                        className="glass-input rounded-xl px-2.5 py-1 text-xs font-bold"
                      >
                        <option value="SCHEDULED">Scheduled</option>
                        <option value="CHECKED_IN">Checked In</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="NO_SHOW">No Show</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleSendWhatsAppReminder(appt)}
                          disabled={sendingWa}
                          title="Send WhatsApp Reminder"
                          className="rounded-xl border border-white/15 bg-white/[0.05] p-1.5 text-emerald-300 hover:border-emerald-400/40"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => openDrawer(appt)}
                          className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400/40"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Consult
                        </button>
                        <button
                          onClick={() => onQuickBillFromAppointment(appt.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/30 bg-cyan-400/15 px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-400/25"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Bill
                        </button>
                        <button
                          onClick={() => handleDeleteAppointment(appt.id)}
                          title="Delete Appointment"
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Appointment Modal with Live Free Slot Picker */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  Schedule Appointment (Smart Slot Check)
                </h3>
                <p className="text-xs text-slate-400">
                  Prevents double-booking for the selected {template.practitionerLabel.toLowerCase()}
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {clinic.patients.length === 0 ? (
              <p className="text-sm text-rose-300">
                Please add a {template.patientLabel.toLowerCase()} first.
              </p>
            ) : (
              <form onSubmit={handleCreateAppointment} className="space-y-4">
                {bookingError && (
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    {template.patientLabel}
                  </label>
                  <select
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    required
                  >
                    {clinic.patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.ownerName ? `(Owner: ${p.ownerName})` : ""} · {p.phone}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      {template.practitionerLabel}
                    </label>
                    <select
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {clinic.doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Service
                    </label>
                    <select
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {clinic.services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatCurrency(s.price, clinic.currency)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Date
                    </label>
                    <input
                      type="date"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                      required
                    />
                  </div>
                </div>

                {/* Live Available Slot Grid */}
                <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyan-300">
                      Available Time Slots
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {loadingSlots ? "Checking..." : "Booked slots disabled"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 max-h-44 overflow-y-auto">
                    {slots.map((slot) => {
                      const isPicked = selectedSlotIso === slot.iso;
                      const disabled = !slot.available && !forceOverride;
                      return (
                        <button
                          key={slot.iso}
                          type="button"
                          disabled={disabled}
                          onClick={() => setSelectedSlotIso(slot.iso)}
                          className={`rounded-xl border px-2 py-1.5 font-mono text-[11px] font-bold transition ${
                            isPicked
                              ? "border-cyan-400 bg-cyan-400 text-slate-950"
                              : slot.available
                              ? "border-white/15 bg-white/[0.04] text-slate-200 hover:border-cyan-400/50"
                              : "border-white/5 bg-white/[0.01] text-slate-600 line-through cursor-not-allowed"
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                    <input
                      type="checkbox"
                      checked={forceOverride}
                      onChange={(e) => setForceOverride(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    Walk-In Emergency Override (allow double-booking)
                  </label>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    Chief Complaint / Reason
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for visit..."
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !selectedSlotIso}
                    className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50"
                  >
                    {saving ? "Booking..." : "Confirm Slot"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Slide-over Consultation Sheet */}
      {selectedAppt && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-md">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-white/10 bg-[#090f1e]/95 p-6 text-white shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 text-slate-950">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold">
                    {template.visitNoteTitle}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selectedAppt.patient.name} · {formatDateTime(selectedAppt.scheduledAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAppt(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNotes} className="space-y-5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {template.isVet ? "Pet Vitals & Weight" : "Patient Vitals"}
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">
                      {template.isVet ? "Heart Rate" : "BP (mmHg)"}
                    </label>
                    <input
                      value={vitals.bp}
                      onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                      placeholder={template.isVet ? "110 bpm" : "120/80"}
                      className="glass-input mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">
                      Temp (°F)
                    </label>
                    <input
                      value={vitals.temp}
                      onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                      placeholder="98.6°F"
                      className="glass-input mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">
                      SpO2 (%)
                    </label>
                    <input
                      value={vitals.spo2}
                      onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
                      placeholder="99%"
                      className="glass-input mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400">
                      Weight (kg)
                    </label>
                    <input
                      value={vitals.weight}
                      onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                      placeholder={template.isVet ? "28 kg" : "68 kg"}
                      className="glass-input mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              {template.isDental && (
                <div className="rounded-2xl border border-cyan-400/25 bg-cyan-400/10 p-3">
                  <div className="mb-1.5 text-[11px] font-bold text-cyan-200">
                    Quick FDI Tooth Reference (click to insert)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["#11", "#16", "#21", "#26", "#36", "#46", "#48"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setClinicalNotes((prev) => `${prev ? prev + " " : ""}Tooth ${t}: `)
                        }
                        className="rounded-lg border border-cyan-400/30 bg-black/30 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-200 hover:bg-cyan-400/20"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Visit Status
                </label>
                <select
                  value={drawerStatus}
                  onChange={(e) => setDrawerStatus(e.target.value)}
                  className="glass-input w-full rounded-xl px-3 py-2 text-sm font-semibold"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Clinical Findings & Diagnosis
                </label>
                <textarea
                  rows={4}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder={template.visitNotePlaceholder}
                  className="glass-input w-full rounded-2xl px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Digital Prescription (Rx)
                </label>
                <textarea
                  rows={5}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="1. Tab / Syrup / Dosage&#10;2. Post-visit instructions..."
                  className="glass-input w-full rounded-2xl px-3 py-2.5 font-mono text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedAppt.id;
                      setSelectedAppt(null);
                      onQuickBillFromAppointment(id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/15 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-400/25"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    Bill
                  </button>
                  <button
                    type="button"
                    disabled={sendingWa}
                    onClick={handleSendPrescriptionWA}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-400/15 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-400/25"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Rx on WA
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAppt(null)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-slate-300"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Sheet"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
