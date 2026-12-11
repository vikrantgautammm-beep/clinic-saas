import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChefHat,
  Flame,
  MessageCircle,
  Monitor,
  Printer,
  Sparkles,
  TabletSmartphone,
  Tv,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { QsrKioskDemo } from "@/components/QsrKioskDemo";
import { ScrollReveal } from "@/components/VikraftScrollMotion";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT QSR Kiosk — Self-Ordering Kiosk, Kitchen KDS & Token TV",
  description:
    "McDonald's & KFC-style self-ordering touch kiosks, kitchen display system (KDS), live pickup token TV board, and WhatsApp order alerts for big restaurants & cafes.",
  alternates: { canonical: "/qsr" },
  openGraph: {
    title: "VIKRAFT QSR Kiosk — Self-Ordering Kiosk, Kitchen KDS & Token TV",
    description:
      "Cut counter queues by 60% and boost combo upsells by +28% with VIKRAFT Touch Kiosks, KDS & Pickup Token Displays.",
    url: "/qsr",
  },
};

const HARDWARE_AND_FEATURES = [
  {
    icon: TabletSmartphone,
    title: "Self-Ordering Touch Kiosks",
    desc: "Runs on Android/Windows touch stands — Veg/Non-Veg filters, smart combo upsells, and instant UPI QR payments.",
  },
  {
    icon: ChefHat,
    title: "Paperless Kitchen KDS",
    desc: "Chefs see live incoming tokens sorted by Dine-In/Takeaway with 1-tap Ready buttons & KOT printer backup.",
  },
  {
    icon: Tv,
    title: "Live Pickup Token TV Board",
    desc: "Big-screen Preparing vs Ready-for-Pickup display synced in <1 second so crowds never block the counter.",
  },
  {
    icon: Printer,
    title: "Thermal KOT + GST Bill Print",
    desc: "Instant 80mm thermal slip printing at counter or kitchen alongside digital WhatsApp receipts.",
  },
  {
    icon: Bot,
    title: "WhatsApp Order Ready Alerts",
    desc: "Optional WhatsApp ping when Token #108 is ready — perfect for food courts and busy weekend rushes.",
  },
  {
    icon: Monitor,
    title: "Multi-Outlet Owner Dashboard",
    desc: "Track live sales, peak hours, top-selling combos, and cashier shifts from your phone anywhere.",
  },
];

export default async function QsrProductPage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="qsr" site={site} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-14 pt-12 sm:pb-20 sm:pt-20">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-8">
          <div className="mx-auto max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-4 py-1.5 text-xs font-bold text-orange-200">
              <Flame className="h-3.5 w-3.5 text-[#FF7A3D]" />
              VIKRAFT QSR &amp; KIOSK SUITE (McD / KFC STYLE)
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Self-Ordering Touch Kiosks,{" "}
              <span className="text-[#7C3AED]">Kitchen KDS</span> &amp; Live Token TVs.
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              Give your restaurant, burger chain, or food court the McDonald&apos;s &amp; KFC
              ordering experience — cut billing queues by 60% and boost combo upsells automatically.
            </p>

            <div className="flex flex-col items-stretch justify-center gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                href="/qsr-app"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A3D] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/30 transition hover:-translate-y-0.5 hover:bg-[#ff6a26]"
              >
                <Monitor className="h-4 w-4" />
                Launch Full QSR Software
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#qsr-demo"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
              >
                <Sparkles className="h-4 w-4" />
                Try Quick Sample
              </a>
              <a
                href={`https://wa.me/${site.whatsappDigits}?text=Hi%20VIKRAFT%2C%20I%20want%20a%20McD%2FKFC-style%20QSR%20Kiosk%20%26%20Token%20system%20for%20my%20restaurant`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:border-[#FF7A3D]"
              >
                <MessageCircle className="h-4 w-4 text-[#FF7A3D]" />
                Get QSR Quote on WhatsApp
              </a>
            </div>
          </div>

          {/* 3 Impact Stat Pills */}
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { val: "60% Faster", label: "Counter Queue Clearance" },
              { val: "+28% AOV", label: "Smart Combo & Fries Upsells" },
              { val: "< 1 Sec", label: "Kiosk → Kitchen → TV Sync" },
            ].map((st) => (
              <div
                key={st.label}
                className="rounded-2xl border border-[#2A2D3A] bg-[#171821]/90 px-4 py-4"
              >
                <div className="font-mono text-2xl font-extrabold text-[#FF7A3D]">
                  {st.val}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[#9CA3AF]">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3-Screen Sample */}
      <QsrKioskDemo />

      {/* Features & Hardware */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
        <ScrollReveal variant="up">
          <div className="mb-10 max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              Complete QSR Stack
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything a High-Volume Restaurant Needs
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {HARDWARE_AND_FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <ScrollReveal key={f.title} variant="up" delayMs={(idx % 3) * 80}>
                <div className="h-full rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 transition hover:-translate-y-1 hover:border-[#7C3AED]/60">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3AED]/35 bg-[#7C3AED]/15 text-violet-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display mt-5 text-xl font-bold text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">{f.desc}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <ScrollReveal variant="zoom">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 text-center shadow-2xl sm:p-14">
            <BrandBackdrop variant="cta" />
            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Want VIKRAFT QSR Kiosk With Your Restaurant Brand?
              </h2>
              <p className="text-base leading-relaxed text-[#9CA3AF]">
                We customize the entire Kiosk UI, Kitchen KDS, Pickup TV screen, and UPI flow
                with your logo and menu in 7–10 days.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <a
                  href={`https://wa.me/${site.whatsappDigits}?text=Hi%20VIKRAFT%2C%20I%20want%20to%20launch%20VIKRAFT%20QSR%20Kiosk%20for%20my%20restaurant`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Live QSR Demo
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-6 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]"
                >
                  Explore All Services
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
