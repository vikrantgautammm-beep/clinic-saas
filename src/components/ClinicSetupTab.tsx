"use client";

import React, { useState } from "react";
import { KeyRound, Plus, Stethoscope, Wrench } from "lucide-react";
import type { ClinicDetail } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency } from "@/lib/utils";

interface ClinicSetupTabProps {
  clinic: ClinicDetail;
  onRefresh: () => Promise<void>;
}

export function ClinicSetupTab({ clinic, onRefresh }: ClinicSetupTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);

  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docFee, setDocFee] = useState("500");

  const [srvName, setSrvName] = useState("");
  const [srvCat, setSrvCat] = useState("Consultation");
  const [srvPrice, setSrvPrice] = useState("600");
  const [srvDur, setSrvDur] = useState("20");

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("doctor123");
  const [userRole, setUserRole] = useState("DOCTOR");
  const [userDoctorId, setUserDoctorId] = useState(clinic.doctors[0]?.id || "");
  const [userError, setUserError] = useState("");

  const [taxRate, setTaxRate] = useState(String(clinic.taxRate || 0));
  const [address, setAddress] = useState(clinic.address);
  const [phone, setPhone] = useState(clinic.phone);
  const [savedProfile, setSavedProfile] = useState(false);

  async function handleAddDoctor(e: React.FormEvent) {
    e.preventDefault();
    if (!docName.trim()) return;
    await fetch(`/api/clinics/${clinic.id}/doctors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: docName,
        specialty: docSpec || template.shortLabel,
        consultationFee: Number(docFee) || 500,
      }),
    });
    setDocName("");
    setDocSpec("");
    await onRefresh();
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!srvName.trim()) return;
    await fetch(`/api/clinics/${clinic.id}/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: srvName,
        category: srvCat,
        price: Number(srvPrice) || 500,
        durationMin: Number(srvDur) || 20,
      }),
    });
    setSrvName("");
    await onRefresh();
  }

  async function handleAddUserLogin(e: React.FormEvent) {
    e.preventDefault();
    setUserError("");
    const res = await fetch(`/api/clinics/${clinic.id}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: userName,
        email: userEmail,
        password: userPassword,
        role: userRole,
        doctorId: userRole === "DOCTOR" ? userDoctorId || null : null,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      setUserError(data.error || "Failed to create login");
      return;
    }
    setUserName("");
    setUserEmail("");
    await onRefresh();
  }

  async function handleSaveClinicInfo(e: React.FormEvent) {
    e.preventDefault();
    await fetch(`/api/clinics/${clinic.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taxRate: Number(taxRate) || 0,
        address,
        phone,
      }),
    });
    setSavedProfile(true);
    setTimeout(() => setSavedProfile(false), 2000);
    await onRefresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Practitioners */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-lg font-semibold text-white">
            {template.practitionerLabel}s & Specialists
          </h2>
        </div>

        <div className="divide-y divide-white/[0.07]">
          {clinic.doctors.map((d) => (
            <div key={d.id} className="flex items-center justify-between py-2.5">
              <div>
                <div className="text-sm font-bold text-white">{d.name}</div>
                <div className="text-xs text-slate-400">
                  {d.specialty} {d.qualification ? `· ${d.qualification}` : ""}
                </div>
              </div>
              <span className="rounded-xl border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-bold tabular-nums text-cyan-200">
                {formatCurrency(d.consultationFee, clinic.currency)}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddDoctor} className="grid grid-cols-12 gap-2 pt-2">
          <input
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            placeholder={`Add ${template.practitionerLabel} Name`}
            className="glass-input col-span-5 rounded-xl px-3 py-2 text-xs"
            required
          />
          <input
            value={docSpec}
            onChange={(e) => setDocSpec(e.target.value)}
            placeholder="Specialty"
            className="glass-input col-span-4 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={docFee}
            onChange={(e) => setDocFee(e.target.value)}
            placeholder="Fee"
            className="glass-input col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-white/10 py-2 text-xs font-bold text-white hover:bg-cyan-400 hover:text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add {template.practitionerLabel}
          </button>
        </form>
      </div>

      {/* Services & Pricing */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-cyan-400" />
          <h2 className="font-display text-lg font-semibold text-white">
            Services & Billing Catalog
          </h2>
        </div>

        <div className="divide-y divide-white/[0.07] max-h-64 overflow-y-auto">
          {clinic.services.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-2.5">
              <div>
                <div className="text-sm font-bold text-white">{s.name}</div>
                <div className="text-xs text-slate-400">
                  {s.category} · {s.durationMin} mins
                </div>
              </div>
              <span className="rounded-xl border border-cyan-400/25 bg-cyan-400/15 px-2.5 py-1 text-xs font-bold tabular-nums text-cyan-200">
                {formatCurrency(s.price, clinic.currency)}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddService} className="grid grid-cols-12 gap-2 pt-2">
          <input
            value={srvName}
            onChange={(e) => setSrvName(e.target.value)}
            placeholder="Service / Procedure name"
            className="glass-input col-span-5 rounded-xl px-3 py-2 text-xs"
            required
          />
          <input
            value={srvCat}
            onChange={(e) => setSrvCat(e.target.value)}
            placeholder="Category"
            className="glass-input col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={srvPrice}
            onChange={(e) => setSrvPrice(e.target.value)}
            placeholder="Price"
            className="glass-input col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={srvDur}
            onChange={(e) => setSrvDur(e.target.value)}
            placeholder="Min"
            className="glass-input col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 py-2 text-xs font-extrabold text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Service to Catalog
          </button>
        </form>
      </div>

      {/* Individual Doctor & Staff Portal Logins */}
      <div className="glass-card lg:col-span-2 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Individual {template.practitionerLabel} & Staff Portal Logins
            </h2>
            <p className="text-xs text-slate-400">
              Create separate accounts so each doctor sees their own schedule & patients
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(clinic.users || []).map((u) => (
            <div
              key={u.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{u.name}</span>
                <span className="rounded-lg border border-cyan-400/25 bg-cyan-400/15 px-2 py-0.5 text-[9px] font-bold text-cyan-200">
                  {u.role}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">{u.email}</div>
            </div>
          ))}
        </div>

        {userError && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
            {userError}
          </div>
        )}

        <form onSubmit={handleAddUserLogin} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            required
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Full Name"
            className="glass-input sm:col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            required
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="Login Email"
            className="glass-input sm:col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            required
            value={userPassword}
            onChange={(e) => setUserPassword(e.target.value)}
            placeholder="Password"
            className="glass-input sm:col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
            className="glass-input sm:col-span-2 rounded-xl px-3 py-2 text-xs"
          >
            <option value="DOCTOR">Doctor View</option>
            <option value="RECEPTIONIST">Receptionist</option>
            <option value="CLINIC_ADMIN">Clinic Admin</option>
          </select>
          {userRole === "DOCTOR" && (
            <select
              value={userDoctorId}
              onChange={(e) => setUserDoctorId(e.target.value)}
              className="glass-input sm:col-span-2 rounded-xl px-3 py-2 text-xs"
            >
              {clinic.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Link: {d.name}
                </option>
              ))}
            </select>
          )}
          <button
            type="submit"
            className="sm:col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 py-2 text-xs font-extrabold text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Staff / Doctor Login Account
          </button>
        </form>
      </div>

      {/* Clinic Profile & Tax */}
      <form
        onSubmit={handleSaveClinicInfo}
        className="glass-card lg:col-span-2 rounded-3xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-white">
          Clinic Profile & Tax Settings
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Clinic Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Clinic Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-300">
              Default GST / Tax (%)
            </label>
            <input
              type="number"
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {savedProfile && (
            <span className="text-xs font-bold text-cyan-300">
              ✓ Clinic settings updated!
            </span>
          )}
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
          >
            Save Clinic Profile
          </button>
        </div>
      </form>
    </div>
  );
}
