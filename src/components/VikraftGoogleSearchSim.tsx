"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  Sparkles,
  Star,
} from "lucide-react";

const SEARCH_TEXT = "best clinic near me";

const JOURNEY_STEPS = [
  {
    id: 0,
    num: "01",
    title: "Patient Searches on Google",
    desc: "They look for a nearby doctor, dentist, or service on their phone.",
  },
  {
    id: 1,
    num: "02",
    title: "Picks Your VIKRAFT Website",
    desc: "Clean ratings, live timings, fees, and 1-tap booking beat plain phone-only listings.",
  },
  {
    id: 2,
    num: "03",
    title: "Books in Hinglish on WhatsApp",
    desc: "24/7 AI answers fees/slots and books their token in seconds — even at 11 PM.",
  },
  {
    id: 3,
    num: "04",
    title: "Lands Live on Your Desk",
    desc: "Token #1 appears on your Reception PC & Mobile with auto 15-min turn alerts.",
  },
];

export function VikraftGoogleSearchSim() {
  const [step, setStep] = useState(0);
  const [typedLen, setTypedLen] = useState(SEARCH_TEXT.length);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % 4);
    }, 3400);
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
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
      <div className="rounded-3xl sm:rounded-[32px] border border-[#2A2D3A] bg-[#171821] p-5 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12">
          {/* Left: Interactive 4-Step Journey */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
                <Sparkles className="h-3.5 w-3.5" />
                How Patients &amp; Clients Choose Today
              </span>
              <h2 className="font-display text-3xl font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-5xl">
                They search on Google.{" "}
                <span className="text-[#7C3AED]">Then</span> they pick the business that looks best.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                Click any step below to see how VIKRAFT turns a Google search into a confirmed
                appointment on your desk.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {JOURNEY_STEPS.map((st) => {
                const active = step === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setPaused(true);
                      setStep(st.id);
                    }}
                    className={`group rounded-2xl border p-4 text-left transition duration-200 ${
                      active
                        ? "border-[#7C3AED] bg-[#0B0C12] shadow-lg shadow-[#7C3AED]/15"
                        : "border-[#2A2D3A] bg-[#0B0C12]/60 hover:border-[#7C3AED]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-mono text-xs font-extrabold ${
                          active ? "text-[#FF7A3D]" : "text-[#9CA3AF]"
                        }`}
                      >
                        STEP {st.num}
                      </span>
                      {active && (
                        <span className="h-2 w-2 rounded-full bg-[#7C3AED] animate-pulse" />
                      )}
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-white">{st.title}</div>
                    <div className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">{st.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Crisp Realistic Light-Screen Phone inside Titanium Bezel */}
          <div
            className="relative lg:col-span-5"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Subtle Violet/Orange Ambient Glow Behind Phone */}
            <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#7C3AED]/30 via-transparent to-[#FF7A3D]/25 blur-3xl" />

            <div
              className="relative mx-auto max-w-[290px] sm:max-w-[320px] rounded-[40px] sm:rounded-[44px] border-[5px] p-2.5 shadow-2xl shadow-black/70"
              style={{ backgroundColor: "#11131C", borderColor: "#2A2D3A" }}
            >
              {/* Crisp Bright Mobile Screen */}
              <div className="overflow-hidden rounded-[34px] bg-white text-slate-900">
                {/* Phone Status / Dynamic Island */}
                <div className="flex items-center justify-between bg-slate-50 px-5 pb-2 pt-3">
                  <span className="text-[10px] font-bold text-slate-700">9:41</span>
                  <div className="h-3.5 w-20 rounded-full bg-slate-900" />
                  <span className="text-[10px] font-bold text-slate-700">5G</span>
                </div>

                {/* Screen Content per Step */}
                <div className="min-h-[340px] p-3.5">
                  {(step === 0 || step === 1) && (
                    <div className="space-y-3">
                      {/* Realistic Google Search Pill */}
                      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
                        <Search className="h-3.5 w-3.5 text-[#7C3AED]" />
                        <span className="text-xs font-medium text-slate-800">
                          {SEARCH_TEXT.slice(0, typedLen)}
                          {step === 0 && (
                            <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#7C3AED]" />
                          )}
                        </span>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 opacity-60">
                        <div className="text-[10px] font-semibold text-slate-500">
                          Old Clinic Listing
                        </div>
                        <div className="text-xs font-bold text-slate-700">
                          No website · Phone busy
                        </div>
                      </div>

                      {/* Highlighted VIKRAFT Site Result */}
                      <div
                        className={`rounded-2xl border p-3.5 transition duration-300 ${
                          step === 1
                            ? "border-[#7C3AED] bg-violet-50/70 shadow-md shadow-violet-500/15 scale-[1.02]"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-[#7C3AED] px-2 py-0.5 text-[9px] font-extrabold text-white">
                            VIKRAFT Verified Site
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-500">
                            <Star className="h-3 w-3 fill-current" /> 4.9
                          </span>
                        </div>
                        <div className="mt-1.5 text-sm font-extrabold text-slate-900">
                          Aarogya Care Polyclinic
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-600">
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="h-2.5 w-2.5" /> Open till 8 PM
                          </span>
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="h-2.5 w-2.5" /> 1.2 km
                          </span>
                        </div>
                        <div className="mt-2.5 inline-flex w-full items-center justify-center rounded-xl bg-[#7C3AED] py-2 text-[11px] font-bold text-white">
                          Book Slot on WhatsApp →
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between rounded-xl bg-[#075e54] px-3 py-2 text-white">
                        <div>
                          <div className="text-xs font-bold">VIKRAFT AI Desk</div>
                          <div className="text-[9px] text-emerald-100">Online · Replies in 1s</div>
                        </div>
                        <MessageCircle className="h-4 w-4 text-emerald-200" />
                      </div>

                      <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-100 px-3 py-2 text-[11px] font-medium text-slate-800">
                        Aaj shaam 5 bje Dr. Rohan ka slot milega?
                      </div>

                      <div className="mr-auto max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-800">
                        Ji haan! 5:00 PM available hai (Fee ₹500). Aapka{" "}
                        <span className="font-bold text-[#7C3AED]">Token #1</span> confirm kar
                        diya gaya hai.
                      </div>

                      <div className="rounded-xl bg-[#FF7A3D] py-2 text-center text-[11px] font-bold text-white shadow-sm">
                        ✓ Booked Without Manual Call
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-slate-900">
                          Today&apos;s OPD Queue
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Synced Live
                        </span>
                      </div>

                      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-3">
                        <div className="flex items-center justify-between">
                          <span className="rounded-lg bg-[#7C3AED] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                            TOKEN #1
                          </span>
                          <span className="text-[10px] font-bold text-slate-600">5:00 PM</span>
                        </div>
                        <div className="mt-1.5 text-sm font-extrabold text-slate-900">
                          Aarav Sharma
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Booked via WhatsApp AI · Consultation ₹500
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        15-Min Leave-Home Alert Scheduled
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
