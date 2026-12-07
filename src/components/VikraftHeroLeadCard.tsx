"use client";

import React, { useState } from "react";
import { ArrowRight, BellRing, CheckCircle2, Sparkles } from "lucide-react";

const PROJECT_TYPES = [
  "Clinic Software",
  "Business Website",
  "Custom SaaS",
  "WhatsApp AI",
];

export function VikraftHeroLeadCard({ whatsappDigits }: { whatsappDigits: string }) {
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("Clinic Software");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      `Hi VIKRAFT! I want a free live demo / website & software report.`,
      `Name: ${name || "Not specified"}`,
      `Clinic / Business: ${org || "Not specified"}`,
      `City: ${city || "Not specified"}`,
      `Phone: ${phone || "Not specified"}`,
      `Interested In: ${category}`,
    ];
    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="relative mx-auto w-full max-w-md lg:ml-auto lg:mr-0">
      {/* Floating Live Notification Pill — Top Left */}
      <div className="vikraft-float-slow pointer-events-none -top-5 -left-4 z-20 hidden rounded-2xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2 shadow-xl shadow-black/40 sm:absolute sm:flex sm:items-center sm:gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
        </span>
        <div className="text-left">
          <div className="text-[11px] font-bold text-white">New WhatsApp Booking</div>
          <div className="text-[10px] text-[#9CA3AF]">Token #1 · Aarav Sharma</div>
        </div>
      </div>

      {/* Floating Live Notification Pill — Bottom Right */}
      <div className="vikraft-float-reverse pointer-events-none -bottom-4 -right-3 z-20 hidden rounded-2xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2 shadow-xl shadow-black/40 sm:absolute sm:flex sm:items-center sm:gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#FF7A3D]/20 text-[#FF7A3D]">
          <BellRing className="h-4 w-4" />
        </span>
        <div className="text-left">
          <div className="text-[11px] font-bold text-white">15-Min Turn Alert Sent</div>
          <div className="text-[10px] text-[#9CA3AF]">Synced across PC &amp; Mobile</div>
        </div>
      </div>

      {/* Main Free Report / Demo Card */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 shadow-2xl shadow-black/50"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1 text-[11px] font-bold text-violet-200">
            <Sparkles className="h-3 w-3 text-[#FF7A3D]" />
            Free · 30 Seconds
          </span>
          <span className="text-[11px] font-semibold text-[#9CA3AF]">
            Direct on WhatsApp
          </span>
        </div>

        <h3 className="font-display text-xl font-bold leading-snug text-white">
          Get a free demo &amp; growth audit for your clinic or business
        </h3>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          See how your patients or customers find you on Google &amp; book on WhatsApp.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9CA3AF]">
              Your name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Rohan Sharma"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9CA3AF]">
              Clinic / Business name
            </label>
            <input
              type="text"
              required
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="e.g. Aarogya Care"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9CA3AF]">
              Area &amp; City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Indiranagar, BLR"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#9CA3AF]">
              WhatsApp number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 10-digit number"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3.5">
          <div className="mb-1.5 text-[11px] font-semibold text-[#9CA3AF]">
            What do you need?
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PROJECT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCategory(t)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  category === t
                    ? "bg-[#7C3AED] text-white"
                    : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:border-[#7C3AED]/50 hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
        >
          Get Free Demo on WhatsApp
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
