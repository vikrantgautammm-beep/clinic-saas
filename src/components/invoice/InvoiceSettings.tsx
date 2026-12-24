"use client";

import React, { useState } from "react";
import type { InvoiceProfile } from "./InvoiceTypes";

interface Props {
  profile: InvoiceProfile;
  onRefresh: () => Promise<void>;
}

export function InvoiceSettings({ profile, onRefresh }: Props) {
  const [form, setForm] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/invoice-maker/bootstrap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await onRefresh();
        setSavedMsg("Business & Bank settings saved!");
        setTimeout(() => setSavedMsg(""), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-[#2A2D3A] bg-[#141620] p-6"
    >
      <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-3">
        <div>
          <h2 className="text-base font-black text-white">Business, GST &amp; Bank Settings</h2>
          <p className="text-xs text-zinc-400">
            These details appear automatically on all your PDF &amp; WhatsApp invoices.
          </p>
        </div>
        {savedMsg && (
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
            ✓ {savedMsg}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["businessName", "Business / Company Name"],
            ["tagline", "Tagline"],
            ["gstin", "GSTIN"],
            ["pan", "PAN Number"],
            ["phone", "Phone / WhatsApp"],
            ["email", "Billing Email"],
            ["stateName", "Home State (for CGST/SGST vs IGST)"],
            ["invoicePrefix", "Invoice Prefix (e.g. VIK-)"],
            ["bankName", "Bank Name"],
            ["accountNumber", "Account Number"],
            ["ifscCode", "IFSC Code"],
            ["upiId", "UPI ID (for instant QR/link)"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className="mb-1 block text-[11px] font-bold text-zinc-400">{label}</label>
            <input
              type="text"
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        ))}

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-zinc-400">Business Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-bold text-zinc-400">Default Notes / Terms</label>
          <input
            type="text"
            value={form.defaultNotes}
            onChange={(e) => setForm({ ...form, defaultNotes: e.target.value })}
            className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-bold text-zinc-400">Brand Accent Color</label>
          <input
            type="color"
            value={form.accentColor}
            onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
            className="h-10 w-24 cursor-pointer rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-1"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-[#7C3AED] px-6 py-3 text-xs font-extrabold text-white hover:bg-[#6D28D9] disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save Business Profile"}
      </button>
    </form>
  );
}
