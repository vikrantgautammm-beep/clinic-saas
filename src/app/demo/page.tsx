import React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, MessageCircle, PlayCircle, Sparkles } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { InteractiveDemoWorkspace } from "@/components/InteractiveDemoWorkspace";

export const metadata = {
  title: "Live Product Demo | VIKRAFT Clinic Software",
  description:
    "Try VIKRAFT live in your browser: 30-second walk-in tokens, doctor vitals & 1-click Rx, 1-page A4 Bill + Rx printing, and Hinglish WhatsApp AI.",
  alternates: { canonical: "/demo" },
  openGraph: {
    title: "Live Product Demo | VIKRAFT Clinic Software",
    description:
      "Try VIKRAFT live in your browser: 30-second walk-in tokens, doctor vitals & 1-click Rx, 1-page A4 Bill + Rx printing, and Hinglish WhatsApp AI.",
    url: "/demo",
  },
};

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{
    clinic?: string;
    doctor?: string;
    city?: string;
    specialty?: string;
  }>;
}) {
  const params = await searchParams;
  const customClinic = params.clinic?.trim();

  return (
    <div className="vikraft-public-shell min-h-screen bg-[#0B0C12] text-white">
      <MarketingHeader active="demo" />

      <section className="relative overflow-hidden mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <BrandBackdrop variant="hero" />
        <div className="relative z-10 mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1.5 text-xs font-extrabold text-violet-200">
              <PlayCircle className="h-4 w-4 text-[#FF7A3D]" />
              Working Product Demonstration
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {customClinic ? (
                <>
                  Live Demo for{" "}
                  <span className="text-[#7C3AED]">{customClinic}</span>
                </>
              ) : (
                <>
                  Try <span className="text-[#7C3AED]">VIKRAFT Live</span> — No Login Required.
                </>
              )}
            </h1>
            <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Test the complete clinic workflow right here: add a walk-in patient, assign a token,
              apply 1-click prescriptions, preview the 1-page A4 Bill + Rx, and chat with the
              Hinglish WhatsApp AI receptionist.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-4 py-2.5 text-sm font-bold text-white hover:border-[#7C3AED]/50"
            >
              View Real Screenshots
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/login?demo=1"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 hover:bg-[#6D28D9]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Open Full Clinic Portal
            </Link>
          </div>
        </div>

        <div className="relative z-10">
          <InteractiveDemoWorkspace
            initialClinicName={params.clinic}
            initialDoctorName={params.doctor}
            initialCity={params.city}
            initialSpecialty={params.specialty}
          />
        </div>

        {/* Guided Trial Banner */}
        <div className="relative z-10 mt-10 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FF7A3D]">
                <Sparkles className="h-3.5 w-3.5" />
                7-Day Free Trial Setup
              </div>
              <h2 className="font-display text-2xl font-semibold text-white">
                Want this exact portal branded with your clinic&apos;s name &amp; doctors?
              </h2>
              <p className="text-sm text-[#9CA3AF]">
                We configure your clinic portal, Windows Desktop app (.exe), and WhatsApp AI in
                minutes.
              </p>
            </div>
            <a
              href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20start%20my%207-Day%20Free%20Trial%20of%20VIKRAFT"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3 text-sm font-bold text-white hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp: +91 88189 80001
            </a>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
