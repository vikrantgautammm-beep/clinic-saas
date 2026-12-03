import React from "react";
import Link from "next/link";
import { Activity, ArrowRight, KeyRound, MessageCircle, Phone } from "lucide-react";

type ActiveNav = "home" | "features" | "demo" | "security";

export function MarketingHeader({ active = "home" }: { active?: ActiveNav }) {
  const navLinks: { id: ActiveNav; href: string; label: string }[] = [
    { id: "features", href: "/features", label: "Features" },
    { id: "demo", href: "/demo", label: "Live Demo" },
    { id: "security", href: "/security", label: "Security & Privacy" },
  ];

  return (
    <>
      {/* Top Contact Strip */}
      <div className="border-b border-sky-500/20 bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 px-4 py-2 text-center text-xs text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="font-semibold text-sky-200">
            For your own Clinic Software &amp; Website:
          </span>
          <a
            href="tel:+918818980001"
            className="inline-flex items-center gap-1.5 font-mono font-extrabold text-cyan-300 hover:text-white"
          >
            <Phone className="h-3 w-3" />
            +91 88189 80001
          </a>
          <a
            href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20VIKRAFT%20software%20%26%20website%20for%20my%20clinic"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
          >
            <MessageCircle className="h-3 w-3" />
            WhatsApp Now
          </a>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-teal-600 text-white shadow-md shadow-sky-600/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-slate-900">
                VIKRAFT
              </div>
              <div className="text-[11px] font-semibold text-sky-700">
                Practice Management &amp; Clinical Suite
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-5">
            {navLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`hidden text-xs font-bold transition sm:inline ${
                  active === item.id
                    ? "text-sky-700 underline decoration-sky-500 decoration-2 underline-offset-4"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Clinic Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>

        {/* Mobile sub-nav */}
        <div className="flex items-center justify-center gap-4 border-t border-slate-100 bg-white/90 px-4 py-2 text-[11px] font-bold sm:hidden">
          {navLinks.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={
                active === item.id
                  ? "text-sky-700 underline underline-offset-4"
                  : "text-slate-600"
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      </header>
    </>
  );
}

export function MarketingFooter() {
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="font-semibold text-slate-700 hover:text-sky-700">
            VIKRAFT · Practice Management &amp; Clinical Suite
          </Link>
          <Link href="/features" className="font-semibold hover:text-slate-900">
            Features
          </Link>
          <Link href="/demo" className="font-semibold hover:text-slate-900">
            Live Demo
          </Link>
          <Link href="/security" className="font-semibold hover:text-slate-900">
            Security &amp; Privacy
          </Link>
        </div>
        <span>
          For your own software &amp; website:{" "}
          <a
            href="tel:+918818980001"
            className="font-mono font-bold text-sky-700 hover:underline"
          >
            +91 88189 80001
          </a>
        </span>
      </div>
    </footer>
  );
}
