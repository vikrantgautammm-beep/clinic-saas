"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  IndianRupee,
  Printer,
  Sparkles,
  TrendingUp,
  XCircle,
} from "lucide-react";

export function VikraftRoiCalculator() {
  const [dailyPatients, setDailyPatients] = useState(35);
  const [avgFee, setAvgFee] = useState(500);
  const [missedPerWeek, setMissedPerWeek] = useState(6);

  // ~3 mins saved per patient (walk-in + token + combined A4 Bill+Rx) across 26 clinic days/month
  const hoursSavedMonthly = Math.round((dailyPatients * 3 * 26) / 60);
  const recoveredMonthlyRevenue = missedPerWeek * 4 * avgFee;
  const sheetsSavedMonthly = dailyPatients * 26;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
      <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-6 sm:p-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2D3A] pb-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
              <Calculator className="h-4 w-4" />
              Interactive Clinic ROI Calculator
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              See How Much Time &amp; Revenue VIKRAFT Saves Your Clinic
            </h2>
            <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Move the sliders below based on your daily OPD volume to estimate monthly staff hours
              saved and missed WhatsApp bookings recovered.
            </p>
          </div>
          <Link
            href="/demo"
            className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
          >
            Try Live Demo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Sliders */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5">
              <div className="mb-2 flex items-center justify-between text-sm font-bold">
                <span className="text-white">Daily OPD Patients</span>
                <span className="font-mono text-[#FF7A3D]">{dailyPatients} / day</span>
              </div>
              <input
                type="range"
                min={10}
                max={120}
                step={5}
                value={dailyPatients}
                onChange={(e) => setDailyPatients(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#9CA3AF]">
                <span>10</span>
                <span>60</span>
                <span>120</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5">
              <div className="mb-2 flex items-center justify-between text-sm font-bold">
                <span className="text-white">Average Consultation Fee</span>
                <span className="font-mono text-[#FF7A3D]">₹{avgFee}</span>
              </div>
              <input
                type="range"
                min={200}
                max={1500}
                step={50}
                value={avgFee}
                onChange={(e) => setAvgFee(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#9CA3AF]">
                <span>₹200</span>
                <span>₹800</span>
                <span>₹1,500</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5">
              <div className="mb-2 flex items-center justify-between text-sm font-bold">
                <span className="text-white">Missed Calls / WhatsApp Inquiries per Week</span>
                <span className="font-mono text-[#FF7A3D]">{missedPerWeek} / week</span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={missedPerWeek}
                onChange={(e) => setMissedPerWeek(Number(e.target.value))}
                className="w-full accent-[#7C3AED]"
              />
              <div className="mt-1 flex justify-between text-xs text-[#9CA3AF]">
                <span>0</span>
                <span>12</span>
                <span>25</span>
              </div>
            </div>
          </div>

          {/* Live Results */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-2xl border border-[#7C3AED]/40 bg-[#0B0C12] p-6 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-violet-300">
                  Extra Monthly Revenue Recovered
                </span>
                <TrendingUp className="h-5 w-5 text-[#FF7A3D]" />
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-1 font-mono text-3xl font-extrabold text-white sm:text-4xl">
                <IndianRupee className="h-6 w-6 text-[#FF7A3D] sm:h-7 sm:w-7" />
                {recoveredMonthlyRevenue.toLocaleString("en-IN")}
                <span className="text-sm font-semibold text-[#9CA3AF]">/ month</span>
              </div>
              <p className="mt-2 text-sm text-[#9CA3AF]">
                From 24/7 Hinglish WhatsApp AI auto-booking inquiries you would otherwise miss.
              </p>
            </div>

            <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5">
              <Clock className="h-5 w-5 text-[#7C3AED]" />
              <div className="mt-3 font-mono text-3xl font-extrabold text-white">
                {hoursSavedMonthly} hrs
              </div>
              <div className="mt-1 text-sm font-bold text-white">Reception Time Saved</div>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Per month via 30-sec walk-in &amp; auto OPD tokens
              </p>
            </div>

            <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5">
              <Printer className="h-5 w-5 text-[#FF7A3D]" />
              <div className="mt-3 font-mono text-3xl font-extrabold text-white">
                {sheetsSavedMonthly.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-sm font-bold text-white">A4 Sheets Saved / Mo</div>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                With 1-Page Combined Bill + Rx printing
              </p>
            </div>

            <div className="sm:col-span-2">
              <a
                href={`https://wa.me/918818980001?text=${encodeURIComponent(
                  `Hi, I checked the VIKRAFT ROI calculator for ${dailyPatients} patients/day and want to start my 7-Day Free Trial!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF7A3D] px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                <Sparkles className="h-4 w-4" />
                Start Your 7-Day Free Trial Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VikraftBeforeAfterComparison() {
  const rows = [
    {
      area: "Walk-In & Token Queue",
      before: "Paper register + manual token slips (3–5 mins/patient)",
      after: "30-Sec Quick Walk-In with automatic Token #1, #2, #3",
    },
    {
      area: "Prescription & Billing",
      before: "Separate handwritten Rx pad + separate cash/bill receipt",
      after: "1-Page Combined A4 Bill + Rx (with 1-Click Rx templates)",
    },
    {
      area: "WhatsApp Inquiries",
      before: "Missed calls & unanswered evening messages lose patients",
      after: "24/7 Hinglish AI answers fees/timings & books verified slots",
    },
    {
      area: "Waiting Room Crowd",
      before: "Patients wait 45+ mins asking 'mera number kab aayega?'",
      after: "1-Click & Auto 15-Min Leave-Home WhatsApp Alert",
    },
    {
      area: "Staff Privacy & Revenue",
      before: "Front desk sees total daily cash & clinic earnings",
      after: "Role-Separated Dashboards (Total Revenue hidden from Staff)",
    },
    {
      area: "Data Safety & Sync",
      before: "Single reception PC / Excel risk — no phone access",
      after: "Windows (.exe) + Web + Mobile live sync & daily cloud backup",
    },
  ];

  return (
    <section className="border-t border-[#2A2D3A] bg-[#171821]/50 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            Why Clinics Switch To VIKRAFT
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Before vs After VIKRAFT
          </h2>
          <p className="text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
            Compare traditional paper registers or clunky software with VIKRAFT&apos;s streamlined
            clinical workflow.
          </p>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="space-y-4 md:hidden">
          {rows.map((r) => (
            <div
              key={r.area}
              className="space-y-3 rounded-2xl border border-[#2A2D3A] bg-[#171821] p-5"
            >
              <div className="text-base font-bold text-white">{r.area}</div>
              <div className="flex items-start gap-2 text-sm text-[#9CA3AF]">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{r.before}</span>
              </div>
              <div className="flex items-start gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A3D]" />
                <span>{r.after}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-3xl border border-[#2A2D3A] bg-[#171821] md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[#2A2D3A] bg-[#0B0C12] text-xs font-extrabold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 text-[#9CA3AF]">Clinic Workflow</th>
                <th className="px-6 py-4 text-rose-400">Before (Manual / Old Software)</th>
                <th className="px-6 py-4 text-[#7C3AED]">After (With VIKRAFT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2D3A]">
              {rows.map((r) => (
                <tr key={r.area} className="hover:bg-[#0B0C12]/50">
                  <td className="px-6 py-4 font-bold text-white">{r.area}</td>
                  <td className="px-6 py-4 text-[#9CA3AF]">
                    <div className="flex items-start gap-2">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{r.before}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-white">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7A3D]" />
                      <span>{r.after}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
