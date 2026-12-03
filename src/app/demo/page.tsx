import React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, MessageCircle, PlayCircle, Sparkles } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";
import { InteractiveDemoWorkspace } from "@/components/InteractiveDemoWorkspace";

export const metadata = {
  title: "Live Product Demo | VIKRAFT Clinic Software",
  description:
    "Try VIKRAFT live in your browser: 30-second walk-in tokens, doctor vitals & 1-click Rx, 1-page A4 Bill + Rx printing, and Hinglish WhatsApp AI.",
};

export default function DemoPage() {
  return (
    <div className="clinical-light-mesh min-h-screen text-slate-900">
      <MarketingHeader active="demo" />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-extrabold text-sky-800">
              <PlayCircle className="h-4 w-4 text-sky-600" />
              Working Product Demonstration
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Try VIKRAFT Live — No Login Required.
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Test the complete clinic workflow right here: add a walk-in patient, assign a token,
              apply 1-click prescriptions, preview the 1-page A4 Bill + Rx, and chat with the
              Hinglish WhatsApp AI receptionist.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              View Real Screenshots
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/login?demo=1"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800"
            >
              <KeyRound className="h-3.5 w-3.5 text-sky-400" />
              Open Full Clinic Portal
            </Link>
          </div>
        </div>

        <InteractiveDemoWorkspace />

        {/* Guided Trial Banner */}
        <div className="mt-10 rounded-3xl border border-sky-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-700">
                <Sparkles className="h-3.5 w-3.5" />
                7-Day Free Trial Setup
              </div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Want this exact portal branded with your clinic&apos;s name &amp; doctors?
              </h2>
              <p className="text-xs text-slate-600">
                We configure your clinic portal, Windows Desktop app (.exe), and WhatsApp AI in
                minutes.
              </p>
            </div>
            <a
              href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20start%20my%207-Day%20Free%20Trial%20of%20VIKRAFT"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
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
