import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tv,
  Video,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { ScrollReveal } from "@/components/VikraftScrollMotion";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT Invoice Maker — For Influencers, Creators & Businesses",
  description:
    "Send brand collab invoices, take instant UPI QR payments, save cloud history, and export GST or PAN-only A4 PDFs in 30 seconds.",
  alternates: { canonical: "/invoice-maker" },
  openGraph: {
    title: "VIKRAFT Invoice Maker — Creator & Business Billing Suite",
    description:
      "Brand Reel & YouTube collab presets, scannable UPI QR on every invoice, PAN-only Non-GST mode, TDS notes, and WhatsApp sharing.",
    url: "/invoice-maker",
  },
};

const CREATOR_PERKS = [
  {
    icon: Video,
    badge: "1-Click Presets",
    title: "Reel, YouTube & UGC Templates",
    desc: "Pre-filled deliverables for Sponsored Reels, Story Links, YouTube Integrations, and 90-Day Paid Whitelisting Rights.",
  },
  {
    icon: QrCode,
    badge: "Get Paid Faster",
    title: "Live UPI QR + Pay Link on PDF",
    desc: "Every unpaid invoice embeds a scannable UPI QR code & deep link so brands and agencies pay via GPay/PhonePe in seconds.",
  },
  {
    icon: ShieldCheck,
    badge: "No GST Needed",
    title: "PAN-Only Creator Mode",
    desc: "Under ₹20L turnover? Switch to Non-GST Individual mode with your PAN Card, SAC 998361, and 1-tap 10% TDS (194J) notes.",
  },
  {
    icon: Sparkles,
    badge: "Zero Follow-Up Stress",
    title: "50% Advance + Cloud History",
    desc: "Track Pending vs Paid brand deals, send 1-click WhatsApp payment reminders, and save every invoice safely in the cloud.",
  },
];

const CORE_FEATURES = [
  {
    icon: IndianRupee,
    title: "Auto CGST / SGST & IGST",
    desc: "Switch effortlessly between Non-GST Creator Bills, Intra-State (CGST + SGST), and Inter-State (IGST) with Rupee words.",
  },
  {
    icon: FileText,
    title: "4 Document Modes",
    desc: "Create Tax Invoices, Proforma Advance Bills, Rate Card Quotations, and Payment Receipts in 3 clean templates.",
  },
  {
    icon: Printer,
    title: "Crisp A4 Print & PDF",
    desc: "Export clean A4 PDFs with your logo accent, bank A/C, IFSC, UPI QR, and Authorized Signatory block.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp Billing Share",
    desc: "Send invoice summary, due date, and UPI handle straight to the brand manager's WhatsApp in one tap.",
  },
  {
    icon: Camera,
    title: "Creator & Agency Ready",
    desc: "Built for Instagram Creators, YouTubers, UGC Artists, Podcast Hosts, Agencies, Clinics, and SMEs.",
  },
  {
    icon: Tv,
    title: "Instant Cloud Sync",
    desc: "Access your saved invoices anytime, duplicate past deals in 1 click, and mark payments Paid as soon as they land.",
  },
];

export default async function InvoiceMakerPage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="invoice" site={site} />

      {/* Split Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-16 pt-12 sm:pb-20 sm:pt-16">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Copy */}
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#FF7A3D]" />
              FOR INFLUENCERS, CREATORS &amp; BUSINESSES
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Send Brand Invoices,{" "}
              <span className="text-[#FF7A3D]">Collect UPI</span> &amp; Save Every Deal.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              Whether you&apos;re an Instagram Creator billing a brand collab or a business sending
              GST Tax Invoices — create A4 PDFs with scannable UPI QR codes, save cloud history, and
              share on WhatsApp in 30 seconds.
            </p>

            {/* Dual Mode Launch CTAs */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link
                href="/invoice-app?preset=influencer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/30 transition hover:-translate-y-0.5 hover:bg-[#ff6a26]"
              >
                <Sparkles className="h-4 w-4" />
                Open Creator / Influencer Mode
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/invoice-app"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
              >
                Open Business GST Mode
              </Link>
            </div>

            {/* Who uses it chips */}
            <div className="flex flex-wrap gap-2 pt-2">
              {[
                "Instagram Creators",
                "YouTubers",
                "UGC Artists",
                "Talent Agencies",
                "Freelancers",
                "Clinics & SMEs",
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#2A2D3A] bg-[#141620] px-3 py-1 text-xs font-semibold text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Live Influencer Invoice Showcase Card */}
          <div className="relative">
            <div className="rounded-3xl border border-[#2A2D3A] bg-white p-6 text-zinc-900 shadow-2xl">
              <div className="flex items-start justify-between border-b-2 border-[#7C3AED] pb-4">
                <div>
                  <p className="text-base font-black text-zinc-900">@AaravCreates Studio</p>
                  <p className="text-[11px] text-zinc-500">Lifestyle &amp; Tech Creator • PAN: ABCDE1234F</p>
                </div>
                <div className="text-right">
                  <span className="rounded bg-[#7C3AED] px-2 py-0.5 text-[10px] font-black text-white">
                    CREATOR INVOICE
                  </span>
                  <p className="mt-1 font-mono text-sm font-black">VIK-108</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase text-zinc-400">Brand / Agency</p>
                  <p className="font-extrabold text-zinc-900">GlowUp Skincare India</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                  50% ADVANCE DUE
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between border-b border-zinc-200 pb-2">
                  <span className="font-semibold text-zinc-800">1x Sponsored Instagram Reel</span>
                  <span className="font-bold text-zinc-900">₹25,000</span>
                </div>
                <div className="flex justify-between border-b border-zinc-200 pb-2">
                  <span className="font-semibold text-zinc-800">2x Story Frames + Link Sticker</span>
                  <span className="font-bold text-zinc-900">₹8,000</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-black text-zinc-900">
                  <span>Total Payable</span>
                  <span className="text-[#7C3AED]">₹33,000</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-white">
                    <QrCode className="h-7 w-7" />
                  </div>
                  <div className="text-[11px]">
                    <p className="font-extrabold text-zinc-900">Scan UPI QR to Pay Instantly</p>
                    <p className="text-zinc-500">GPay • PhonePe • Paytm • NEFT</p>
                  </div>
                </div>
                <Link
                  href="/invoice-app?preset=influencer"
                  className="rounded-xl bg-[#FF7A3D] px-3 py-2 text-[11px] font-extrabold text-white hover:bg-[#ff6a26]"
                >
                  Try This →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Built for Influencers & Creators */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <ScrollReveal>
          <div className="mb-10 text-center">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF7A3D]">
              CREATOR BILLING TOOLKIT
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Why Influencers &amp; Creators Love VIKRAFT
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-[#9CA3AF]">
              Stop sending messy Word docs to brands. Look like a pro studio, embed your UPI QR
              right inside the invoice, and track every pending brand payout.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CREATOR_PERKS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-6 transition hover:border-[#FF7A3D]/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF7A3D]/15 text-[#FF7A3D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-extrabold text-zinc-300">
                    {perk.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-white">{perk.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">{perk.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Business & GST Features */}
      <section className="border-t border-[#2A2D3A] bg-[#0F111A] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Full GST &amp; Payment Features Built In
            </h2>
            <p className="mt-2 text-sm text-[#9CA3AF]">
              Everything you need to create, save, print, and collect payments from one dashboard.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-6 transition hover:border-[#7C3AED]/50"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7C3AED]/15 text-[#7C3AED]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl border border-[#7C3AED]/40 bg-gradient-to-r from-[#7C3AED]/15 via-[#141620] to-[#FF7A3D]/15 p-8 text-center">
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Ready in 30 Seconds • Free to Try
              </div>
              <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Create Your First Brand or Business Invoice Now
              </h3>
              <p className="text-sm text-zinc-300">
                Pick a Creator Collab or Business GST preset, add your UPI ID, and download a crisp
                A4 PDF immediately.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/invoice-app?preset=influencer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/25 hover:bg-[#ff6a26]"
                >
                  Launch Creator Mode
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`https://wa.me/${site.whatsappDigits}?text=Hi%20VIKRAFT%2C%20I%20want%20a%20custom%20Invoice%20%26%20Creator%20Billing%20portal`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#141620] px-6 py-3.5 text-sm font-bold text-white hover:border-[#7C3AED]"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  Get Custom Branded Portal
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter site={site} />
    </div>
  );
}
