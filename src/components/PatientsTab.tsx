"use client";

import React, { useState } from "react";
import { Edit3, PawPrint, Plus, Search, Trash2, User, X } from "lucide-react";
import type { ClinicDetail, Patient } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";

interface PatientsTabProps {
  clinic: ClinicDetail;
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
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
};

export function PatientsTab({ clinic, onRefresh }: PatientsTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = clinic.patients.filter((p) => {
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.ownerName.toLowerCase().includes(q) ||
      p.species.toLowerCase().includes(q)
    );
  });

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(p: Patient) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      phone: p.phone,
      email: p.email || "",
      age: p.age || "",
      gender: p.gender || "Male",
      bloodGroup: p.bloodGroup || "",
      allergies: p.allergies || "",
      ownerName: p.ownerName || "",
      species: p.species || "Dog",
      breed: p.breed || "",
      notes: p.notes || "",
    });
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinic.id}/patients`, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      });
      if (res.ok) {
        setShowModal(false);
        setEditingId(null);
        setForm(EMPTY_FORM);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(patientId: string) {
    if (!confirm(`Delete this ${template.patientLabel.toLowerCase()} record?`)) return;
    await fetch(`/api/clinics/${clinic.id}/patients?patientId=${patientId}`, {
      method: "DELETE",
    });
    await onRefresh();
  }

  return (
    <div className="space-y-5">
      <div className="glass-card-light flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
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
            className="glass-input-light w-full rounded-2xl py-2 pl-10 pr-3 text-sm"
          />
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/20"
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
              className="glass-card-light flex flex-col justify-between rounded-3xl p-5 transition hover:border-sky-300"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-700">
                      {template.isVet ? (
                        <PawPrint className="h-5 w-5" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {p.name}
                      </h3>
                      <p className="font-mono text-xs text-slate-500">{p.phone}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-800 tabular-nums">
                    {visitCount} visit{visitCount === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  {template.isVet ? (
                    <>
                      <div>
                        <span className="font-bold text-slate-800">Owner:</span>{" "}
                        {p.ownerName || "—"}
                      </div>
                      <div>
                        <span className="font-bold text-slate-800">Species / Breed:</span>{" "}
                        {p.species || "—"} {p.breed ? `(${p.breed})` : ""}
                      </div>
                    </>
                  ) : (
                    <div className="flex gap-4">
                      <span>
                        <strong className="text-slate-800">Age:</strong> {p.age || "—"}
                      </span>
                      <span>
                        <strong className="text-slate-800">Gender:</strong> {p.gender || "—"}
                      </span>
                      {p.bloodGroup && (
                        <span>
                          <strong className="text-slate-800">Blood:</strong>{" "}
                          <span className="font-bold text-sky-700">{p.bloodGroup}</span>
                        </span>
                      )}
                    </div>
                  )}

                  {p.allergies && (
                    <div className="text-rose-700">
                      <strong>Allergies:</strong> {p.allergies}
                    </div>
                  )}
                  {p.notes && (
                    <p className="line-clamp-2 rounded-2xl border border-slate-200/80 bg-slate-50 p-2.5 text-slate-600">
                      {p.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
                <button
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                {editingId ? `Edit ${template.patientLabel}` : `Add New ${template.patientLabel}`}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {template.isVet ? "Pet Name" : "Full Name"}
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    WhatsApp / Phone
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {template.isVet ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Owner Name
                    </label>
                    <input
                      required
                      value={form.ownerName}
                      onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Species
                    </label>
                    <select
                      value={form.species}
                      onChange={(e) => setForm({ ...form, species: e.target.value })}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Breed
                    </label>
                    <input
                      value={form.breed}
                      onChange={(e) => setForm({ ...form, breed: e.target.value })}
                      placeholder="e.g. Labrador"
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Age
                    </label>
                    <input
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="32"
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Gender
                    </label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Blood Group
                    </label>
                    <input
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                      placeholder="O+"
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Allergies
                </label>
                <input
                  value={form.allergies}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value })}
                  placeholder="None / Penicillin / Chicken..."
                  className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Medical / History Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white"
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
