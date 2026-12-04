import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Cpu,
  Globe,
  Layers,
  MessageCircle,
  Monitor,
  Phone,
  PlayCircle,
  Sparkles,
  Stethoscope,
  Zap,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import {
  AgencyFlagshipProductShowcase,
  AgencyHeroConsole,
  AgencyProjectScopeBuilder,
} from "@/components/VikraftAgencyExperience";

export const metadata = {
  title: "VIKRAFT | Software Studio, Websites & AI Automation",
  description:
    "VIKRAFT is a developer-led software studio building custom SaaS portals, modern websites, Windows desktop apps, and 24/7 WhatsApp AI automation — home of VIKRAFT Clinic Suite.",
};

export default function VikraftAgencyHomePage() {
  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="home" />

      {/* Developer-Grade Agency Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] py-16 sm:py-24">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
                Developer-Led Software &amp; AI Studio
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3.5 py-1.5 font-mono text-xs font-extrabold text-[#FF7A3D]">
                vikraft.in
              </div>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] leading-[1.06]">
              Build, Manage &amp;{" "}
              <span className="text-[#7C3AED]">Grow Your Business</span>.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              We engineer high-speed SaaS portals, modern brand websites, Windows desktop apps, and
              24/7 Hinglish WhatsApp AI agents — built to ship fast and scale cleanly.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#scope-builder"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
              >
                <Zap className="h-4 w-4" />
                Scope Your Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/clinic"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF7A3D]/25 transition hover:brightness-110"
              >
                <Stethoscope className="h-4 w-4" />
                Explore Clinic Suite
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]/50"
              >
                <PlayCircle className="h-4 w-4 text-[#7C3AED]" />
                Live Demo
              </Link>
            </div>

            {/* Proof Metrics Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { val: "7–14 Days", label: "MVP Launch" },
                { val: "Web + .exe", label: "Multi-Platform" },
                { val: "24/7 AI", label: "Hinglish + English" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl border border-[#2A2D3A] bg-[#171821]/85 px-3.5 py-3"
                >
                  <div className="font-mono text-sm font-extrabold text-white sm:text-base">
                    {m.val}
                  </div>
                  <div className="text-xs font-medium text-[#9CA3AF]">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Developer Studio Console */}
          <div className="lg:col-span-6">
            <AgencyHeroConsole />
          </div>
        </div>
      </section>

      {/* Bento Grid Engineering Capabilities */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              Engineering Capabilities
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Built Like a Product Company. Shipped Like an Agency.
            </h2>
          </div>
          <span className="rounded-full border border-[#2A2D3A] bg-[#171821] px-4 py-1.5 font-mono text-xs font-bold text-[#9CA3AF]">
            Next.js · TypeScript · PostgreSQL · Electron · AI
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Bento Wide Card 1: WhatsApp AI */}
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60 sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
                <Bot className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-[#FF7A3D]/35 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-extrabold text-[#FF7A3D]">
                Most Requested
              </span>
            </div>
            <h3 className="font-display mt-4 text-2xl font-semibold text-white">
              24/7 WhatsApp AI Agents &amp; Workflow Automation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              We connect Meta WhatsApp Cloud API with Groq / Gemini / OpenAI so your business
              replies naturally in English &amp; Hinglish, checks live slots, books/cancels
              appointments, collects customer data, and triggers automated reminders.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-xs">
              {["1. Incoming Msg", "→", "2. AI Intent + DB Check", "→", "3. Auto-Book & Alert"].map(
                (step, i) =>
                  step === "→" ? (
                    <span key={i} className="text-[#FF7A3D] font-bold">
                      →
                    </span>
                  ) : (
                    <span
                      key={step}
                      className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-1.5 font-semibold text-white"
                    >
                      {step}
                    </span>
                  )
              )}
            </div>
          </div>

          {/* Bento Card 2: Full-Stack SaaS */}
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60 sm:p-7 lg:col-span-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
              <Code2 className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-2xl font-semibold text-white">
              Multi-Tenant SaaS &amp; Portals
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Role-separated dashboards (Admin, Manager, Staff, Client), GST/UPI invoicing, A4 PDF
              printing, and isolated PostgreSQL databases.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px]">
              {["Next.js 15", "Prisma", "Supabase", "RBAC Auth"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#2A2D3A] bg-[#0B0C12] px-2.5 py-1 text-violet-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Bento Card 3: Brand Websites */}
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60 lg:col-span-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF7A3D]/30 bg-[#FF7A3D]/15 text-[#FF7A3D]">
              <Globe className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-xl font-semibold text-white">
              Conversion Websites
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              Custom brand identity, Dark/Light mode, interactive ROI calculators, and personalized
              outreach demo links.
            </p>
          </div>

          {/* Bento Card 4: Windows Desktop */}
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60 lg:col-span-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
              <Monitor className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-xl font-semibold text-white">
              Windows Desktop (.exe)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              Installable `.exe` software for counters &amp; offices — synced live with cloud and
              mobile every few seconds.
            </p>
          </div>

          {/* Bento Card 5: Brand & Cloud */}
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:border-[#7C3AED]/60 lg:col-span-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FF7A3D]/30 bg-[#FF7A3D]/15 text-[#FF7A3D]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-display mt-4 text-xl font-semibold text-white">
              UI Systems &amp; Hosting
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              Clean typography, SSL security, daily cloud backups, and zero-downtime GitHub-to-Vercel
              pipelines.
            </p>
          </div>
        </div>
      </section>

      {/* Flagship Product Interactive Switcher */}
      <section className="border-y border-[#2A2D3A] bg-[#171821]/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <AgencyFlagshipProductShowcase />
        </div>
      </section>

      {/* Interactive Project Scope Builder */}
      <section id="scope-builder" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <AgencyProjectScopeBuilder />
      </section>

      {/* Direct Contact Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 shadow-2xl sm:p-10">
          <BrandBackdrop variant="cta" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
                <Cpu className="h-3.5 w-3.5" />
                Direct Engineering Desk
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Talk Directly With the Developer Building Your Product
              </h2>
              <p className="text-base leading-relaxed text-[#9CA3AF]">
                No middlemen, no slow agency layers — call or WhatsApp{" "}
                <strong className="text-white">+91 88189 80001</strong> to discuss your software,
                website, or clinic trial.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="tel:+918818980001"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
              >
                <Phone className="h-4 w-4" />
                Call: 8818980001
              </a>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Now
              </a>
              <Link
                href="/clinic"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]/50"
              >
                <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                Clinic Suite
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
