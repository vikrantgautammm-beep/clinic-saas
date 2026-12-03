"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BriefcaseMedical,
  Calendar,
  Check,
  KeyRound,
  Plus,
  Save,
  Settings2,
  Sparkles,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { ClinicDetail, ClinicSummary } from "@/types/clinic";
import { PRACTICE_TEMPLATES, type PracticeType } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { mergeClinicMeta, parseClinicMeta } from "@/lib/clinic-meta";

interface AdminClinicControlModalProps {
  clinicSummary: ClinicSummary;
  onClose: () => void;
  onRefreshList: () => Promise<void>;
  onDeleteClinic: (clinic: ClinicSummary) => Promise<void>;
}

type ControlTab = "clinic" | "doctors" | "services" | "users" | "records";

export function AdminClinicControlModal({
  clinicSummary,
  onClose,
  onRefreshList,
  onDeleteClinic,
}: AdminClinicControlModalProps) {
  const [tab, setTab] = useState<ControlTab>("clinic");
  const [detail, setDetail] = useState<ClinicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Clinic & Plan fields
  const [name, setName] = useState(clinicSummary.name);
  const [practiceType, setPracticeType] = useState<PracticeType>(
    (clinicSummary.practiceType as PracticeType) || "GENERAL_CLINIC"
  );
  const [phone, setPhone] = useState(clinicSummary.phone);
  const [email, setEmail] = useState(clinicSummary.email);
  const [city, setCity] = useState(clinicSummary.city);
  const [address, setAddress] = useState("");
  const [brandColor, setBrandColor] = useState(clinicSummary.brandColor || "#0284c7");
  const [planTier, setPlanTier] = useState(clinicSummary.planTier || "PRO");
  const [monthlyFee, setMonthlyFee] = useState(String(clinicSummary.monthlyFee || 4999));
  const [setupStatus, setSetupStatus] = useState("ACTIVE");
  const [renewalDate, setRenewalDate] = useState("");
  const [trialEndsAt, setTrialEndsAt] = useState("");
  const [adminNotice, setAdminNotice] = useState("");
  const [whatsappMaintenance, setWhatsappMaintenance] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState(
    clinicSummary.agentConfig?.geminiApiKey || ""
  );
  const [phoneNumberId, setPhoneNumberId] = useState(
    clinicSummary.agentConfig?.phoneNumberId || ""
  );
  const [whatsappAccessToken, setWhatsappAccessToken] = useState(
    clinicSummary.agentConfig?.whatsappAccessToken || ""
  );

  // Add Doctor
  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docQual, setDocQual] = useState("");
  const [docFee, setDocFee] = useState("500");

  // Add Service
  const [svcName, setSvcName] = useState("");
  const [svcCat, setSvcCat] = useState("Consultation");
  const [svcPrice, setSvcPrice] = useState("500");
  const [svcDur, setSvcDur] = useState("20");

  // Add User
  const [usrName, setUsrName] = useState("");
  const [usrEmail, setUsrEmail] = useState("");
  const [usrPwd, setUsrPwd] = useState("doctor123");
  const [usrRole, setUsrRole] = useState<"CLINIC_ADMIN" | "DOCTOR" | "STAFF">("DOCTOR");
  const [usrDocId, setUsrDocId] = useState("");
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetUserPwd, setResetUserPwd] = useState("");

  // Add Patient
  const [patName, setPatName] = useState("");
  const [patPhone, setPatPhone] = useState("");
  const [patAge, setPatAge] = useState("");

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const c: ClinicDetail = data.clinic;
        setDetail(c);
        setName(c.name);
        setPracticeType((c.practiceType as PracticeType) || "GENERAL_CLINIC");
        setPhone(c.phone);
        setEmail(c.email);
        setCity(c.city);
        setAddress(c.address || "");
        setBrandColor(c.brandColor || "#0284c7");
        setPlanTier(c.planTier || "PRO");
        setMonthlyFee(String(c.monthlyFee || 4999));
        setSetupStatus(c.setupStatus || "ACTIVE");
        const meta = parseClinicMeta(c.workingHoursJson);
        setRenewalDate(meta.renewalDate || "");
        setTrialEndsAt(meta.trialEndsAt || "");
        setAdminNotice(meta.adminNotice || "");
        setWhatsappMaintenance(Boolean(meta.whatsappMaintenance));
        setGeminiApiKey(c.agentConfig?.geminiApiKey || "");
        setPhoneNumberId(c.agentConfig?.phoneNumberId || "");
        setWhatsappAccessToken(c.agentConfig?.whatsappAccessToken || "");
      }
    } finally {
      setLoading(false);
    }
  }, [clinicSummary.id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleSaveClinic(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch(`/api/clinics/${clinicSummary.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          practiceType,
          phone,
          email,
          city,
          address,
          brandColor,
          planTier,
          monthlyFee: Number(monthlyFee) || 0,
          setupStatus,
          workingHoursJson: mergeClinicMeta(detail?.workingHoursJson, {
            renewalDate,
            trialEndsAt,
            adminNotice,
            whatsappMaintenance,
          }),
        }),
      });
      await fetch(`/api/clinics/${clinicSummary.id}/agent`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          geminiApiKey,
          phoneNumberId: phoneNumberId.trim(),
          whatsappAccessToken: whatsappAccessToken.trim(),
        }),
      });
      await Promise.all([loadDetail(), onRefreshList()]);
      notify("Clinic details & plan saved");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddDoctor(e: React.FormEvent) {
    e.preventDefault();
    if (!docName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}/doctors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName.trim(),
          specialty: docSpec.trim() || "Specialist",
          qualification: docQual.trim(),
          consultationFee: Number(docFee) || 500,
        }),
      });
      if (res.ok) {
        setDocName("");
        setDocSpec("");
        setDocQual("");
        setDocFee("500");
        await Promise.all([loadDetail(), onRefreshList()]);
        notify("Doctor added");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteDoctor(doctorId: string) {
    if (!confirm("Remove this doctor from the clinic?")) return;
    await fetch(`/api/clinics/${clinicSummary.id}/doctors?doctorId=${doctorId}`, {
      method: "DELETE",
    });
    await Promise.all([loadDetail(), onRefreshList()]);
    notify("Doctor removed");
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!svcName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}/services`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: svcName.trim(),
          category: svcCat.trim() || "Consultation",
          price: Number(svcPrice) || 500,
          durationMin: Number(svcDur) || 20,
        }),
      });
      if (res.ok) {
        setSvcName("");
        setSvcPrice("500");
        await loadDetail();
        notify("Service added");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteService(serviceId: string) {
    await fetch(`/api/clinics/${clinicSummary.id}/services?serviceId=${serviceId}`, {
      method: "DELETE",
    });
    await loadDetail();
    notify("Service removed");
  }

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    if (!usrName.trim() || !usrEmail.trim() || !usrPwd.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: usrName.trim(),
          email: usrEmail.trim(),
          password: usrPwd,
          role: usrRole,
          doctorId: usrRole === "DOCTOR" && usrDocId ? usrDocId : null,
        }),
      });
      if (res.ok) {
        setUsrName("");
        setUsrEmail("");
        setUsrPwd("doctor123");
        setUsrDocId("");
        await Promise.all([loadDetail(), onRefreshList()]);
        notify("User login created");
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to create login");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveUserPassword(userId: string, userEmail: string) {
    if (!resetUserPwd.trim() || resetUserPwd.trim().length < 4) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}/users`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, newPassword: resetUserPwd.trim() }),
      });
      if (res.ok) {
        setResetUserId(null);
        setResetUserPwd("");
        notify(`Password updated for ${userEmail}`);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteUser(userId: string, userEmail: string) {
    if (!confirm(`Delete login ${userEmail}?`)) return;
    await fetch(`/api/clinics/${clinicSummary.id}/users?userId=${userId}`, {
      method: "DELETE",
    });
    await Promise.all([loadDetail(), onRefreshList()]);
    notify("User login removed");
  }

  async function handleAddPatient(e: React.FormEvent) {
    e.preventDefault();
    if (!patName.trim() || !patPhone.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinicSummary.id}/patients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: patName.trim(),
          phone: patPhone.trim(),
          age: patAge.trim(),
        }),
      });
      if (res.ok) {
        setPatName("");
        setPatPhone("");
        setPatAge("");
        await Promise.all([loadDetail(), onRefreshList()]);
        notify("Patient added");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeletePatient(patientId: string) {
    if (!confirm("Delete this patient and their appointments/invoices?")) return;
    await fetch(`/api/clinics/${clinicSummary.id}/patients?patientId=${patientId}`, {
      method: "DELETE",
    });
    await Promise.all([loadDetail(), onRefreshList()]);
    notify("Patient removed");
  }

  async function handleUpdateApptStatus(apptId: string, status: string) {
    await fetch(`/api/clinics/${clinicSummary.id}/appointments`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: apptId, status }),
    });
    await loadDetail();
    notify("Appointment status updated");
  }

  async function handleDeleteAppt(apptId: string) {
    await fetch(
      `/api/clinics/${clinicSummary.id}/appointments?appointmentId=${apptId}`,
      { method: "DELETE" }
    );
    await Promise.all([loadDetail(), onRefreshList()]);
    notify("Appointment removed");
  }

  const tabs: Array<{ id: ControlTab; label: string; icon: React.ElementType }> = [
    { id: "clinic", label: "Clinic & Plan", icon: Settings2 },
    { id: "doctors", label: `Doctors (${detail?.doctors.length ?? 0})`, icon: Stethoscope },
    { id: "services", label: `Services (${detail?.services.length ?? 0})`, icon: BriefcaseMedical },
    { id: "users", label: `Users (${detail?.users?.length ?? 0})`, icon: Users },
    { id: "records", label: `Patients & Appts`, icon: Calendar },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="glass-card flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-[#090f1e]/95 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-semibold">
              Manage {detail?.name || clinicSummary.name}
            </h3>
            <p className="text-xs text-slate-400">
              Full Admin Control — Add, edit, or remove clinic data, doctors, services &amp; logins
            </p>
          </div>
          <div className="flex items-center gap-2">
            {toast && (
              <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                <Check className="h-3.5 w-3.5" />
                {toast}
              </span>
            )}
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-white/[0.02] px-6 py-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                    : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && !detail ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Loading clinic data...
            </div>
          ) : (
            <>
              {tab === "clinic" && (
                <form onSubmit={handleSaveClinic} className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Clinic Name
                      </label>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Practice Type
                      </label>
                      <select
                        value={practiceType}
                        onChange={(e) => setPracticeType(e.target.value as PracticeType)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      >
                        {Object.values(PRACTICE_TEMPLATES).map((tpl) => (
                          <option key={tpl.type} value={tpl.type} className="bg-slate-900">
                            {tpl.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Phone
                      </label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Email
                      </label>
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        City
                      </label>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Address
                    </label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Plan Tier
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
                        Monthly Fee (₹)
                      </label>
                      <input
                        type="number"
                        value={monthlyFee}
                        onChange={(e) => setMonthlyFee(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Account Status
                      </label>
                      <select
                        value={setupStatus}
                        onChange={(e) => setSetupStatus(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                      >
                        <option value="ACTIVE" className="bg-slate-900">ACTIVE</option>
                        <option value="TRIAL" className="bg-slate-900">TRIAL</option>
                        <option value="PAUSED" className="bg-slate-900">PAUSED (Fees Pending)</option>
                        <option value="SUSPENDED" className="bg-slate-900">SUSPENDED (Restricted)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-300">
                        Brand Color
                      </label>
                      <input
                        type="color"
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        className="glass-input h-10 w-full cursor-pointer rounded-xl px-2 py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-400/20 bg-amber-500/5 p-3.5 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-amber-300">
                        Subscription Due Date
                      </label>
                      <input
                        type="date"
                        value={renewalDate}
                        onChange={(e) => setRenewalDate(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-sky-300">
                        Free Trial Ends Date
                      </label>
                      <input
                        type="date"
                        value={trialEndsAt}
                        onChange={(e) => setTrialEndsAt(e.target.value)}
                        className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-cyan-300">
                        Admin Notice Banner
                      </label>
                      <input
                        type="text"
                        value={adminNotice}
                        onChange={(e) => setAdminNotice(e.target.value)}
                        placeholder="e.g. Fees due on 5th"
                        className="glass-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-emerald-300">
                        Meta WhatsApp Phone Number ID
                      </label>
                      <input
                        type="text"
                        value={phoneNumberId}
                        onChange={(e) => setPhoneNumberId(e.target.value)}
                        placeholder="e.g. 1434074413120686"
                        className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-emerald-300">
                        Meta WhatsApp Permanent Token
                      </label>
                      <input
                        type="password"
                        value={whatsappAccessToken}
                        onChange={(e) => setWhatsappAccessToken(e.target.value)}
                        placeholder="EAAV..."
                        className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-sky-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Per-Clinic Gemini API Key (Optional)
                    </label>
                    <input
                      type="password"
                      value={geminiApiKey}
                      onChange={(e) => setGeminiApiKey(e.target.value)}
                      placeholder="AIza..."
                      className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-xs font-semibold text-amber-200">
                    <input
                      type="checkbox"
                      checked={whatsappMaintenance}
                      onChange={(e) => setWhatsappMaintenance(e.target.checked)}
                      className="accent-amber-400"
                    />
                    Put WhatsApp AI tab under Maintenance Mode for this clinic
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => onDeleteClinic(clinicSummary)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete Entire Clinic
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-5 py-2 text-xs font-bold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {saving ? "Saving..." : "Save Clinic Settings"}
                    </button>
                  </div>
                </form>
              )}

              {tab === "doctors" && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleAddDoctor}
                    className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-5"
                  >
                    <input
                      required
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="Doctor Name *"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      value={docSpec}
                      onChange={(e) => setDocSpec(e.target.value)}
                      placeholder="Specialty"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      value={docQual}
                      onChange={(e) => setDocQual(e.target.value)}
                      placeholder="Qualification (MBBS/BDS)"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={docFee}
                      onChange={(e) => setDocFee(e.target.value)}
                      placeholder="Fee ₹"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Doctor
                    </button>
                  </form>

                  <div className="space-y-2">
                    {detail?.doctors.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{d.name}</div>
                          <div className="text-xs text-slate-400">
                            {d.specialty} {d.qualification ? `· ${d.qualification}` : ""} ·{" "}
                            {formatCurrency(d.consultationFee, detail.currency)}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDoctor(d.id)}
                          className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                          title="Remove Doctor"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "services" && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleAddService}
                    className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-5"
                  >
                    <input
                      required
                      value={svcName}
                      onChange={(e) => setSvcName(e.target.value)}
                      placeholder="Service Name *"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      value={svcCat}
                      onChange={(e) => setSvcCat(e.target.value)}
                      placeholder="Category"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={svcPrice}
                      onChange={(e) => setSvcPrice(e.target.value)}
                      placeholder="Price ₹"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={svcDur}
                      onChange={(e) => setSvcDur(e.target.value)}
                      placeholder="Minutes"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Service
                    </button>
                  </form>

                  <div className="space-y-2">
                    {detail?.services.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3"
                      >
                        <div>
                          <div className="text-sm font-bold text-white">{s.name}</div>
                          <div className="text-xs text-slate-400">
                            {s.category} · {s.durationMin} min ·{" "}
                            {formatCurrency(s.price, detail.currency)}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteService(s.id)}
                          className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                          title="Remove Service"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "users" && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleAddUser}
                    className="grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-6"
                  >
                    <input
                      required
                      value={usrName}
                      onChange={(e) => setUsrName(e.target.value)}
                      placeholder="Full Name *"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      required
                      type="email"
                      value={usrEmail}
                      onChange={(e) => setUsrEmail(e.target.value)}
                      placeholder="Login Email *"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      required
                      value={usrPwd}
                      onChange={(e) => setUsrPwd(e.target.value)}
                      placeholder="Password *"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <select
                      value={usrRole}
                      onChange={(e) =>
                        setUsrRole(e.target.value as "CLINIC_ADMIN" | "DOCTOR" | "STAFF")
                      }
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    >
                      <option value="CLINIC_ADMIN" className="bg-slate-900">CLINIC_ADMIN</option>
                      <option value="DOCTOR" className="bg-slate-900">DOCTOR</option>
                      <option value="STAFF" className="bg-slate-900">STAFF</option>
                    </select>
                    <select
                      value={usrDocId}
                      onChange={(e) => setUsrDocId(e.target.value)}
                      disabled={usrRole !== "DOCTOR"}
                      className="glass-input rounded-xl px-3 py-2 text-xs disabled:opacity-40"
                    >
                      <option value="" className="bg-slate-900">Link Doctor (Opt)</option>
                      {detail?.doctors.map((d) => (
                        <option key={d.id} value={d.id} className="bg-slate-900">
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add Login
                    </button>
                  </form>

                  <div className="space-y-2">
                    {detail?.users?.map((u) => (
                      <div
                        key={u.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold text-white">
                            {u.name}
                            <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                              {u.role}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400">{u.email}</div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {resetUserId === u.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={resetUserPwd}
                                onChange={(e) => setResetUserPwd(e.target.value)}
                                placeholder="New password"
                                className="glass-input w-36 rounded-xl px-2.5 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                disabled={saving || resetUserPwd.trim().length < 4}
                                onClick={() => handleSaveUserPassword(u.id, u.email)}
                                className="rounded-xl bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setResetUserId(null);
                                  setResetUserPwd("");
                                }}
                                className="rounded-xl border border-white/15 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setResetUserId(u.id);
                                setResetUserPwd("");
                              }}
                              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-white/10"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                              Change Password
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                            title="Delete User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "records" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Patients */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Patients ({detail?.patients.length ?? 0})
                    </h4>
                    <form
                      onSubmit={handleAddPatient}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:grid-cols-4"
                    >
                      <input
                        required
                        value={patName}
                        onChange={(e) => setPatName(e.target.value)}
                        placeholder="Name *"
                        className="glass-input rounded-xl px-2.5 py-1.5 text-xs"
                      />
                      <input
                        required
                        value={patPhone}
                        onChange={(e) => setPatPhone(e.target.value)}
                        placeholder="Phone *"
                        className="glass-input rounded-xl px-2.5 py-1.5 text-xs"
                      />
                      <input
                        value={patAge}
                        onChange={(e) => setPatAge(e.target.value)}
                        placeholder="Age"
                        className="glass-input rounded-xl px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
                      >
                        + Add
                      </button>
                    </form>

                    <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                      {detail?.patients.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2"
                        >
                          <div>
                            <div className="text-xs font-bold text-white">{p.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {p.phone} {p.age ? `· ${p.age}y` : ""}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDeletePatient(p.id)}
                            className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Appointments */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Appointments ({detail?.appointments.length ?? 0})
                    </h4>
                    <div className="max-h-88 space-y-2 overflow-y-auto pr-1">
                      {detail?.appointments.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">
                              {a.patient.name}
                            </div>
                            <div className="truncate text-[11px] text-slate-400">
                              {formatDateTime(a.scheduledAt)} · {a.doctor?.name || "Doctor"}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={a.status}
                              onChange={(e) => handleUpdateApptStatus(a.id, e.target.value)}
                              className="glass-input rounded-lg px-2 py-1 text-[10px] font-bold"
                            >
                              <option value="SCHEDULED" className="bg-slate-900">SCHEDULED</option>
                              <option value="CHECKED_IN" className="bg-slate-900">CHECKED_IN</option>
                              <option value="COMPLETED" className="bg-slate-900">COMPLETED</option>
                              <option value="CANCELLED" className="bg-slate-900">CANCELLED</option>
                            </select>
                            <button
                              onClick={() => handleDeleteAppt(a.id)}
                              className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
