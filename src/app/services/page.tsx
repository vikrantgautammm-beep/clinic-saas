import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { AgencySignalBeamWorkflow } from "@/components/VikraftAgencyExperience";
import { AgencyPricingSection } from "@/components/VikraftPricing";
import { VikraftProcessSection } from "@/components/VikraftProcessAndFaq";
import { VikraftServicesShowcase } from "@/components/VikraftServicesShowcase";
import { ScrollReveal } from "@/components/VikraftScrollMotion";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Services — Custom Software, Websites & WhatsApp AI | VIKRAFT",
  description:
    "Explore VIKRAFT services: custom SaaS portals, high-converting business websites, Windows (.exe) desktop apps, 24/7 Hinglish WhatsApp AI automation, and technical SEO.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Our Services — Custom Software, Websites & WhatsApp AI | VIKRAFT",
    description:
      "Custom SaaS portals, modern websites, Windows (.exe) desktop software, and 24/7 Hinglish WhatsApp AI built for Indian businesses & clinics.",
    url: "/services",
  },
};

const INDUSTRIES = [
  "Clinics & Hospitals",
  "Dental & Vet Studios",
  "Coaching & Institutes",
  "Salons & Gyms",
  "Real Estate & Agencies",
  "Retail & D2C Brands",
];

export default async function ServicesPage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="services" site={site} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-14 pt-12 sm:pb-20 sm:pt-20">
        <BrandBackdrop variant="hero" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-8">
          <div className="mx-auto max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
              VIKRAFT Software &amp; AI Studio
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Everything We Build to{" "}
              <span className="text-[#7C3AED]">Automate &amp; Scale</span> Your Business.
            </h1>
            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              From custom SaaS platforms and modern websites to Windows desktop apps (.exe) and
              24/7 Hinglish WhatsApp AI — engineered end-to-end in 7 to 14 days.
            </p>
            <div className="flex flex-col items-stretch justify-center gap-3 pt-2 sm:flex-row sm:items-center">
              <a
                href={`https://wa.me/${site.whatsappDigits}?text=Hi%2C%20I%20want%20to%20discuss%20custom%20software%20or%20website%20services%20with%20VIKRAFT`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-4 w-4" />
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:border-[#FF7A3D]"
              >
                View Packages
              </a>
            </div>
          </div>

          {/* Industries Strip */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
            {INDUSTRIES.map((ind) => (
              <span
                key={ind}
                className="rounded-full border border-[#2A2D3A] bg-[#171821]/85 px-4 py-1.5 text-xs font-bold text-slate-200"
              >
                {ind}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Interactive Spotlight Services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
        <ScrollReveal variant="up">
          <div className="mb-10 max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              <Sparkles className="h-3.5 w-3.5" />
              Capabilities
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              6 Core Services. Built Under One Roof.
            </h2>
            <p className="text-base leading-relaxed text-[#9CA3AF]">
              Pick a single service or combine Website + Custom Software + WhatsApp AI into one
              unified system.
            </p>
          </div>
        </ScrollReveal>

        <VikraftServicesShowcase whatsappDigits={site.whatsappDigits} />
      </section>

      {/* Flagship Product Cross-Link */}
      <ScrollReveal variant="up">
        <section className="border-y border-[#2A2D3A] bg-[#171821]/40 py-14 sm:py-16">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-8 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                <Stethoscope className="h-3.5 w-3.5" />
                Flagship Product
              </span>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Looking for Ready-to-Use Clinic Software?
              </h2>
              <p className="max-w-2xl text-sm text-[#9CA3AF] sm:text-base">
                VIKRAFT Clinic Suite is live and ready with OPD Queue, 1-Page A4 Bill+Rx, and
                WhatsApp AI — start a 7-day free trial today.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/clinic"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
              >
                Explore Clinic Suite
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3 text-sm font-bold text-white transition hover:border-[#FF7A3D]"
              >
                Try Live Demo
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Live Signal Workflow & Process */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-8 sm:pt-20">
        <ScrollReveal variant="zoom">
          <AgencySignalBeamWorkflow />
        </ScrollReveal>
      </section>

      <ScrollReveal variant="up">
        <VikraftProcessSection />
      </ScrollReveal>

      {/* Engagement Packages */}
      <ScrollReveal variant="up">
        <AgencyPricingSection
          packages={site.agencyPackages}
          whatsappDigits={site.whatsappDigits}
        />
      </ScrollReveal>

      {/* Final CTA */}
      <ScrollReveal variant="zoom">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 text-center shadow-2xl sm:p-14">
            <BrandBackdrop variant="cta" />
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {site.agencyCtaTitle}
              </h2>
              <p className="text-base leading-relaxed text-[#9CA3AF]">
                {site.agencyCtaSubtitle}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <a
                  href={`https://wa.me/${site.whatsappDigits}?text=Hi%2C%20I%20want%20to%20start%20a%20project%20with%20VIKRAFT`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-6 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]"
                >
                  Portal Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <MarketingFooter site={site} />
    </div>
  );
}
