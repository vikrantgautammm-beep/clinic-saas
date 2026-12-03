"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Laptop,
  Monitor,
  Play,
  Printer,
  RefreshCw,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";

const WALKTHROUGH_STEPS = [
  {
    step: "01",
    label: "OPD Queue",
    title: "Live Clinic Overview & Token Queue",
    desc: "Reception sees today's walk-ins, scheduled slots, and token numbers (#1, #2, #3) synced live across every PC and phone.",
    image: "/screenshots/overview.png",
  },
  {
    step: "02",
    label: "Walk-In Booking",
    title: "30-Second Quick Walk-In & Slot Booking",
    desc: "Search returning patients by phone number or register a new walk-in with automatic daily token generation.",
    image: "/screenshots/appointments.png",
  },
  {
    step: "03",
    label: "Vitals & Rx",
    title: "Doctor Cabin: Vitals & 1-Click Rx",
    desc: "Doctors log BP, Temp, SpO2, and Weight, then insert specialty Rx templates in a single click.",
    image: "/screenshots/patients.png",
  },
  {
    step: "04",
    label: "A4 Bill + Rx",
    title: "1-Page Combined A4 Bill + Rx Printing",
    desc: "Collect Cash, UPI, or Card payments and print both Prescription and Tax Invoice on one crisp A4 page.",
    image: "/screenshots/billing.png",
  },
  {
    step: "05",
    label: "WhatsApp AI",
    title: "24/7 Hinglish WhatsApp AI Receptionist",
    desc: "Patients message in English or Hinglish to check doctor timings, fees, and book verified clinic slots automatically.",
    image: "/screenshots/whatsapp-ai.png",
  },
];

export function MultiDeviceWalkthrough() {
  const [modalOpen, setModalOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const activeStep = WALKTHROUGH_STEPS[stepIdx];

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & Device Highlights */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-200">
                <RefreshCw className="h-3.5 w-3.5 text-[#FF7A3D]" />
                Windows Desktop (.exe) + Mobile Live Sync
              </div>

              <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Runs on Your Reception PC, Doctor Cabin &amp; Mobile — Synced Every 8 Seconds.
              </h2>

              <p className="text-base leading-relaxed text-[#9CA3AF]">
                No local server or complicated LAN setup. Install our lightweight{" "}
                <span className="font-semibold text-white">Windows Desktop Software (.exe)</span>{" "}
                at reception, open it on your tablet or phone anywhere, and every token, Rx, and
                invoice stays synced in real time.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    icon: Monitor,
                    title: "Windows .exe",
                    sub: "Dedicated desktop app for reception",
                  },
                  {
                    icon: Laptop,
                    title: "Doctor Cabin",
                    sub: "Fast browser & tablet workspace",
                  },
                  {
                    icon: Smartphone,
                    title: "Mobile Ready",
                    sub: "Check queue & revenue anywhere",
                  },
                ].map((d) => {
                  const Icon = d.icon;
                  return (
                    <div
                      key={d.title}
                      className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4"
                    >
                      <Icon className="h-5 w-5 text-[#7C3AED]" />
                      <div className="mt-2 text-sm font-bold text-white">{d.title}</div>
                      <div className="mt-0.5 text-xs text-[#9CA3AF]">{d.sub}</div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx(0);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Watch Interactive Walkthrough
                </button>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-5 py-3.5 text-sm font-bold text-white transition hover:border-[#7C3AED]/50"
                >
                  Open Live Sandbox
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Visual Device Sync Card */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#0B0C12] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2D3A] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                      <Monitor className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        VIKRAFT Clinic Suite (.exe)
                      </div>
                      <div className="text-xs text-[#9CA3AF]">
                        Windows 10 / 11 · Web · Android &amp; iOS
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-xs font-extrabold text-[#FF7A3D]">
                    <Sparkles className="h-3 w-3" />
                    Live Sync
                  </span>
                </div>

                {/* Real Screenshot Preview Thumbnail */}
                <div
                  onClick={() => {
                    setStepIdx(0);
                    setModalOpen(true);
                  }}
                  className="group relative mt-4 cursor-pointer overflow-hidden rounded-2xl border border-[#2A2D3A]"
                >
                  <img
                    src="/screenshots/overview.png"
                    alt="VIKRAFT Windows and Web Clinic Workspace"
                    className="h-auto w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-90 transition group-hover:bg-black/25">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white shadow-xl">
                      <Play className="h-4 w-4 fill-current" />
                      Click to Watch 5-Step Tour
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs font-semibold text-[#9CA3AF]">
                  <div className="flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2.5">
                    <Printer className="h-4 w-4 shrink-0 text-[#FF7A3D]" />
                    <span>Instant A4 Printer Support</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span>Zero Data Loss Cloud Backup</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 5-Step Walkthrough Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#2A2D3A] bg-[#0B0C12] px-5 py-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                  Step {activeStep.step} of 0{WALKTHROUGH_STEPS.length} · Product Walkthrough
                </div>
                <h3 className="font-display mt-0.5 text-xl font-semibold text-white">
                  {activeStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close walkthrough"
                className="rounded-xl border border-[#2A2D3A] bg-[#171821] p-2 text-[#9CA3AF] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Step Selector Pills */}
            <div className="flex flex-wrap gap-2 border-b border-[#2A2D3A] bg-[#0B0C12]/60 px-5 py-3">
              {WALKTHROUGH_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    stepIdx === idx
                      ? "bg-[#7C3AED] text-white"
                      : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
                  }`}
                >
                  {s.step}. {s.label}
                </button>
              ))}
            </div>

            {/* Screenshot + Caption */}
            <div className="space-y-4 p-5">
              <div className="overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#0B0C12]">
                <img
                  src={activeStep.image}
                  alt={activeStep.title}
                  className="max-h-[430px] w-full object-contain object-top"
                />
              </div>
              <p className="text-sm leading-relaxed text-[#9CA3AF]">{activeStep.desc}</p>
            </div>

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2D3A] bg-[#0B0C12] px-5 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={stepIdx === WALKTHROUGH_STEPS.length - 1}
                  onClick={() =>
                    setStepIdx((i) => Math.min(WALKTHROUGH_STEPS.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <Link
                href="/demo"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-2 text-sm font-bold text-white hover:brightness-110"
              >
                Try Interactive Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
