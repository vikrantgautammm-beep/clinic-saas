"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  FileSpreadsheet,
  Flame,
  KeyRound,
  Menu,
  MessageCircle,
  Phone,
  Stethoscope,
  X,
} from "lucide-react";
import { VikraftThemeToggle } from "@/components/VikraftThemeToggle";

type ActiveNav =
  | "home"
  | "services"
  | "clinic"
  | "features"
  | "demo"
  | "security"
  | "qsr"
  | "invoice";

interface HeaderSiteProps {
  contactPhone?: string;
  whatsappDigits?: string;
  topBarText?: string;
  announcementBanner?: string;
}

export function MarketingHeader({
  active = "home",
  site,
}: {
  active?: ActiveNav;
  site?: HeaderSiteProps;
}) {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const phoneDisplay = site?.contactPhone || "+91 88189 80001";
  const waDigits = site?.whatsappDigits || "918818980001";
  const telHref = `tel:+${waDigits}`;
  const topText = site?.topBarText || "Custom Software, Websites & AI Automation:";
  const banner = site?.announcementBanner?.trim() || "";

  const isClinicContext =
    active === "clinic" || active === "features" || active === "demo" || active === "security";

  const productItems = [
    {
      href: "/clinic",
      title: "VIKRAFT Clinic Suite",
      sub: "Practice Management & WhatsApp AI",
      icon: Stethoscope,
    },
    {
      href: "/qsr",
      title: "VIKRAFT QSR Kiosk",
      sub: "McD / KFC-Style Touch Kiosk & Token TV",
      icon: Flame,
    },
    {
      href: "/invoice-maker",
      title: "VIKRAFT Invoice Maker",
      sub: "GST Tax Invoices, Quotations & PDF Export",
      icon: FileSpreadsheet,
    },
  ];

  const clinicSubNav: { id: ActiveNav; href: string; label: string }[] = [
    { id: "clinic", href: "/clinic", label: "Overview" },
    { id: "features", href: "/features", label: "Features" },
    { id: "demo", href: "/demo", label: "Live Demo" },
    { id: "security", href: "/security", label: "Security" },
  ];

  return (
    <>
      {banner && (
        <div className="bg-gradient-to-r from-[#7C3AED] via-[#9333EA] to-[#FF7A3D] px-4 py-2 text-center text-xs font-extrabold text-white sm:text-sm">
          {banner}
        </div>
      )}
      {/* Top Contact Strip */}
      <div className="border-b border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-center text-xs text-white sm:px-4 sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="hidden font-medium text-[#9CA3AF] sm:inline">
            {topText}
          </span>
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#FF7A3D] transition hover:text-white"
          >
            <Phone className="h-3 w-3" />
            {phoneDisplay}
          </a>
          <a
            href={`https://wa.me/${waDigits}?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-200 transition hover:bg-[#7C3AED]/30 sm:text-xs"
          >
            <MessageCircle className="h-3 w-3 text-[#FF7A3D]" />
            WhatsApp Now
          </a>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#2A2D3A] bg-[#0B0C12]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-3.5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <img
              src="/vikraft-logo.png"
              alt="VIKRAFT"
              className="vikraft-logo-img h-6 w-auto sm:h-9"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 sm:flex">
            <Link
              href="/services"
              className={`text-sm font-semibold transition ${
                active === "services"
                  ? "text-white underline decoration-[#7C3AED] decoration-2 underline-offset-8"
                  : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              Services
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setProductsOpen(true)}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductsOpen((v) => !v)}
                className={`inline-flex items-center gap-1 text-sm font-semibold transition ${
                  isClinicContext || active === "qsr"
                    ? "text-white underline decoration-[#7C3AED] decoration-2 underline-offset-8"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <span>Products</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition ${productsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {productsOpen && (
                <div className="absolute left-0 top-full z-50 pt-3">
                  <div className="w-72 rounded-2xl border border-[#2A2D3A] bg-[#171821] p-2 shadow-2xl shadow-black/50">
                    {productItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setProductsOpen(false)}
                          className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-[#0B0C12]"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/15 text-violet-300">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{item.title}</div>
                            <div className="text-xs text-[#9CA3AF]">{item.sub}</div>
                          </div>
                        </Link>
                      );
                    })}
                    <div className="mt-1 border-t border-[#2A2D3A] px-3 py-2 text-[11px] font-medium text-[#9CA3AF]">
                      More industry products coming soon
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a
              href={`https://wa.me/${waDigits}?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#9CA3AF] transition hover:text-white"
            >
              Contact
            </a>

            <VikraftThemeToggle />

            {isClinicContext ? (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Portal Sign In
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-3.5 py-2.5 text-sm font-bold text-white transition hover:border-[#7C3AED]"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#FF7A3D]" />
                  Portal Sign In
                </Link>
                <a
                  href={`https://wa.me/${waDigits}?text=Hi%2C%20I%20want%20to%20start%20a%20project%20with%20VIKRAFT`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
                >
                  Start a Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </nav>

          {/* Mobile Controls (Clean, Zero Crowding) */}
          <div className="flex items-center gap-2 sm:hidden">
            <Link
              href="/login"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#2A2D3A] bg-[#171821] px-2.5 text-xs font-bold text-white"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#FF7A3D]" />
              Sign In
            </Link>
            <VikraftThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2A2D3A] bg-[#171821] text-white"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#2A2D3A] bg-[#0B0C12] px-4 py-4 space-y-3 sm:hidden">
            <div className="space-y-1">
              <Link
                href="/services"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-bold text-white hover:bg-[#171821]"
              >
                Our Services
              </Link>
              <Link
                href="/clinic"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2.5 text-sm font-bold text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-[#FF7A3D]" />
                  VIKRAFT Clinic Suite
                </span>
                <ArrowRight className="h-4 w-4 text-[#7C3AED]" />
              </Link>
              <Link
                href="/qsr"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2.5 text-sm font-bold text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#FF7A3D]" />
                  VIKRAFT QSR Kiosk
                </span>
                <ArrowRight className="h-4 w-4 text-[#7C3AED]" />
              </Link>
              <div className="grid grid-cols-2 gap-1.5 pl-2 pt-1">
                {clinicSubNav.map((sub) => (
                  <Link
                    key={sub.id}
                    href={sub.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      active === sub.id
                        ? "bg-[#7C3AED]/20 text-white"
                        : "text-[#9CA3AF] hover:bg-[#171821] hover:text-white"
                    }`}
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2A2D3A]">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2.5 text-xs font-bold text-white"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#FF7A3D]" />
                Portal Sign In
              </Link>
              <a
                href={`https://wa.me/${waDigits}?text=Hi%2C%20I%20want%20to%20start%20a%20project%20with%20VIKRAFT`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] px-3 py-2.5 text-xs font-bold text-white"
              >
                Start Project
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Clinic Product Sub-Nav (Desktop & Mobile horizontal scroll if needed) */}
        {isClinicContext && (
          <div className="border-t border-[#2A2D3A]/80 bg-[#0B0C12]/90 px-4 py-2 sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF7A3D] sm:text-xs">
                VIKRAFT Clinic Suite
              </span>
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold sm:gap-6">
                {clinicSubNav.map((sub) => (
                  <Link
                    key={sub.id}
                    href={sub.href}
                    className={`transition ${
                      active === sub.id
                        ? "text-white underline decoration-[#7C3AED] decoration-2 underline-offset-4"
                        : "text-[#9CA3AF] hover:text-white"
                    }`}
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function MarketingFooter({ site }: { site?: HeaderSiteProps }) {
  const phoneDisplay = site?.contactPhone || "+91 88189 80001";
  const waDigits = site?.whatsappDigits || "918818980001";
  return (
    <footer className="border-t border-[#2A2D3A] bg-[#0B0C12] px-4 py-10 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-[#9CA3AF] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="flex items-center gap-2">
            <img src="/vikraft-logo.png" alt="VIKRAFT" className="vikraft-logo-img h-5 w-auto sm:h-6" />
          </Link>
          <Link href="/services" className="font-medium hover:text-white">
            Services
          </Link>
          <Link href="/clinic" className="font-medium hover:text-white">
            Clinic Suite
          </Link>
          <Link href="/qsr" className="font-medium hover:text-white">
            QSR Kiosk
          </Link>
          <Link href="/invoice-maker" className="font-medium hover:text-white">
            Invoice Maker
          </Link>
          <Link href="/features" className="font-medium hover:text-white">
            Features
          </Link>
          <Link href="/demo" className="font-medium hover:text-white">
            Live Demo
          </Link>
          <Link href="/security" className="font-medium hover:text-white">
            Security
          </Link>
          <Link href="/login" className="font-bold text-white hover:text-[#7C3AED]">
            Portal Sign In
          </Link>
        </div>
        <span>
          Talk to VIKRAFT:{" "}
          <a
            href={`tel:+${waDigits}`}
            className="font-mono font-bold text-[#FF7A3D] hover:underline"
          >
            {phoneDisplay}
          </a>
        </span>
      </div>

      {/* Floating Quick WhatsApp Button */}
      <a
        href={`https://wa.me/${waDigits}?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20or%20demo%20with%20VIKRAFT`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat with VIKRAFT on WhatsApp"
        className="fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xl shadow-emerald-500/35 transition hover:scale-105 hover:bg-emerald-600 sm:bottom-5 sm:right-5 sm:h-[52px] sm:w-[52px]"
      >
        <MessageCircle className="h-5 w-5 fill-current sm:h-6 sm:w-6" />
      </a>
    </footer>
  );
}
