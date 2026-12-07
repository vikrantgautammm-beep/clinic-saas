import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageCircle, Phone, Sparkles, Stethoscope } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import {
  AgencyHeroSpotlight,
  AgencyMarqueeStrip,
  AgencyMorphingWord,
  AgencyShowcaseFrame,
  AgencySignalBeamWorkflow,
  AgencySpotlightServices,
} from "@/components/VikraftAgencyExperience";
import { AgencyPricingSection } from "@/components/VikraftPricing";
import { VikraftIntroSplash } from "@/components/VikraftIntroSplash";
import { VikraftHeroLeadCard } from "@/components/VikraftHeroLeadCard";
import { VikraftGoogleSearchSim } from "@/components/VikraftGoogleSearchSim";
import {
  VikraftFaqSection,
  VikraftProcessSection,
} from "@/components/VikraftProcessAndFaq";
import { VikraftFounderSection } from "@/components/VikraftFounderSection";
import { ScrollReveal } from "@/components/VikraftScrollMotion";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT | Software Studio, Websites & AI Automation",
  description:
    "VIKRAFT builds custom business software, modern websites, Windows desktop apps, and 24/7 WhatsApp AI automation.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "VIKRAFT | Software Studio, Websites & AI Automation",
    description:
      "VIKRAFT builds custom business software, modern websites, Windows desktop apps, and 24/7 WhatsApp AI automation.",
    url: "/",
  },
};

export default async function VikraftAgencyHomePage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <VikraftIntroSplash />
      <MarketingHeader active="home" site={site} />

      {/* Interactive Hero with Split Lead Card + Live Auto-Cycling Showcase */}
      <AgencyHeroSpotlight>
        <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-14 pt-8 sm:pb-20 sm:pt-20">
          <BrandBackdrop variant="hero" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12">
              {/* Left Hero Copy */}
              <div className="space-y-6 text-center lg:col-span-7 lg:text-left">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF7A3D] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF7A3D]" />
                  </span>
                  {site.agencyBadge}
                </div>

                <h1 className="font-display text-[32px] font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl sm:leading-[1.06]">
                  Build, Manage &amp; Grow{" "}
                  <br />
                  <AgencyMorphingWord />.
                </h1>

                <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-lg lg:mx-0">
                  {site.agencyHeroSubtitle}
                </p>

                <div className="flex flex-col items-stretch justify-center gap-3 pt-1 sm:flex-row sm:items-center sm:gap-3.5 lg:justify-start">
                  <a
                    href={`https://wa.me/${site.whatsappDigits}?text=Hi%2C%20I%20want%20to%20build%20software%20%2F%20website%20with%20VIKRAFT`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition duration-200 hover:-translate-y-0.5 hover:bg-[#6D28D9]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Start a Project
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <Link
                    href="/clinic"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3.5 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:border-[#FF7A3D]"
                  >
                    <Stethoscope className="h-4 w-4 text-[#FF7A3D]" />
                    Explore Clinic Suite
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-[#9CA3AF] lg:justify-start">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Live in 7 working days
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Web, Mobile &amp; Windows (.exe)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Free interactive demo first
                  </span>
                </div>
              </div>

              {/* Right Interactive Audit & Demo Card */}
              <div className="lg:col-span-5">
                <VikraftHeroLeadCard whatsappDigits={site.whatsappDigits} />
              </div>
            </div>

            <AgencyShowcaseFrame />
          </div>
        </section>
      </AgencyHeroSpotlight>

      {/* Live Scrolling Capabilities Marquee */}
      <AgencyMarqueeStrip />

      {/* Animated Phone Google-Search Walkthrough */}
      <ScrollReveal variant="up">
        <VikraftGoogleSearchSim />
      </ScrollReveal>

      {/* Interactive Spotlight 3-Pillar Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
        <ScrollReveal variant="up">
          <div className="mb-12 max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              <Sparkles className="h-3.5 w-3.5" />
              What We Build
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Clean Design. Reliable Engineering.
            </h2>
          </div>
        </ScrollReveal>

        <AgencySpotlightServices />

        <ScrollReveal variant="zoom" delayMs={80}>
          <div className="mt-14">
            <AgencySignalBeamWorkflow />
          </div>
        </ScrollReveal>
      </section>

      {/* Flagship Product Highlight */}
      <ScrollReveal variant="up">
        <section className="border-y border-[#2A2D3A] bg-[#171821]/40 py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
              Flagship Product
            </span>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
              VIKRAFT Clinic Suite — Live &amp; Ready for Clinics
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#9CA3AF]">
              Our dedicated Practice Management &amp; WhatsApp AI platform for Doctors, Dentists,
              Vets &amp; Polyclinics. Start a 7-day free trial or test the live interactive demo in
              seconds.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              href="/clinic"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
            >
              Explore Clinic Suite
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:brightness-110"
            >
              Try Live Demo
            </Link>
          </div>
        </div>
        </section>
      </ScrollReveal>

      {/* Agency Engagement Packages */}
      <ScrollReveal variant="up">
        <AgencyPricingSection packages={site.agencyPackages} whatsappDigits={site.whatsappDigits} />
      </ScrollReveal>

      {/* 4-Step Process, Founder Section & Interactive FAQ */}
      <ScrollReveal variant="up">
        <VikraftProcessSection />
      </ScrollReveal>
      <ScrollReveal variant="up">
        <VikraftFounderSection whatsappDigits={site.whatsappDigits} />
      </ScrollReveal>
      <ScrollReveal variant="up">
        <VikraftFaqSection />
      </ScrollReveal>

      {/* Clean Final CTA */}
      <ScrollReveal variant="zoom">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 text-center shadow-2xl sm:p-14">
          <BrandBackdrop variant="cta" />

          <div className="relative z-10 mx-auto max-w-2xl space-y-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {site.agencyCtaTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#9CA3AF]">
              {site.agencyCtaSubtitle}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <a
                href={`https://wa.me/${site.whatsappDigits}?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: {site.contactPhone}
              </a>
              <a
                href={`tel:+${site.whatsappDigits}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:brightness-110"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
            </div>
          </div>
        </div>
        </section>
      </ScrollReveal>

      <MarketingFooter site={site} />
    </div>
  );
}
