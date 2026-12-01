"use client";

import React, { useState } from "react";
import { PawPrint, Plus, Search, User, X } from "lucide-react";
import type { ClinicDetail } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";

interface PatientsTabProps {
  clinic: ClinicDetail;
  onRefresh: () => Promise<void>;
}

export function PatientsTab({ clinic, onRefresh }: PatientsTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    age: "",
    gender: "Male",
    bloodGroup: "",
    allergies: "",
    ownerName: "",
    species: "Dog",
    breed: "",
    notes: "",
  });

  const filtered = clinic.patients.filter((p) => {
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.ownerName.toLowerCase().includes(q) ||
      p.species.toLowerCase().includes(q)
    );
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinic.id}/patients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowModal(false);
        setForm({
          name: "",
          phone: "",
          email: "",
          age: "",
          gender: "Male",
          bloodGroup: "",
          allergies: "",
          ownerName: "",
          species: "Dog",
          breed: "",
          notes: "",
        });
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              template.isVet
                ? "Search pet name, owner, species, phone..."
                : "Search patient name or phone..."
            }
            className="glass-input w-full rounded-2xl py-2 pl-10 pr-3 text-sm"
          />
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/20"
        >
          <Plus className="h-4 w-4" />
          Add {template.patientLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => {
          const visitCount = clinic.appointments.filter(
            (a) => a.patientId === p.id
          ).length;
          return (
            <div
              key={p.id}
              className="glass-card rounded-3xl p-5 transition hover:border-cyan-400/35"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/15 text-cyan-300">
                    {template.isVet ? (
                      <PawPrint className="h-5 w-5" />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {p.name}
                    </h3>
                    <p className="font-mono text-xs text-slate-400">{p.phone}</p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-cyan-200 tabular-nums">
                  {visitCount} visit{visitCount === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                {template.isVet ? (
                  <>
                    <div>
                      <span className="font-bold text-slate-400">Owner:</span>{" "}
                      {p.ownerName || "—"}
                    </div>
                    <div>
                      <span className="font-bold text-slate-400">Species / Breed:</span>{" "}
                      {p.species || "—"} {p.breed ? `(${p.breed})` : ""}
                    </div>
                  </>
                ) : (
                  <div className="flex gap-4">
                    <span>
                      <strong className="text-slate-400">Age:</strong> {p.age || "—"}
                    </span>
                    <span>
                      <strong className="text-slate-400">Gender:</strong> {p.gender || "—"}
                    </span>
                    {p.bloodGroup && (
                      <span>
                        <strong className="text-slate-400">Blood:</strong>{" "}
                        <span className="text-cyan-300 font-bold">{p.bloodGroup}</span>
                      </span>
                    )}
                  </div>
                )}

                {p.allergies && (
                  <div className="text-rose-300">
                    <strong>Allergies:</strong> {p.allergies}
                  </div>
                )}
                {p.notes && (
                  <p className="line-clamp-2 rounded-2xl border border-white/[0.06] bg-black/25 p-2.5 text-slate-300">
                    {p.notes}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Patient / Pet Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-card w-full max-w-lg rounded-3xl bg-[#090f1e]/95 p-6 text-white shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                Add New {template.patientLabel}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    {template.isVet ? "Pet Name" : "Full Name"}
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    WhatsApp / Phone
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {template.isVet ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Owner Name
                    </label>
                    <input
                      required
                      value={form.ownerName}
                      onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Species
                    </label>
                    <select
                      value={form.species}
                      onChange={(e) => setForm({ ...form, species: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Breed
                    </label>
                    <input
                      value={form.breed}
                      onChange={(e) => setForm({ ...form, breed: e.target.value })}
                      placeholder="e.g. Labrador"
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Age
                    </label>
                    <input
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="32"
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Gender
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-300">
                      Blood Group
                    </label>
                    <input
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                      placeholder="O+"
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Allergies
                </label>
                <input
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder="None / Penicillin / Chicken..."
                  className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">
                  Medical / History Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-bold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2 text-xs font-extrabold text-slate-950"
                >
                  {saving ? "Saving..." : `Save ${template.patientLabel}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
