import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Code2,
  Globe,
  MessageCircle,
  Phone,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { AgencyShowcaseFrame } from "@/components/VikraftAgencyExperience";

export const metadata = {
  title: "VIKRAFT | Software Studio, Websites & AI Automation",
  description:
    "VIKRAFT builds custom business software, modern websites, Windows desktop apps, and 24/7 WhatsApp AI automation.",
};

export default function VikraftAgencyHomePage() {
  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="home" />

      {/* Clean Centered Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-20 pt-16 sm:pt-24">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
              VIKRAFT · Software, Websites &amp; AI Studio
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl leading-[1.06]">
              Build, Manage &amp;{" "}
              <span className="text-[#7C3AED]">Grow Your Business</span>.
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              We craft fast, modern software, branded websites, and 24/7 WhatsApp AI systems —
              designed cleanly and built to scale your operations effortlessly.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20build%20software%20%2F%20website%20with%20VIKRAFT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-4 w-4" />
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/clinic"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3.5 text-sm font-bold text-white transition hover:border-[#FF7A3D]"
              >
                <Stethoscope className="h-4 w-4 text-[#FF7A3D]" />
                Explore Clinic Suite
              </Link>
            </div>
          </div>

          {/* Single Sleek Visual Product Showcase */}
          <AgencyShowcaseFrame />
        </div>
      </section>

      {/* Clean 3-Pillar Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
        <div className="mb-12 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            What We Build
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Clean Design. Reliable Engineering.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              num: "01",
              icon: Code2,
              title: "Custom Software & SaaS",
              desc: "End-to-end cloud portals, role-based dashboards, automated billing, and Windows desktop apps (.exe) tailored to your business.",
            },
            {
              num: "02",
              icon: Globe,
              title: "Websites & Brand Systems",
              desc: "High-converting, mobile-first websites with cohesive brand identity, Dark & Light themes, and instant WhatsApp lead capture.",
            },
            {
              num: "03",
              icon: Bot,
              title: "WhatsApp AI & Automation",
              desc: "24/7 Hinglish & English AI agents that answer customer questions, book appointments, and send automated reminders.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 transition hover:-translate-y-1 hover:border-[#7C3AED]/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#9CA3AF]">{item.num}</span>
                </div>
                <h3 className="font-display mt-6 text-2xl font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Flagship Product Highlight */}
      <section className="border-y border-[#2A2D3A] bg-[#171821]/40 py-20">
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 hover:bg-[#6D28D9]"
            >
              Explore Clinic Suite
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-bold text-white hover:brightness-110"
            >
              Try Live Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 text-center shadow-2xl sm:p-14">
          <BrandBackdrop variant="cta" />

          <div className="relative z-10 mx-auto max-w-2xl space-y-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Ready to Build Something Great?
            </h2>
            <p className="text-base leading-relaxed text-[#9CA3AF]">
              Let&apos;s talk about your website, custom software, or clinic setup. Reach us
              directly on WhatsApp or call.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: +91 88189 80001
              </a>
              <a
                href="tel:+918818980001"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
