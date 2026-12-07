import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Monitor,
  Phone,
  PlayCircle,
  Printer,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import {
  VikraftHeroPreview,
  VikraftSpecialtyExplorer,
} from "@/components/VikraftShowcase";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { MultiDeviceWalkthrough } from "@/components/MultiDeviceWalkthrough";
import {
  VikraftBeforeAfterComparison,
  VikraftRoiCalculator,
} from "@/components/VikraftRoiAndComparison";
import { ClinicPricingSection } from "@/components/VikraftPricing";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT Clinic Suite | Practice Management & WhatsApp AI",
  description:
    "30-second walk-in bookings, OPD token queues, vitals & 1-click Rx, 1-page A4 Bill + Rx printing, and 24/7 Hinglish WhatsApp AI for clinics.",
  alternates: { canonical: "/clinic" },
  openGraph: {
    title: "VIKRAFT Clinic Suite | Practice Management & WhatsApp AI",
    description:
      "30-second walk-in bookings, OPD token queues, vitals & 1-click Rx, 1-page A4 Bill + Rx printing, and 24/7 Hinglish WhatsApp AI for clinics.",
    url: "/clinic",
  },
};

export default async function ClinicProductPage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="clinic" site={site} />

      {/* Split Hero + Brand Wave Backdrop + Interactive Preview */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] py-16 sm:py-24">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
                {site.clinicBadge}
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#FF7A3D]">
                {site.trialBadge}
              </div>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[54px] leading-[1.08]">
              Build, Manage &amp;{" "}
              <span className="text-[#7C3AED]">
                Grow Your Clinic
              </span>
              .
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              {site.clinicHeroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
              >
                <PlayCircle className="h-4 w-4" />
                Get Started / Live Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20the%207-Day%20Free%20Trial%20of%20VIKRAFT%20for%20my%20clinic"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF7A3D]/25 transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                Book a Demo
              </a>
              <Link
                href="/features"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]/50"
              >
                Real Screenshots
              </Link>
            </div>

            <div className="rounded-2xl border border-[#2A2D3A] bg-[#171821]/85 px-4 py-3.5 text-sm text-[#9CA3AF]">
              <span className="font-bold text-white">Want a 7-Day Free Trial for your clinic?</span>{" "}
              Call{" "}
              <a href="tel:+918818980001" className="font-mono font-extrabold text-[#FF7A3D] hover:underline">
                +91 88189 80001
              </a>{" "}
              or message on WhatsApp to get your trial portal ready in minutes.
            </div>

            <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                30-Sec Quick Walk-In
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF7A3D]" />
                1-Page Bill + Rx A4 Print
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                Web &amp; Windows App
              </span>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <VikraftHeroPreview />
          </div>
        </div>
      </section>

      {/* Interactive Specialty Explorer */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-8">
        <VikraftSpecialtyExplorer />
      </section>

      {/* Core Features Grid */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              Everything A Modern Clinic Needs
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Simple for Reception. Fast for Doctors.
            </h2>
          </div>
          <Link
            href="/features"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7C3AED] hover:text-violet-300"
          >
            See Real App Screenshots
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: UserPlus,
              title: "1-Click Quick Walk-In & Tokens",
              desc: "Register a new walk-in patient and confirm their slot in one screen with automatic daily token numbers (#1, #2, #3).",
            },
            {
              icon: CalendarCheck,
              title: "Flexible Time-Slot Scheduling",
              desc: "Book single or multiple patients in the same time slot with Today's Queue, Upcoming, and Doctor-scoped filters.",
            },
            {
              icon: ClipboardList,
              title: "Vitals, Notes & 1-Click Rx",
              desc: "Record BP, Temp, SpO2, and Weight, insert common Rx templates in 1 click, and maintain clean digital visit records.",
            },
            {
              icon: Printer,
              title: "1-Page Combined Bill + Rx (A4)",
              desc: "Print a crisp full-page A4 sheet with both Prescription (or ruled writing space) and Tax Invoice together.",
            },
            {
              icon: ShieldCheck,
              title: "Role-Separated Dashboards",
              desc: "Doctors see schedules and revenue, while Front-Desk Staff handle check-ins and billing without seeing total revenue.",
            },
            {
              icon: Monitor,
              title: "Cloud + Windows Desktop App",
              desc: "Access from any phone, browser, or dedicated Windows .exe software with instant live sync across all rooms.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:-translate-y-0.5 hover:border-[#7C3AED]/60"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display mt-4 text-xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-[#2A2D3A] bg-[#171821]/50 py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              Smooth Daily Flow
            </span>
            <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
              From Check-In to Printed Bill + Rx in 3 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Reception Books Walk-In",
                desc: "Search by phone or add a new walk-in in 30 seconds — patient gets a daily Token # automatically.",
              },
              {
                step: "02",
                title: "Doctor Consults & Writes Rx",
                desc: "Doctor logs vitals, clinical findings, and taps 1-click Rx templates in their clean cabin view.",
              },
              {
                step: "03",
                title: "Print 1-Page Bill + Rx (A4)",
                desc: "Generate the GST/Cash/UPI receipt and hand over a single crisp A4 Prescription + Invoice sheet.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="space-y-2 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6"
              >
                <span className="inline-block rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 px-2.5 py-1 font-mono text-xs font-extrabold text-violet-300">
                  STEP {s.step}
                </span>
                <h3 className="font-display text-xl font-semibold text-white">
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#9CA3AF]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Windows (.exe) + Mobile Live Sync & Interactive Walkthrough */}
      <MultiDeviceWalkthrough />

      {/* Interactive ROI / Time-Saved Calculator */}
      <VikraftRoiCalculator />

      {/* Before vs After VIKRAFT Comparison */}
      <VikraftBeforeAfterComparison />

      {/* Clinic Pricing Plans */}
      <ClinicPricingSection plans={site.clinicPlans} whatsappDigits={site.whatsappDigits} />

      {/* Brand Gradient CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 shadow-2xl sm:p-10">
          <BrandBackdrop variant="cta" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FF7A3D]">
                <Sparkles className="h-3.5 w-3.5" />
                7-Day Free Trial · For Your Own Software &amp; Website
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Launch Your Clinic&apos;s Own Branded Software &amp; Website
              </h2>
              <p className="text-base leading-relaxed text-[#9CA3AF]">
                Try VIKRAFT free for 7 days! Get your dedicated clinic portal, Windows Desktop software (.exe),
                OPD token queue, and 1-page A4 Bill + Rx setup — contact us to start your trial.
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
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20VIKRAFT%20software%20%26%20website%20for%20my%20clinic"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]/50"
              >
                Clinic Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter site={site} />
    </div>
  );
}
