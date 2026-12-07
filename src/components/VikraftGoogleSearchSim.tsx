"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";

const SEARCH_TEXT = "best clinic near me";

const STEPS = [
  { id: 0, label: "1. Patient searches" },
  { id: 1, label: "2. Finds your website" },
  { id: 2, label: "3. Books in 1 tap" },
  { id: 3, label: "4. Token on your desk" },
];

export function VikraftGoogleSearchSim() {
  const [step, setStep] = useState(0);
  const [typedLen, setTypedLen] = useState(SEARCH_TEXT.length);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 3200);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (step !== 0) {
      setTypedLen(SEARCH_TEXT.length);
      return;
    }
    setTypedLen(0);
    let idx = 0;
    const typer = setInterval(() => {
      idx++;
      setTypedLen(idx);
      if (idx >= SEARCH_TEXT.length) clearInterval(typer);
    }, 65);
    return () => clearInterval(typer);
  }, [step]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Copy + 3 Contrast Cards */}
        <div className="space-y-6 lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            <Sparkles className="h-3.5 w-3.5" />
            How Patients &amp; Clients Choose Today
          </span>
          <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl">
            They search on Google.{" "}
            <span className="text-[#7C3AED]">Then</span> they pick the business that looks best.
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            A plain listing only shows a phone number. With VIKRAFT, your website + WhatsApp AI
            shows services, fees, timings, and instant booking — so every search becomes a
            confirmed token or lead.
          </p>

          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#2A2D3A] bg-[#171821] p-4">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <div className="text-sm font-bold text-white">Without a proper website</div>
                <div className="text-xs text-[#9CA3AF]">
                  Patients can&apos;t see doctor fees or timings, so they call the competitor that
                  shows more.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#2A2D3A] bg-[#171821] p-4">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <div className="text-sm font-bold text-white">Enquiries scattered everywhere</div>
                <div className="text-xs text-[#9CA3AF]">
                  Missed calls, unanswered evening WhatsApp messages, and manual register slips.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#7C3AED]/60 bg-[#171821] p-4 shadow-lg shadow-[#7C3AED]/10">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7A3D]" />
              <div>
                <div className="text-sm font-bold text-white">With VIKRAFT Website + Clinic OS</div>
                <div className="text-xs text-[#9CA3AF]">
                  Patients find you on Google, book via 24/7 Hinglish WhatsApp AI, and land straight
                  in your OPD queue.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Animated Phone Mockup */}
        <div
          className="lg:col-span-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="mx-auto max-w-[330px] rounded-[42px] border-[6px] border-[#2A2D3A] bg-[#0B0C12] p-4 shadow-2xl shadow-black/60">
            {/* Phone Notch */}
            <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-[#171821]" />

            {/* Search Bar */}
            <div className="flex items-center gap-2 rounded-2xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2.5">
              <Search className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span className="font-mono text-xs font-medium text-white">
                {SEARCH_TEXT.slice(0, typedLen)}
                {step === 0 && (
                  <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#FF7A3D]" />
                )}
              </span>
            </div>

            {/* Dynamic Phone Screen Body */}
            <div className="mt-3 min-h-[300px] space-y-2.5">
              {step <= 1 && (
                <>
                  <div className="rounded-xl border border-[#2A2D3A] bg-[#171821]/60 p-3 opacity-65">
                    <div className="text-[10px] font-bold text-[#9CA3AF]">Other Clinic</div>
                    <div className="text-xs font-semibold text-white">No website · Phone only</div>
                  </div>

                  <div
                    className={`rounded-2xl border p-3.5 transition duration-300 ${
                      step === 1
                        ? "border-[#7C3AED] bg-[#171821] shadow-lg shadow-[#7C3AED]/20 scale-[1.02]"
                        : "border-[#2A2D3A] bg-[#171821]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#7C3AED]/20 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                        Your VIKRAFT Site
                      </span>
                      <span className="text-[10px] font-bold text-[#FF7A3D]">4.9 ★</span>
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-white">
                      Aarogya Care Polyclinic
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#9CA3AF]">
                      OPD Timings · Live Slots · Instant WhatsApp Booking
                    </div>
                    <div className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-[#7C3AED] px-3 py-1 text-[11px] font-bold text-white">
                      Book Slot Now →
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#2A2D3A] bg-[#171821]/60 p-3 opacity-55">
                    <div className="text-[10px] font-bold text-[#9CA3AF]">Directory Listing</div>
                    <div className="text-xs font-semibold text-white">Clinics near you</div>
                  </div>
                </>
              )}

              {step === 2 && (
                <div className="rounded-2xl border border-[#7C3AED] bg-[#171821] p-4 space-y-3 animate-[fadeIn_0.3s_ease-out]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">24/7 WhatsApp AI</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      Online
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#0B0C12] p-2.5 text-[11px] text-slate-200">
                    &ldquo;Aaj shaam 5 bje Dr. Rohan ka slot milega?&rdquo;
                  </div>
                  <div className="rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/15 p-2.5 text-[11px] text-white">
                    &ldquo;Ji haan! 5:00 PM available hai. Aapka Token #1 confirm ho gaya hai.&rdquo;
                  </div>
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF7A3D] py-2 text-xs font-bold text-white">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Slot Confirmed Instantly
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="rounded-2xl border border-[#FF7A3D]/60 bg-[#171821] p-4 space-y-3 animate-[fadeIn_0.3s_ease-out]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                      Live on Reception &amp; Phone
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  </div>
                  <div className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-3">
                    <div className="text-xs font-bold text-white">Token #1 · Aarav Sharma</div>
                    <div className="mt-0.5 text-[11px] text-[#9CA3AF]">
                      Today 5:00 PM · Source: WhatsApp AI
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-3">
                    <div className="text-xs font-bold text-white">15-Min Auto Reminder</div>
                    <div className="mt-0.5 text-[11px] text-emerald-300">
                      Scheduled automatically · Zero manual call
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clickable 4-Step Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {STEPS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setStep(st.id);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  step === st.id
                    ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                    : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
