"use client";

import React, { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

const PROCESS_STEPS = [
  {
    num: "1",
    title: "Free Demo / Audit",
    desc: "Try the live clinic sandbox or share your business goals on WhatsApp in 30 seconds.",
    tone: "bg-[#FF7A3D]",
  },
  {
    num: "2",
    title: "20-Min Live Walkthrough",
    desc: "See your own clinic/brand name live on our Web, Mobile & Windows (.exe) setup.",
    tone: "bg-[#7C3AED]",
  },
  {
    num: "3",
    title: "Custom Setup & Branding",
    desc: "We configure your doctors, fees, Rx templates, A4 bill header, and WhatsApp AI.",
    tone: "bg-sky-500",
  },
  {
    num: "4",
    title: "Live in 7 Working Days",
    desc: "Go live with staff training, cloud backups, and ongoing WhatsApp support.",
    tone: "bg-emerald-500",
  },
];

const FAQS = [
  {
    q: "Do I need technical skills or a separate server to run VIKRAFT?",
    a: "No. Everything runs on secure cloud infrastructure plus a lightweight Windows (.exe) app for your reception PC. You can also manage schedules, patients, and reports directly from your mobile phone.",
  },
  {
    q: "Will I have to shut down my personal WhatsApp for the AI Bot?",
    a: "Not at all. Your personal WhatsApp stays untouched — your clinic uses a dedicated reception number (or landline / WhatsApp Business Coexistence) connected to VIKRAFT AI Studio.",
  },
  {
    q: "Can my reception staff see total clinic revenue?",
    a: "No. VIKRAFT separates Doctor/Owner and Front-Desk roles. Staff can book walk-ins, generate tokens, and print A4 bills without ever seeing your total daily or monthly clinic earnings.",
  },
  {
    q: "Can VIKRAFT also build a custom website or SaaS for a non-clinic business?",
    a: "Yes! VIKRAFT is a full Software & AI Studio. Alongside VIKRAFT Clinic Suite, we build custom websites, SaaS portals, Windows desktop apps, and WhatsApp automation for any industry.",
  },
  {
    q: "How fast can we get started?",
    a: "For VIKRAFT Clinic Suite, you can start a 7-Day Free Trial immediately. For custom websites or software projects, we share a working prototype and go live within 7–14 days.",
  },
];

export function VikraftProcessSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-12 text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
          <Sparkles className="h-3.5 w-3.5" />
          How It Works
        </span>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          From Free Demo to{" "}
          <span className="text-[#7C3AED]">Live System</span>
        </h2>
      </div>

      <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="pointer-events-none absolute left-12 right-12 top-7 hidden h-[2px] bg-gradient-to-r from-[#FF7A3D] via-[#7C3AED] to-emerald-500 opacity-40 lg:block" />

        {PROCESS_STEPS.map((st) => (
          <div key={st.num} className="relative flex flex-col items-center text-center">
            <div
              className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl ${st.tone} font-mono text-lg font-extrabold text-white shadow-lg`}
            >
              {st.num}
            </div>
            <h3 className="font-display mt-5 text-lg font-bold text-white">{st.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">{st.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function VikraftFaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <div className="mb-10 text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">FAQ</span>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Questions Doctors &amp; Founders Ask
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className={`overflow-hidden rounded-2xl border transition ${
                isOpen
                  ? "border-[#7C3AED]/70 bg-[#171821]"
                  : "border-[#2A2D3A] bg-[#171821] hover:border-[#7C3AED]/40"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="text-sm font-bold text-white sm:text-base">{item.q}</span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#2A2D3A] transition-transform duration-200 ${
                    isOpen ? "rotate-180 bg-[#7C3AED] text-white border-[#7C3AED]" : "text-[#9CA3AF]"
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-[#2A2D3A] px-5 py-4 text-sm leading-relaxed text-[#9CA3AF]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
