import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MessageCircle,
  PlayCircle,
  Printer,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "@/components/MarketingChrome";

export const metadata = {
  title: "Features & Real Screenshots | VIKRAFT Clinic Software",
  description:
    "Explore real screenshots of VIKRAFT Practice Management Software: OPD Token Queue, Quick Walk-In Booking, Vitals & 1-Click Rx, 1-Page A4 Bill + Rx, WhatsApp AI Studio, and Agency Admin.",
};

interface FeatureShowcase {
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  icon: React.ComponentType<{ className?: string }>;
  points: string[];
}

const SHOWCASES: FeatureShowcase[] = [
  {
    badge: "Reception & Overview",
    title: "Live Clinic Overview & OPD Token Queue",
    subtitle:
      "See today's walk-ins, scheduled appointments, in-cabin status, and daily collection at a glance in one daylight-clear dashboard.",
    image: "/screenshots/overview.png",
    imageAlt: "VIKRAFT Clinic Overview and Live OPD Token Queue screenshot",
    icon: LayoutDashboard,
    points: [
      "Real-time Today's Queue with automatic Token #1, #2, #3 numbering",
      "Instant status switching: Waiting, In Cabin, Completed",
      "Live sync across reception desk, doctor cabin, and mobile",
    ],
  },
  {
    badge: "30-Sec Walk-In Booking",
    title: "Flexible Time-Slot & Walk-In Scheduling",
    subtitle:
      "Register a walk-in patient or book a future slot in under 30 seconds with doctor-wise filtering and multi-patient slot support.",
    image: "/screenshots/appointments.png",
    imageAlt: "VIKRAFT Appointments and Quick Walk-In Booking screenshot",
    icon: CalendarCheck,
    points: [
      "Phone-number auto-lookup for returning patients",
      "Doctor-scoped schedules with Morning / Evening slot views",
      "Zero double-booking confusion with clear status badges",
    ],
  },
  {
    badge: "Doctor Cabin Workspace",
    title: "Patient Vitals, Clinical Notes & 1-Click Rx",
    subtitle:
      "Built for fast OPD consultations: log BP, Temp, SpO2, and Weight, then insert complete prescriptions in one click.",
    image: "/screenshots/patients.png",
    imageAlt: "VIKRAFT Patients Vitals and Digital Prescription screenshot",
    icon: ClipboardList,
    points: [
      "Complete patient visit timeline & medical history",
      "1-Click Rx templates tailored to your specialty",
      "Clean, distraction-free view designed for doctors",
    ],
  },
  {
    badge: "Billing & A4 Printing",
    title: "1-Page Combined Bill + Rx (A4 Print)",
    subtitle:
      "Generate Cash, UPI, or Card receipts and print a single crisp A4 sheet containing both Prescription and Tax Invoice.",
    image: "/screenshots/billing.png",
    imageAlt: "VIKRAFT Billing Invoices and 1-Page A4 Bill + Rx screenshot",
    icon: Printer,
    points: [
      "Saves paper and reception time with combined Bill + Rx A4 layout",
      "Supports consultation fees, procedures, taxes, and discounts",
      "Staff can collect bills without seeing total clinic revenue",
    ],
  },
  {
    badge: "24/7 AI Receptionist",
    title: "WhatsApp AI Studio & Hinglish Auto-Booking",
    subtitle:
      "Connect your clinic's official WhatsApp number so patients can ask timings, check fees, and book verified slots in English or Hinglish.",
    image: "/screenshots/whatsapp-ai.png",
    imageAlt: "VIKRAFT WhatsApp AI Studio and Simulator screenshot",
    icon: Bot,
    points: [
      "Understands natural Hinglish & English patient messages",
      "Books directly into live doctor slots with instant confirmation",
      "Includes built-in Live Simulator & custom clinic knowledge rules",
    ],
  },
  {
    badge: "Multi-Clinic Control",
    title: "Agency & Multi-Branch Admin Console",
    subtitle:
      "Manage multiple clinics, subscription plans, trial timers, broadcast notices, and maintenance controls from one master console.",
    image: "/screenshots/admin.png",
    imageAlt: "VIKRAFT Agency Admin Portal screenshot",
    icon: ShieldCheck,
    points: [
      "Per-clinic plan management, renewal tracking & trial setup",
      "One-click WhatsApp AI Maintenance Mode & global announcements",
      "Strict data isolation between every clinic tenant",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="clinical-light-mesh min-h-screen text-slate-900">
      <MarketingHeader active="features" />

      {/* Hero */}
      <section className="border-b border-slate-200/80 bg-white/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-extrabold text-sky-800">
                <Sparkles className="h-4 w-4 text-sky-600" />
                Real Product Screenshots — Zero Stock Illustrations
              </div>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                See Every Screen of VIKRAFT Before You Start.
              </h1>
              <p className="text-base leading-relaxed text-slate-600">
                Every screenshot below is captured directly from the live VIKRAFT application —
                showing the exact reception queue, doctor cabin, 1-page A4 Bill + Rx, and WhatsApp
                AI Studio your clinic gets.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-slate-800"
              >
                <PlayCircle className="h-4 w-4 text-sky-400" />
                Try Interactive Demo
              </Link>
              <Link
                href="/security"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Security &amp; Privacy
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Real Screenshot Showcases */}
      <section className="mx-auto max-w-7xl space-y-14 px-4 py-14 sm:px-8">
        {SHOWCASES.map((item, idx) => {
          const Icon = item.icon;
          const reversed = idx % 2 === 1;
          return (
            <div
              key={item.title}
              className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8"
            >
              <div
                className={`space-y-4 lg:col-span-5 ${
                  reversed ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-800">
                  <Icon className="h-3.5 w-3.5 text-sky-600" />
                  {item.badge}
                </div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">{item.subtitle}</p>
                <ul className="space-y-2.5 pt-1 text-xs text-slate-700">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                className={`lg:col-span-7 ${
                  reversed ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-lg shadow-slate-900/5">
                  <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3.5 py-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 font-mono text-[10px] font-semibold text-slate-500">
                      vikraft.clinic · {item.badge}
                    </span>
                  </div>
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-auto w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 p-8 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                Ready to Try These Screens Live?
              </h2>
              <p className="text-sm text-slate-300">
                Launch our interactive browser demo or message us on WhatsApp to get a 7-day free
                trial configured for your clinic.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 text-xs font-extrabold text-slate-950 hover:brightness-110"
              >
                <PlayCircle className="h-4 w-4" />
                Launch Interactive Demo
              </Link>
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20saw%20the%20VIKRAFT%20screenshots%20and%20want%20a%207-day%20free%20trial"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: 8818980001
              </a>
            </div>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
