"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Calendar,
  CheckCircle2,
  FileText,
  Plus,
  Printer,
  Receipt,
  Search,
  Stethoscope,
  Trash2,
  UserPlus,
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
  const [dateScope, setDateScope] = useState<"TODAY" | "UPCOMING" | "ALL">("TODAY");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>(
    doctorFilterId || "ALL"
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [walkInMode, setWalkInMode] = useState<"existing" | "new">(
    clinic.patients.length > 0 ? "existing" : "new"
  );
  const [patientSearch, setPatientSearch] = useState("");
  const [newPatName, setNewPatName] = useState("");
  const [newPatPhone, setNewPatPhone] = useState("");
  const [newPatAge, setNewPatAge] = useState("");

  const [patientId, setPatientId] = useState(clinic.patients[0]?.id || "");
  const [doctorId, setDoctorId] = useState(
    doctorFilterId || clinic.doctors[0]?.id || ""
  );
  const [serviceId, setServiceId] = useState(clinic.services[0]?.id || "");
  const [dateStr, setDateStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [slots, setSlots] = useState<TimeSlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlotIso, setSelectedSlotIso] = useState("");
  const [forceOverride, setForceOverride] = useState(true);
  const [reason, setReason] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [saving, setSaving] = useState(false);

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
    const tzOffset = new Date().getTimezoneOffset();
    fetch(
      `/api/clinics/${clinic.id}/slots?date=${dateStr}&doctorId=${doctorId || ""}&durationMin=${dur}&tzOffset=${tzOffset}`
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

  const todayLocalKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  const toLocalDateKey = (iso: string) => {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // Compute daily token numbers (#1, #2, ...) chronologically per date
  const tokenMap = new Map<string, number>();
  const dayCounters = new Map<string, number>();
  [...clinic.appointments]
    .filter((a) => a.status !== "CANCELLED")
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .forEach((a) => {
      const k = toLocalDateKey(a.scheduledAt);
      const nextNum = (dayCounters.get(k) || 0) + 1;
      dayCounters.set(k, nextNum);
      tokenMap.set(a.id, nextNum);
    });

  const filtered = clinic.appointments.filter((a) => {
    const apptDay = toLocalDateKey(a.scheduledAt);
    const matchScope =
      dateScope === "TODAY"
        ? apptDay === todayLocalKey
        : dateScope === "UPCOMING"
        ? apptDay >= todayLocalKey
        : true;
    const matchStatus = statusFilter === "ALL" ? true : a.status === statusFilter;
    const activeDoc =
      doctorFilterId ||
      (selectedDoctorFilter === "ALL" ? null : selectedDoctorFilter);
    const matchDoctor = activeDoc ? a.doctorId === activeDoc : true;
    return matchScope && matchStatus && matchDoctor;
  });

  const matchingPatients = clinic.patients.filter((p) => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return true;
  return (
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      (p.ownerName || "").toLowerCase().includes(q)
    );
  });

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlotIso) {
      setBookingError("Please select an available time slot first.");
      return;
    }
    setSaving(true);
    setBookingError("");
    try {
      let targetPatientId = patientId;
      if (walkInMode === "new") {
        if (!newPatName.trim() || !newPatPhone.trim()) {
          setBookingError("Please enter patient name and phone number.");
          return;
        }
        const patRes = await fetch(`/api/clinics/${clinic.id}/patients`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: newPatName.trim(),
            phone: newPatPhone.trim(),
            age: newPatAge.trim(),
          }),
        });
        const patData = await patRes.json();
        if (!patRes.ok || !patData.patient?.id) {
          setBookingError(patData.error || "Could not create patient");
          return;
        }
        targetPatientId = patData.patient.id;
      }

      if (!targetPatientId) {
        setBookingError("Please select or add a patient.");
        return;
      }

      const selectedService = clinic.services.find((s) => s.id === serviceId);
      const res = await fetch(`/api/clinics/${clinic.id}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: targetPatientId,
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
      setNewPatName("");
      setNewPatPhone("");
      setNewPatAge("");
      setPatientSearch("");
      showToastMsg("Appointment booked!");
      await onRefresh();
    } catch {
      setBookingError("Network error while booking appointment. Please try again.");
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

  async function handleSend15MinLeaveAlert(appt: Appointment) {
    setSendingWa(true);
    try {
      const timeStr = new Date(appt.scheduledAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const msg = `Namaste ${appt.patient.name} ji! ${clinic.name} me ${appt.doctor?.name || template.practitionerLabel} ke saath aapka appointment lagbhag 15 minute me (${timeStr}) hai. Kripya ab ghar se nikal sakte hain.`;
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinic.id,
          toPhone: appt.patient.phone,
          toName: appt.patient.name,
          body: msg,
          intent: "APPOINTMENT_REMINDER_15M",
        }),
      });
      const data = await res.json();

      let existingMeta: Record<string, unknown> = {};
      try {
        existingMeta = JSON.parse(appt.vitalsJson || "{}");
      } catch {
        existingMeta = {};
      }
      await fetch(`/api/clinics/${clinic.id}/appointments`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: appt.id,
          vitalsJson: JSON.stringify({
            ...existingMeta,
            reminderSentAt: new Date().toISOString(),
          }),
        }),
      });
      await onRefresh();

      if (data.sentVia === "CLOUD_API") {
        showToastMsg(`15-min leave-home alert sent to ${appt.patient.name} on WhatsApp!`);
      } else if (data.waMeUrl) {
        window.open(data.waMeUrl, "_blank");
        showToastMsg(`Opened 15-min WhatsApp alert for ${appt.patient.name}`);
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

  function handlePrintPrescription(targetAppt?: Appointment) {
    const appt = targetAppt || selectedAppt;
    if (!appt) return;
    let activeVitals = vitals;
    if (targetAppt) {
      try {
        const parsed = JSON.parse(targetAppt.vitalsJson || "{}");
        activeVitals = {
          bp: parsed.bp || "",
          temp: parsed.temp || "",
          spo2: parsed.spo2 || "",
          weight: parsed.weight || "",
        };
      } catch {
        activeVitals = { bp: "", temp: "", spo2: "", weight: "" };
      }
    }
    const activeNotes = targetAppt ? targetAppt.clinicalNotes || "" : clinicalNotes;
    const activeRx = targetAppt ? targetAppt.prescription || "" : prescription;

    const matchedInv =
      clinic.invoices.find((i) => i.appointmentId === appt.id) ||
      clinic.invoices.find((i) => i.patientId === appt.patientId) ||
      null;

    let billHtml = "";
    if (matchedInv) {
      let invItems: Array<{ name: string; qty: number; unitPrice: number; total: number }> = [];
      try {
        invItems = JSON.parse(matchedInv.itemsJson || "[]");
      } catch {
        invItems = [];
      }
      const rows = invItems
        .map(
          (it, idx) => `
          <tr>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;color:#64748b;">${idx + 1}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;">${it.name}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:right;">${it.qty}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${formatCurrency(it.total, clinic.currency)}</td>
          </tr>`
        )
        .join("");
      billHtml = `
        <div style="margin-top:10px;border-top:1.5px solid #0f172a;padding-top:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:11.5px;">
            <strong>Bill / Receipt (${matchedInv.invoiceNumber})</strong>
            <span style="font-weight:800;color:#047857;">${matchedInv.status} (${matchedInv.paymentMethod})</span>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11.5px;table-layout:fixed;">
            <thead>
              <tr style="background:#f1f5f9;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">
                <th style="width:28px;padding:4px 6px;text-align:left;">#</th>
                <th style="padding:4px 6px;text-align:left;">Description</th>
                <th style="width:44px;padding:4px 6px;text-align:right;">Qty</th>
                <th style="width:88px;padding:4px 6px;text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="text-align:right;font-size:13px;font-weight:800;margin-top:6px;">
            Grand Total: ${formatCurrency(matchedInv.totalAmount, clinic.currency)}
          </div>
        </div>`;
    } else if (appt.service) {
      billHtml = `
        <div style="margin-top:10px;border-top:1.5px solid #0f172a;padding-top:8px;display:flex;justify-content:space-between;font-size:12px;">
          <span><strong>Service:</strong> ${appt.service.name}</span>
          <span><strong>Fee:</strong> ${formatCurrency(appt.service.price, clinic.currency)}</span>
        </div>`;
    }

    const locationLine = [clinic.address, clinic.city].filter(Boolean).join(", ");
    const contactLine = [clinic.phone, clinic.email].filter(Boolean).join(" · ");
    const vitalsList = [
      activeVitals.bp ? `BP: ${activeVitals.bp}` : "",
      activeVitals.temp ? `Temp: ${activeVitals.temp}` : "",
      activeVitals.spo2 ? `SpO2: ${activeVitals.spo2}` : "",
      activeVitals.weight ? `Weight: ${activeVitals.weight}` : "",
    ].filter(Boolean);

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Rx - ${appt.patient.name} - ${clinic.name}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    html, body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; margin: 0 auto; padding: 0; width: 100%; max-width: 190mm; font-size: 12px; line-height: 1.45; }
    .a4-sheet { width: 100%; min-height: 274mm; display: flex; flex-direction: column; justify-content: space-between; page-break-inside: avoid; }
    @media print {
      html, body { width: 190mm; height: 276mm; overflow: hidden; }
      .a4-sheet { height: 276mm; max-height: 276mm; overflow: hidden; }
    }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 10px; }
    .clinic-name { font-size: 20px; font-weight: 800; margin: 0 0 2px 0; }
    .muted { color: #475569; font-size: 11px; }
    .doc-box { text-align: right; }
    .doc-name { font-size: 14px; font-weight: 800; color: #0369a1; }
    .patient-bar { display: flex; justify-content: space-between; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; background: #f8fafc; margin-bottom: 10px; }
    .vitals { display: flex; flex-wrap: wrap; gap: 10px; padding: 6px 10px; border: 1px dashed #94a3b8; border-radius: 6px; margin-bottom: 10px; font-size: 11.5px; font-weight: 600; }
    .section-title { font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; margin-bottom: 4px; }
    .notes { margin-bottom: 10px; white-space: pre-wrap; color: #1e293b; font-size: 12px; }
    .rx-symbol { font-size: 22px; font-weight: 800; color: #0369a1; margin-bottom: 4px; line-height: 1; }
    .rx-body { white-space: pre-wrap; font-size: 12.5px; line-height: 1.55; min-height: 95px; border-left: 3px solid #0284c7; padding-left: 12px; }
    .footer { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #cbd5e1; padding-top: 10px; margin-top: 14px; font-size: 11px; color: #64748b; }
    .sig { border-top: 1px solid #64748b; width: 180px; text-align: center; padding-top: 4px; font-weight: 700; color: #0f172a; margin-top: 20px; }
  </style>
</head>
<body>
<div class="a4-sheet">
  <div>
  <div class="header">
    <div>
      <h1 class="clinic-name">${clinic.name}</h1>
      ${locationLine ? `<div class="muted">${locationLine}</div>` : ""}
      ${contactLine ? `<div class="muted">${contactLine}</div>` : ""}
    </div>
    <div class="doc-box">
      <div class="doc-name">${appt.doctor?.name || template.practitionerLabel}</div>
      ${appt.doctor?.qualification ? `<div class="muted">${appt.doctor.qualification}</div>` : ""}
      ${appt.doctor?.specialty ? `<div class="muted">${appt.doctor.specialty}</div>` : ""}
    </div>
  </div>

  <div class="patient-bar">
    <div>
      <strong>Patient:</strong> ${appt.patient.name}
      ${appt.patient.age ? ` (${appt.patient.age}y)` : ""}
      ${appt.patient.gender ? ` · ${appt.patient.gender}` : ""}
      <div class="muted">Phone: ${appt.patient.phone}</div>
    </div>
    <div style="text-align:right;">
      <strong>Date:</strong> ${formatDateTime(appt.scheduledAt)}
      ${tokenMap.get(appt.id) ? `<div class="muted">Token #${tokenMap.get(appt.id)}</div>` : ""}
    </div>
  </div>

  ${vitalsList.length > 0 ? `<div class="vitals">${vitalsList.map((v) => `<span>${v}</span>`).join(" · ")}</div>` : ""}

  ${activeNotes.trim() ? `<div class="section-title">Clinical Findings / Diagnosis</div><div class="notes">${activeNotes}</div>` : ""}

  <div class="rx-symbol">℞</div>
  <div class="rx-body" style="${activeRx ? "min-height:95px;" : "min-height:110px;background:repeating-linear-gradient(transparent,transparent 21px,#e2e8f0 22px);"}">${activeRx || ""}</div>

  ${billHtml}
  </div>

  <div class="footer">
    <div>Get well soon · ${clinic.name}</div>
    <div class="sig">${appt.doctor?.name || "Doctor Signature"}</div>
  </div>
</div>
</body>
</html>`;

    const printWin = window.open("", "_blank", "width=840,height=1050");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => printWin.print(), 250);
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
    }, 250);
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          ✓ {toast}
        </div>
      )}

      <div className="glass-card-light flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-2xl border border-slate-200 bg-slate-100 p-0.5">
            {(
              [
                { id: "TODAY", label: "Today's Queue" },
                { id: "UPCOMING", label: "Upcoming" },
                { id: "ALL", label: "All Visits" },
              ] as const
            ).map((sc) => (
              <button
                key={sc.id}
                onClick={() => setDateScope(sc.id)}
                className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
                  dateScope === sc.id
                    ? "bg-white text-sky-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          {["ALL", "SCHEDULED", "CHECKED_IN", "COMPLETED", "CANCELLED"].map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-2xl px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === st
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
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
              className="glass-input-light rounded-2xl px-3 py-1.5 text-xs font-semibold"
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
            setWalkInMode(clinic.patients.length > 0 ? "existing" : "new");
            if (!patientId && clinic.patients[0]) setPatientId(clinic.patients[0].id);
            if (!doctorId && clinic.doctors[0]) setDoctorId(clinic.doctors[0].id);
            if (!serviceId && clinic.services[0]) setServiceId(clinic.services[0].id);
            setBookingError("");
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/20"
        >
          <Plus className="h-4 w-4" />
          New Appointment
        </button>
      </div>

      {/* Appointments Table */}
      <div className="glass-card-light overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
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
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-xs text-slate-500 space-y-2">
                    <div>No appointments match this filter.</div>
                    {dateScope !== "ALL" && clinic.appointments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDateScope("ALL")}
                        className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                      >
                        View All Visits ({clinic.appointments.length})
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((appt) => (
                  <tr key={appt.id} className="transition hover:bg-sky-50/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 text-slate-900">
                        {tokenMap.get(appt.id) && (
                          <span className="rounded-lg bg-sky-100 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-sky-800">
                            #{tokenMap.get(appt.id)}
                          </span>
                        )}
                        <Calendar className="h-4 w-4 text-sky-600" />
                        <span className="tabular-nums text-xs font-bold">
                          {formatDateTime(appt.scheduledAt)}
                        </span>
                      </div>
                      <span className="ml-6 text-[11px] text-slate-500">
                        {appt.durationMin} mins
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{appt.patient.name}</div>
                      <div className="text-xs text-slate-500">
                        {template.isVet && appt.patient.ownerName
                          ? `${appt.patient.species} · Owner: ${appt.patient.ownerName}`
                          : appt.patient.phone}
                      </div>
                      {appt.reason && (
                        <div className="mt-0.5 text-[11px] text-slate-400 line-clamp-1">
                          {appt.reason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                      {appt.doctor?.name || "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-xs font-bold text-slate-900">
                        {appt.service?.name || "Consultation"}
                      </div>
                      {appt.service && (
                        <div className="tabular-nums text-[11px] font-semibold text-sky-700">
                          {formatCurrency(appt.service.price, clinic.currency)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {appt.source === "WHATSAPP_AI"
                          ? "Online"
                          : appt.source.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={appt.status}
                        onChange={(e) => handleQuickStatus(appt.id, e.target.value)}
                        className="glass-input-light rounded-xl px-2.5 py-1 text-xs font-bold"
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
                        {(() => {
                          let alertSent = false;
                          try {
                            alertSent = Boolean(JSON.parse(appt.vitalsJson || "{}").reminderSentAt);
                          } catch {}
                          return (
                            <button
                              onClick={() => handleSend15MinLeaveAlert(appt)}
                              disabled={sendingWa}
                              title="Send 15-min WhatsApp 'Your turn is next, leave home now' alert"
                              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                                alertSent
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              }`}
                            >
                              <Bell className="h-3.5 w-3.5" />
                              {alertSent ? "Alert Sent" : "15m Alert"}
                            </button>
                          );
                        })()}
                        <button
                          onClick={() => openDrawer(appt)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Consult / Rx
                        </button>
                        <button
                          onClick={() => handlePrintPrescription(appt)}
                          title="Print Rx + Bill (1 Page A4)"
                          className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Rx + Bill
                        </button>
                        <button
                          onClick={() => onQuickBillFromAppointment(appt.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          Bill
                        </button>
                        <button
                          onClick={() => handleDeleteAppointment(appt.id)}
                          title="Delete Appointment"
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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

      {/* Create Appointment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  Schedule Appointment (Smart Slot Check)
                </h3>
                <p className="text-xs text-slate-500">
                  Prevents double-booking for the selected {template.practitionerLabel.toLowerCase()}
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAppointment} className="space-y-4">
              {bookingError && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {bookingError}
                </div>
              )}

              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    {template.patientLabel}
                  </span>
                  <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setWalkInMode("existing")}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        walkInMode === "existing"
                          ? "bg-sky-600 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Existing {template.patientLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setWalkInMode("new")}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                        walkInMode === "new"
                          ? "bg-emerald-600 text-white"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <UserPlus className="h-3 w-3" />
                      Quick New Walk-In
                    </button>
                  </div>
                </div>

                {walkInMode === "existing" ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={patientSearch}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPatientSearch(val);
                          const match = clinic.patients.find(
                            (p) =>
                              p.name.toLowerCase().includes(val.trim().toLowerCase()) ||
                              p.phone.includes(val.trim())
                          );
                          if (match) setPatientId(match.id);
                        }}
                        placeholder="Search by name or phone number..."
                        className="glass-input-light w-full rounded-xl py-1.5 pl-8 pr-3 text-xs"
                      />
                    </div>
                    <select
                      value={patientId}
                      onChange={(e) => setPatientId(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                      required
                    >
                      {matchingPatients.length === 0 ? (
                        <option value="">No match — switch to Quick New Walk-In</option>
                      ) : (
                        matchingPatients.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.ownerName ? `(Owner: ${p.ownerName})` : ""} · {p.phone}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      required
                      value={newPatName}
                      onChange={(e) => setNewPatName(e.target.value)}
                      placeholder={`${template.patientLabel} Name *`}
                      className="glass-input-light rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      required
                      value={newPatPhone}
                      onChange={(e) => setNewPatPhone(e.target.value)}
                      placeholder="Phone Number *"
                      className="glass-input-light rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      value={newPatAge}
                      onChange={(e) => setNewPatAge(e.target.value)}
                      placeholder="Age (opt)"
                      className="glass-input-light rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                )}
              </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      {template.practitionerLabel}
                    </label>
                    <select
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {clinic.doctors.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Service
                    </label>
                    <select
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                    >
                      {clinic.services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatCurrency(s.price, clinic.currency)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Date
                    </label>
                    <input
                      type="date"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-sky-800">
                      Available Time Slots
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {loadingSlots
                        ? "Checking..."
                        : forceOverride
                        ? "Multiple bookings per slot ON"
                        : "Booked slots disabled"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 max-h-44 overflow-y-auto">
                    {slots.map((slot) => {
                      const isPicked = selectedSlotIso === slot.iso;
                      const isPast = slot.reason === "PAST";
                      const disabled = isPast || (!slot.available && !forceOverride);
  return (
                        <button
                          key={slot.iso}
                          type="button"
                          disabled={disabled}
                          onClick={() => setSelectedSlotIso(slot.iso)}
                          className={`rounded-xl border px-2 py-1.5 font-mono text-[11px] font-bold transition ${
                            isPicked
                              ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                              : isPast
                              ? "border-slate-100 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                              : slot.bookedCount > 0 && forceOverride
                              ? "border-amber-300 bg-amber-50 text-amber-900 hover:border-sky-400"
                              : slot.available
                              ? "border-slate-200 bg-white text-slate-800 hover:border-sky-400"
                              : "border-slate-100 bg-slate-100 text-slate-400 line-through cursor-not-allowed"
                          }`}
                        >
                          <span>{slot.label}</span>
                          {slot.bookedCount > 0 && (
                            <span
                              className={`ml-1 rounded px-1 text-[9px] ${
                                isPicked
                                  ? "bg-white/20 text-white"
                                  : "bg-amber-200/80 text-amber-950"
                              }`}
                            >
                              {slot.bookedCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center gap-2 pt-1 text-[11px] font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={forceOverride}
                      onChange={(e) => setForceOverride(e.target.checked)}
                      className="accent-sky-600"
                    />
                    Allow multiple bookings at the same time slot
                  </label>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Chief Complaint / Reason
                  </label>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for visit..."
                    className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !selectedSlotIso}
                    className="rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {saving ? "Booking..." : "Confirm Slot"}
                  </button>
                </div>
              </form>
          </div>
        </div>
      )}

      {/* Slide-over Consultation Sheet */}
      {selectedAppt && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white">
                  <Stethoscope className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {template.visitNoteTitle}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedAppt.patient.name} · {formatDateTime(selectedAppt.scheduledAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintPrescription()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Rx + Bill
                </button>
                <button
                  onClick={() => setSelectedAppt(null)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveNotes} className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-sky-800">
                  {template.isVet ? "Pet Vitals & Weight" : "Patient Vitals"}
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500">
                      {template.isVet ? "Heart Rate" : "BP (mmHg)"}
                    </label>
                    <input
                      value={vitals.bp}
                      onChange={(e) => setVitals({ ...vitals, bp: e.target.value })}
                      placeholder={template.isVet ? "110 bpm" : "120/80"}
                      className="glass-input-light mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500">
                      Temp (°F)
                    </label>
                    <input
                      value={vitals.temp}
                      onChange={(e) => setVitals({ ...vitals, temp: e.target.value })}
                      placeholder="98.6°F"
                      className="glass-input-light mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500">
                      SpO2 (%)
                    </label>
                    <input
                      value={vitals.spo2}
                      onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
                      placeholder="99%"
                      className="glass-input-light mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500">
                      Weight (kg)
                    </label>
                    <input
                      value={vitals.weight}
                      onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                      placeholder={template.isVet ? "28 kg" : "68 kg"}
                      className="glass-input-light mt-1 w-full rounded-xl px-2.5 py-1.5 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              {template.isDental && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50 p-3">
                  <div className="mb-1.5 text-[11px] font-bold text-sky-900">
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
                        className="rounded-lg border border-sky-200 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-sky-800 hover:bg-sky-100"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Visit Status
                </label>
                <select
                  value={drawerStatus}
                  onChange={(e) => setDrawerStatus(e.target.value)}
                  className="glass-input-light w-full rounded-xl px-3 py-2 text-sm font-semibold"
                >
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CHECKED_IN">Checked In</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Clinical Findings & Diagnosis
                </label>
                <textarea
                  rows={4}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder={template.visitNotePlaceholder}
                  className="glass-input-light w-full rounded-2xl px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Digital Prescription (Rx)
                  </label>
                  <span className="text-[10px] font-semibold text-slate-400">
                    1-click templates:
                  </span>
                </div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {[
                    {
                      label: "+ Viral / Fever",
                      text: "1. Tab Paracetamol 650mg — 1 tab SOS for fever/pain\n2. Tab Cetirizine 10mg — 1 tab at night x 5 days",
                    },
                    {
                      label: "+ ENT / Throat",
                      text: "1. Warm saline gargles 3 times daily\n2. Cap Amoxycillin-Clav 625mg — 1 tab BD after food x 5 days",
                    },
                    {
                      label: "+ Acidity / Gastric",
                      text: "1. Cap Pantoprazole 40mg — 1 cap empty stomach morning x 7 days\n2. Syp Antacid 2 tsp after meals",
                    },
                    {
                      label: "+ Follow-up 5d",
                      text: "Review after 5 days with reports. Drink plenty of fluids.",
                    },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() =>
                        setPrescription((prev) =>
                          prev.trim() ? `${prev.trim()}\n${chip.text}` : chip.text
                        )
                      }
                      className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-bold text-sky-800 hover:bg-sky-100"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={5}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="1. Tab / Syrup / Dosage&#10;2. Post-visit instructions..."
                  className="glass-input-light w-full rounded-2xl px-3 py-2.5 font-mono text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrintPrescription()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print Rx + Bill (1 Page)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedAppt.id;
                      setSelectedAppt(null);
                      onQuickBillFromAppointment(id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
                  >
                    <Receipt className="h-3.5 w-3.5" />
                    Bill
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAppt(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white"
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
