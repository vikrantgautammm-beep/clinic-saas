import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  Globe,
  Layers,
  MessageCircle,
  Monitor,
  Phone,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";

export const metadata = {
  title: "VIKRAFT | Software Studio, Websites & AI Automation",
  description:
    "VIKRAFT builds custom business software, modern websites, Windows desktop apps, and 24/7 WhatsApp AI automation — home of VIKRAFT Clinic Suite.",
};

export default function VikraftAgencyHomePage() {
  const services = [
    {
      icon: Code2,
      title: "Custom SaaS & Business Portals",
      desc: "Multi-tenant cloud dashboards, role-based staff access, automated billing, and real-time analytics tailored to your workflow.",
    },
    {
      icon: Globe,
      title: "Modern Branded Websites",
      desc: "Fast, mobile-first Next.js websites with custom brand identity, Dark/Light themes, and conversion-focused interactive tools.",
    },
    {
      icon: Bot,
      title: "24/7 WhatsApp AI Agents",
      desc: "Intelligent Hinglish & English AI receptionists that answer queries, check live availability, book slots, and send alerts automatically.",
    },
    {
      icon: Monitor,
      title: "Windows Desktop Apps (.exe)",
      desc: "Lightweight installable Windows software synced live with your cloud portal and mobile devices — zero local server needed.",
    },
    {
      icon: Layers,
      title: "Brand Identity & UI Systems",
      desc: "Cohesive logos, color systems, typography, and intuitive interfaces designed so your team and customers love using them.",
    },
    {
      icon: ShieldCheck,
      title: "Cloud Hosting & Maintenance",
      desc: "Automated daily database backups, SSL security, zero-downtime updates, and dedicated WhatsApp & phone support.",
    },
  ];

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="home" />

      {/* Agency Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] py-16 sm:py-24">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
                Software Studio · Websites · AI Automation
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#FF7A3D]">
                vikraft.in
              </div>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[56px] leading-[1.08]">
              Build, Manage &amp;{" "}
              <span className="text-[#7C3AED]">Grow Your Business</span>.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              VIKRAFT is a modern technology brand building custom software, high-converting
              websites, Windows desktop apps, and 24/7 WhatsApp AI tools that help businesses
              operate faster and grow effortlessly.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20build%20custom%20software%20%2F%20website%20with%20VIKRAFT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
              >
                <MessageCircle className="h-4 w-4" />
                Start a Project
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

            <div className="flex flex-wrap gap-5 pt-2 text-sm font-semibold text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                Custom SaaS &amp; Portals
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#FF7A3D]" />
                Hinglish WhatsApp AI
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                Web + Windows (.exe)
              </span>
            </div>
          </div>

          {/* Right Studio & Flagship Product Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821]/95 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-4">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                    Flagship Product
                  </div>
                  <div className="font-display mt-0.5 text-xl font-semibold text-white">
                    VIKRAFT Clinic Suite
                  </div>
                </div>
                <span className="rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1 text-xs font-bold text-violet-200">
                  Live SaaS
                </span>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#0B0C12]">
                <img
                  src="/screenshots/overview.png"
                  alt="VIKRAFT Clinic Suite Overview"
                  className="h-auto w-full object-cover object-top"
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
                Complete practice management for Doctors, Dentists, Vets &amp; Polyclinics —
                30-sec walk-ins, 1-page A4 Bill + Rx, Windows `.exe`, and 24/7 WhatsApp AI.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/clinic"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9]"
                >
                  Open Clinic Suite
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/features"
                  className="inline-flex items-center justify-center rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-4 py-2.5 text-sm font-bold text-white hover:border-[#7C3AED]/50"
                >
                  Screenshots
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Agency Services */}
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            What VIKRAFT Builds
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            End-to-End Software, Websites &amp; AI Systems
          </h2>
          <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Whether you need a custom business portal, a high-converting website, or an automated
            WhatsApp AI system — we design, build, and host everything under one roof.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((item) => {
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
                <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Flagship Product Spotlight */}
      <section className="border-y border-[#2A2D3A] bg-[#171821]/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                <Stethoscope className="h-3.5 w-3.5" />
                Product #01 · Ready To Deploy
              </span>
              <h2 className="font-display text-3xl font-semibold text-white">
                VIKRAFT Clinic Suite
              </h2>
              <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                Our dedicated SaaS + Windows Desktop software built specifically for Indian Doctors,
                Dentists, Vets, and Polyclinics — with 7-Day Free Trial.
              </p>
              <ul className="space-y-2.5 text-sm text-slate-200">
                {[
                  "30-Sec Quick Walk-In & Automatic OPD Token Queue",
                  "Vitals, Clinical Notes & 1-Click Specialty Rx Templates",
                  "1-Page Combined A4 Bill + Rx Printing",
                  "24/7 Hinglish WhatsApp AI + 15-Min Patient Alerts",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/clinic"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white hover:bg-[#6D28D9]"
                >
                  Explore Clinic Suite
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-5 py-3 text-sm font-bold text-white hover:border-[#7C3AED]/50"
                >
                  Try Interactive Demo
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] shadow-2xl">
                <img
                  src="/screenshots/whatsapp-ai.png"
                  alt="VIKRAFT Clinic Suite WhatsApp AI Studio"
                  className="h-auto w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            Simple &amp; Fast Delivery
          </span>
          <h2 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
            From Idea to Live Launch in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Discovery & Quick Scope",
              desc: "Tell us your business workflow or product idea on WhatsApp or call — we map out screens and features in 15 minutes.",
            },
            {
              step: "02",
              title: "Custom Build & AI Integration",
              desc: "We build your branded web portal, website, Windows app, and WhatsApp AI with clean modern UI.",
            },
            {
              step: "03",
              title: "Launch & Ongoing Support",
              desc: "We deploy on fast cloud servers with daily backups, custom domain, and direct WhatsApp support.",
            },
          ].map((s) => (
            <div
              key={s.step}
              className="space-y-2 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6"
            >
              <span className="inline-block rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/15 px-2.5 py-1 font-mono text-xs font-extrabold text-violet-300">
                STEP {s.step}
              </span>
              <h3 className="font-display text-xl font-semibold text-white">{s.title}</h3>
              <p className="text-sm leading-relaxed text-[#9CA3AF]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Agency Contact CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 shadow-2xl sm:p-10">
          <BrandBackdrop variant="cta" />

          <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
                <Sparkles className="h-3.5 w-3.5" />
                Work With VIKRAFT
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Need Custom Software, a Website, or Clinic SaaS?
              </h2>
              <p className="text-base leading-relaxed text-[#9CA3AF]">
                Talk directly with our team on call or WhatsApp. Get a working prototype or start
                your 7-day free trial of VIKRAFT Clinic Suite today.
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
