"use client";

import React, { useState } from "react";
import { KeyRound, Lock, Plus, Stethoscope, Trash2, Wrench } from "lucide-react";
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

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdStatus, setPwdStatus] = useState<string | null>(null);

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

  async function handleDeleteDoctor(doctorId: string) {
    if (!confirm(`Remove this ${template.practitionerLabel.toLowerCase()}?`)) return;
    await fetch(`/api/clinics/${clinic.id}/doctors?doctorId=${doctorId}`, {
      method: "DELETE",
    });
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

  async function handleDeleteService(serviceId: string) {
    if (!confirm("Delete this service?")) return;
    await fetch(`/api/clinics/${clinic.id}/services?serviceId=${serviceId}`, {
      method: "DELETE",
    });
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

  async function handleResetUserPassword(userId: string, email: string) {
    const nextPwd = prompt(`Enter new password for ${email}:`, "doctor123");
    if (!nextPwd || nextPwd.length < 6) return;
    await fetch(`/api/clinics/${clinic.id}/users`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: userId, newPassword: nextPwd }),
    });
    alert(`Password updated for ${email}`);
  }

  async function handleDeleteUser(userId: string) {
    if (!confirm("Remove this login account?")) return;
    await fetch(`/api/clinics/${clinic.id}/users?userId=${userId}`, {
      method: "DELETE",
    });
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

  async function handleChangeMyPassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdStatus(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwdStatus(`Error: ${data.error}`);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwdStatus("Password updated successfully!");
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Practitioners */}
      <div className="glass-card-light rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-sky-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {template.practitionerLabel}s & Specialists
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {clinic.doctors.map((d) => (
            <div key={d.id} className="flex items-center justify-between py-2.5">
              <div>
                <div className="text-sm font-bold text-slate-900">{d.name}</div>
                <div className="text-xs text-slate-500">
                  {d.specialty} {d.qualification ? `· ${d.qualification}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-800">
                  {formatCurrency(d.consultationFee, clinic.currency)}
                </span>
                <button
                  onClick={() => handleDeleteDoctor(d.id)}
                  className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddDoctor} className="grid grid-cols-12 gap-2 pt-2">
          <input
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
            placeholder={`Add ${template.practitionerLabel} Name`}
            className="glass-input-light col-span-5 rounded-xl px-3 py-2 text-xs"
            required
          />
          <input
            value={docSpec}
            onChange={(e) => setDocSpec(e.target.value)}
            placeholder="Specialty"
            className="glass-input-light col-span-4 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={docFee}
            onChange={(e) => setDocFee(e.target.value)}
            placeholder="Fee"
            className="glass-input-light col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add {template.practitionerLabel}
          </button>
        </form>
      </div>

      {/* Services & Pricing */}
      <div className="glass-card-light rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="h-5 w-5 text-sky-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Services & Billing Catalog
          </h2>
        </div>

        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {clinic.services.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-2.5">
              <div>
                <div className="text-sm font-bold text-slate-900">{s.name}</div>
                <div className="text-xs text-slate-500">
                  {s.category} · {s.durationMin} mins
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold tabular-nums text-sky-800">
                  {formatCurrency(s.price, clinic.currency)}
                </span>
                <button
                  onClick={() => handleDeleteService(s.id)}
                  className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddService} className="grid grid-cols-12 gap-2 pt-2">
          <input
            value={srvName}
            onChange={(e) => setSrvName(e.target.value)}
            placeholder="Service / Procedure name"
            className="glass-input-light col-span-5 rounded-xl px-3 py-2 text-xs"
            required
          />
          <input
            value={srvCat}
            onChange={(e) => setSrvCat(e.target.value)}
            placeholder="Category"
            className="glass-input-light col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={srvPrice}
            onChange={(e) => setSrvPrice(e.target.value)}
            placeholder="Price"
            className="glass-input-light col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <input
            type="number"
            value={srvDur}
            onChange={(e) => setSrvDur(e.target.value)}
            placeholder="Min"
            className="glass-input-light col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Service to Catalog
          </button>
        </form>
      </div>

      {/* Individual Doctor & Staff Portal Logins */}
      <div className="glass-card-light lg:col-span-2 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-sky-600" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Individual {template.practitionerLabel} & Staff Portal Logins
            </h2>
            <p className="text-xs text-slate-500">
              Create separate accounts, reset passwords, or revoke access
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(clinic.users || []).map((u) => (
            <div
              key={u.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{u.name}</span>
                <span className="rounded-lg border border-sky-200 bg-sky-100 px-2 py-0.5 text-[9px] font-bold text-sky-800">
                  {u.role}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">{u.email}</div>
              <div className="flex items-center justify-end gap-3 pt-1 border-t border-slate-200">
                <button
                  onClick={() => handleResetUserPassword(u.id, u.email)}
                  className="text-[11px] font-bold text-sky-700 hover:underline"
                >
                  Reset Password
                </button>
                <button
                  onClick={() => handleDeleteUser(u.id)}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {userError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {userError}
          </div>
        )}

        <form onSubmit={handleAddUserLogin} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            required
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Full Name"
            className="glass-input-light sm:col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            required
            type="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="Login Email"
            className="glass-input-light sm:col-span-3 rounded-xl px-3 py-2 text-xs"
          />
          <input
            required
            value={userPassword}
            onChange={(e) => setUserPassword(e.target.value)}
            placeholder="Password"
            className="glass-input-light sm:col-span-2 rounded-xl px-3 py-2 text-xs"
          />
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
            className="glass-input-light sm:col-span-2 rounded-xl px-3 py-2 text-xs"
          >
            <option value="DOCTOR">Doctor View</option>
            <option value="RECEPTIONIST">Receptionist</option>
            <option value="CLINIC_ADMIN">Clinic Admin</option>
          </select>
          {userRole === "DOCTOR" && (
            <select
              value={userDoctorId}
              onChange={(e) => setUserDoctorId(e.target.value)}
              className="glass-input-light sm:col-span-2 rounded-xl px-3 py-2 text-xs"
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
            className="sm:col-span-12 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Staff / Doctor Login Account
          </button>
        </form>
      </div>

      {/* Clinic Profile & Tax */}
      <form
        onSubmit={handleSaveClinicInfo}
        className="glass-card-light rounded-3xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Clinic Profile & Tax Settings
        </h2>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Clinic Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Clinic Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Default GST / Tax (%)
            </label>
            <input
              type="number"
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3">
          {savedProfile && (
            <span className="text-xs font-bold text-emerald-700">
              ✓ Clinic settings updated!
            </span>
          )}
          <button
            type="submit"
            className="rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white"
          >
            Save Clinic Profile
          </button>
        </div>
      </form>

      {/* Change My Password */}
      <form
        onSubmit={handleChangeMyPassword}
        className="glass-card-light rounded-3xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-sky-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Account Security
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              New Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        {pwdStatus && (
          <div
            className={`text-xs font-bold ${
              pwdStatus.startsWith("Error") ? "text-rose-600" : "text-emerald-700"
            }`}
          >
            {pwdStatus}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-2xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            Update My Password
          </button>
        </div>
      </form>
    </div>
  );
}
