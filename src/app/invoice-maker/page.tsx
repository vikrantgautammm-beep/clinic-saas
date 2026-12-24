import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { ScrollReveal } from "@/components/VikraftScrollMotion";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT Invoice Maker — Free GST Tax Invoice, Quotation & PDF Generator",
  description:
    "Create professional Indian GST Tax Invoices, Proforma Invoices, and Quotations with CGST/SGST/IGST auto-calculation, UPI details, A4 PDF print, and WhatsApp sharing.",
  alternates: { canonical: "/invoice-maker" },
  openGraph: {
    title: "VIKRAFT Invoice Maker — GST Billing & PDF Generator",
    description:
      "Live A4 invoice preview, HSN/SAC codes, CGST/SGST/IGST split, amount in Indian words, WhatsApp share & cloud invoice history.",
    url: "/invoice-maker",
  },
};

const HIGHLIGHTS = [
  {
    icon: IndianRupee,
    title: "Auto CGST / SGST & IGST",
    desc: "Switch between Intra-State (CGST + SGST), Inter-State (IGST), or Non-GST Bills with HSN/SAC codes and automatic Indian Rupee words.",
  },
  {
    icon: FileText,
    title: "4 Document Modes in 1 Tool",
    desc: "Generate Tax Invoices, Proforma Invoices, Quotations / Estimates, and Payment Receipts with 3 clean A4 templates.",
  },
  {
    icon: Printer,
    title: "Crisp A4 Print & PDF Export",
    desc: "1-click print-ready A4 layout with your business GSTIN, PAN, Bank A/C, IFSC, and Authorized Signatory block.",
  },
  {
    icon: MessageCircle,
    title: "1-Click WhatsApp Sharing",
    desc: "Send itemized invoice totals, due date, and UPI payment handle directly to your client's WhatsApp in one tap.",
  },
  {
    icon: QrCode,
    title: "UPI & Bank Transfer Ready",
    desc: "Embed your UPI ID and bank details on every bill so B2B and retail clients pay faster without asking for account numbers.",
  },
  {
    icon: ShieldCheck,
    title: "Cloud Saved History & Dues",
    desc: "Track Paid vs Unpaid bills, duplicate old quotations into tax invoices in 1 click, and monitor collected revenue.",
  },
];

export default async function InvoiceMakerPage() {
  const site = await getSiteConfig();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="invoice" site={site} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#2A2D3A] pb-16 pt-12 sm:pb-24 sm:pt-20">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-8">
          <div className="mx-auto max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-4 py-1.5 text-xs font-bold text-violet-200">
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#FF7A3D]" />
              VIKRAFT GST INVOICE MAKER &amp; BILLING SUITE
            </span>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              GST Tax Invoices, Quotations &amp;{" "}
              <span className="text-[#FF7A3D]">A4 PDFs</span> in 30 Seconds.
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
              Built for Indian agencies, clinics, freelancers, and SMEs — live A4 preview,
              CGST/SGST/IGST auto-split, HSN/SAC support, WhatsApp sharing, and cloud invoice
              tracking.
            </p>

            <div className="flex flex-col items-stretch justify-center gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                href="/invoice-app"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:-translate-y-0.5 hover:bg-[#6D28D9]"
              >
                <Sparkles className="h-4 w-4" />
                Launch Full Invoice Maker
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`https://wa.me/${site.whatsappDigits}?text=Hi%20VIKRAFT%2C%20I%20want%20a%20custom%20GST%20Invoice%20%26%20Billing%20software%20for%20my%20business`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:border-[#FF7A3D]"
              >
                <MessageCircle className="h-4 w-4 text-[#FF7A3D]" />
                Get Custom Billing App
              </a>
            </div>
          </div>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { val: "100% GST Ready", label: "CGST + SGST / IGST / HSN" },
              { val: "3 Templates", label: "Modern, Classic & Minimal" },
              { val: "1-Click PDF", label: "Print, Download & WhatsApp" },
            ].map((st) => (
              <div
                key={st.val}
                className="rounded-2xl border border-[#2A2D3A] bg-[#141620]/90 px-4 py-3.5 text-center"
              >
                <p className="text-lg font-black text-white">{st.val}</p>
                <p className="text-xs text-[#9CA3AF]">{st.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <ScrollReveal>
          <div className="mb-10 text-center">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
              Everything Your Billing Desk Needs
            </h2>
            <p className="mt-2 text-sm text-[#9CA3AF]">
              No clunky Excel templates. Create, save, print, and track every invoice from one
              clean workspace.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-6 transition hover:border-[#7C3AED]/50"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7C3AED]/15 text-[#FF7A3D]">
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
              No Login Required to Try
            </div>
            <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Try VIKRAFT Invoice Maker Live Right Now
            </h3>
            <p className="text-sm text-zinc-300">
              Edit items, switch GST modes, preview the A4 invoice live, and export your first PDF
              in under 30 seconds.
            </p>
            <div className="pt-2">
              <Link
                href="/invoice-app"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/25 hover:bg-[#ff6a26]"
              >
                Open Live Invoice Maker
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter site={site} />
    </div>
  );
}
