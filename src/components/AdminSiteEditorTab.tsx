"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Megaphone,
  RotateCcw,
  Save,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { DEFAULT_SITE_CONFIG, type VikraftSiteConfig } from "@/lib/site-config";

export function AdminSiteEditorTab() {
  const [config, setConfig] = useState<VikraftSiteConfig>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [subTab, setSubTab] = useState<"global" | "agency" | "clinic">("global");

  useEffect(() => {
    fetch("/api/site-config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.config) setConfig(d.config);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.config) setConfig(data.config);
        setStatusMsg("Published! Changes are now live on your website.");
      } else {
        setStatusMsg("Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!confirm("Reset all website text & pricing back to defaults?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/site-config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.config) setConfig(data.config);
        setStatusMsg("Reset to default VIKRAFT content.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-8 text-center text-sm text-slate-400">
        Loading Website CMS...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-300">
            <Globe className="h-3.5 w-3.5 text-[#FF7A3D]" />
            Live Website CMS
          </div>
          <h2 className="font-display mt-0.5 text-xl font-semibold text-white">
            Edit Website Copy, Contact, Banner &amp; Pricing Live
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
          >
            Preview Site
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-[#7C3AED]/30 hover:bg-[#6D28D9] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Publishing..." : "Save & Publish Live"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMsg}
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "global", label: "Contact & Banner", icon: Megaphone },
          { id: "agency", label: "Agency Page (/) & Packages", icon: Sparkles },
          { id: "clinic", label: "Clinic Suite (/clinic) & Plans", icon: Stethoscope },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Contact & Banner */}
      {subTab === "global" && (
        <div className="glass-card grid grid-cols-1 gap-4 rounded-3xl p-6 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              Display Phone Number
            </label>
            <input
              value={config.contactPhone}
              onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
              className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              WhatsApp Number (Digits with Country Code, e.g. 918818980001)
            </label>
            <input
              value={config.whatsappDigits}
              onChange={(e) => setConfig({ ...config, whatsappDigits: e.target.value })}
              className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2.5 font-mono text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              Top Strip Tagline
            </label>
            <input
              value={config.topBarText}
              onChange={(e) => setConfig({ ...config, topBarText: e.target.value })}
              className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-amber-300">
              Site-Wide Announcement Banner (Leave blank to hide)
            </label>
            <input
              value={config.announcementBanner}
              onChange={(e) => setConfig({ ...config, announcementBanner: e.target.value })}
              placeholder="e.g. 🎉 Limited Offer: Free Windows .exe & WhatsApp AI setup this week!"
              className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      )}

      {/* Tab 2: Agency Homepage */}
      {subTab === "agency" && (
        <div className="space-y-6">
          <div className="glass-card space-y-4 rounded-3xl p-6">
            <h3 className="font-display text-lg font-semibold text-white">Agency Hero &amp; CTA</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Hero Pill Badge</label>
                <input
                  value={config.agencyBadge}
                  onChange={(e) => setConfig({ ...config, agencyBadge: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Bottom CTA Title</label>
                <input
                  value={config.agencyCtaTitle}
                  onChange={(e) => setConfig({ ...config, agencyCtaTitle: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={config.agencyHeroSubtitle}
                  onChange={(e) => setConfig({ ...config, agencyHeroSubtitle: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">Bottom CTA Subtitle</label>
                <textarea
                  rows={2}
                  value={config.agencyCtaSubtitle}
                  onChange={(e) => setConfig({ ...config, agencyCtaSubtitle: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {config.agencyPackages.map((pkg, idx) => (
              <div key={idx} className="glass-card space-y-3 rounded-3xl p-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                  Package #{idx + 1}
                </div>
                <input
                  value={pkg.name}
                  onChange={(e) => {
                    const next = [...config.agencyPackages];
                    next[idx] = { ...pkg, name: e.target.value };
                    setConfig({ ...config, agencyPackages: next });
                  }}
                  placeholder="Package Name"
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs font-bold"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={pkg.price}
                    onChange={(e) => {
                      const next = [...config.agencyPackages];
                      next[idx] = { ...pkg, price: e.target.value };
                      setConfig({ ...config, agencyPackages: next });
                    }}
                    placeholder="Price"
                    className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 font-mono text-xs"
                  />
                  <input
                    value={pkg.period}
                    onChange={(e) => {
                      const next = [...config.agencyPackages];
                      next[idx] = { ...pkg, period: e.target.value };
                      setConfig({ ...config, agencyPackages: next });
                    }}
                    placeholder="Period"
                    className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <input
                  value={pkg.badge}
                  onChange={(e) => {
                    const next = [...config.agencyPackages];
                    next[idx] = { ...pkg, badge: e.target.value };
                    setConfig({ ...config, agencyPackages: next });
                  }}
                  placeholder="Badge"
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={pkg.desc}
                  onChange={(e) => {
                    const next = [...config.agencyPackages];
                    next[idx] = { ...pkg, desc: e.target.value };
                    setConfig({ ...config, agencyPackages: next });
                  }}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
                <textarea
                  rows={4}
                  value={pkg.features.join("\n")}
                  onChange={(e) => {
                    const next = [...config.agencyPackages];
                    next[idx] = {
                      ...pkg,
                      features: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setConfig({ ...config, agencyPackages: next });
                  }}
                  placeholder="One feature per line"
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Clinic Suite */}
      {subTab === "clinic" && (
        <div className="space-y-6">
          <div className="glass-card space-y-4 rounded-3xl p-6">
            <h3 className="font-display text-lg font-semibold text-white">Clinic Suite Hero</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Clinic Pill Badge</label>
                <input
                  value={config.clinicBadge}
                  onChange={(e) => setConfig({ ...config, clinicBadge: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Trial Badge</label>
                <input
                  value={config.trialBadge}
                  onChange={(e) => setConfig({ ...config, trialBadge: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">Clinic Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={config.clinicHeroSubtitle}
                  onChange={(e) => setConfig({ ...config, clinicHeroSubtitle: e.target.value })}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {config.clinicPlans.map((plan, idx) => (
              <div key={idx} className="glass-card space-y-3 rounded-3xl p-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-violet-300">
                  Clinic Plan #{idx + 1}
                </div>
                <input
                  value={plan.name}
                  onChange={(e) => {
                    const next = [...config.clinicPlans];
                    next[idx] = { ...plan, name: e.target.value };
                    setConfig({ ...config, clinicPlans: next });
                  }}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs font-bold"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={plan.price}
                    onChange={(e) => {
                      const next = [...config.clinicPlans];
                      next[idx] = { ...plan, price: e.target.value };
                      setConfig({ ...config, clinicPlans: next });
                    }}
                    className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 font-mono text-xs"
                  />
                  <input
                    value={plan.period}
                    onChange={(e) => {
                      const next = [...config.clinicPlans];
                      next[idx] = { ...plan, period: e.target.value };
                      setConfig({ ...config, clinicPlans: next });
                    }}
                    className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <input
                  value={plan.badge}
                  onChange={(e) => {
                    const next = [...config.clinicPlans];
                    next[idx] = { ...plan, badge: e.target.value };
                    setConfig({ ...config, clinicPlans: next });
                  }}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={plan.desc}
                  onChange={(e) => {
                    const next = [...config.clinicPlans];
                    next[idx] = { ...plan, desc: e.target.value };
                    setConfig({ ...config, clinicPlans: next });
                  }}
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
                <textarea
                  rows={4}
                  value={plan.features.join("\n")}
                  onChange={(e) => {
                    const next = [...config.clinicPlans];
                    next[idx] = {
                      ...plan,
                      features: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setConfig({ ...config, clinicPlans: next });
                  }}
                  placeholder="One feature per line"
                  className="border border-[#2A2D3A] bg-[#0B0C12] text-white placeholder-slate-500 focus:border-[#7C3AED] focus:outline-none w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
