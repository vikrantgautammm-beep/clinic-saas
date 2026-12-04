"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  KeyRound,
  MessageCircle,
  Phone,
  Stethoscope,
} from "lucide-react";
import { VikraftThemeToggle } from "@/components/VikraftThemeToggle";

type ActiveNav = "home" | "clinic" | "features" | "demo" | "security";

export function MarketingHeader({ active = "home" }: { active?: ActiveNav }) {
  const [productsOpen, setProductsOpen] = useState(false);

  const isClinicContext =
    active === "clinic" || active === "features" || active === "demo" || active === "security";

  const productItems = [
    {
      href: "/clinic",
      title: "VIKRAFT Clinic Suite",
      sub: "Practice Management & WhatsApp AI",
      icon: Stethoscope,
    },
  ];

  const clinicSubNav: { id: ActiveNav; href: string; label: string }[] = [
    { id: "clinic", href: "/clinic", label: "Overview" },
    { id: "features", href: "/features", label: "Features & Screenshots" },
    { id: "demo", href: "/demo", label: "Live Demo" },
    { id: "security", href: "/security", label: "Security & Privacy" },
  ];

  return (
    <>
      {/* Top Contact Strip */}
      <div className="border-b border-[#2A2D3A] bg-[#0B0C12] px-4 py-2 text-center text-xs text-white sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="font-medium text-[#9CA3AF]">
            Custom Software, Websites &amp; AI Automation:
          </span>
          <a
            href="tel:+918818980001"
            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#FF7A3D] transition hover:text-white"
          >
            <Phone className="h-3 w-3" />
            +91 88189 80001
          </a>
          <a
            href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-0.5 text-xs font-bold text-violet-200 transition hover:bg-[#7C3AED]/30"
          >
            <MessageCircle className="h-3 w-3 text-[#FF7A3D]" />
            WhatsApp Now
          </a>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#2A2D3A] bg-[#0B0C12]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <img
              src="/vikraft-logo.png"
              alt="VIKRAFT"
              className="vikraft-logo-img h-7 w-auto sm:h-9"
            />
          </Link>

          <nav className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/#services"
              className={`hidden text-sm font-semibold transition sm:inline ${
                active === "home"
                  ? "text-white"
                  : "text-[#9CA3AF] hover:text-white"
              }`}
            >
              Services
            </Link>

            {/* Products Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setProductsOpen(true)}
              onMouseLeave={() => setProductsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductsOpen((v) => !v)}
                className={`inline-flex items-center gap-1 text-sm font-semibold transition ${
                  isClinicContext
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
                <div className="absolute right-0 top-full z-50 pt-3 sm:left-0 sm:right-auto">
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
              href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20discuss%20a%20project%20with%20VIKRAFT"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden text-sm font-semibold text-[#9CA3AF] transition hover:text-white sm:inline"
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
                Clinic Sign In
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <a
                href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20to%20start%20a%20project%20with%20VIKRAFT"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
              >
                Start a Project
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            )}
          </nav>
        </div>

        {/* Clinic Product Sub-Nav (shown only inside VIKRAFT Clinic Suite pages) */}
        {isClinicContext && (
          <div className="border-t border-[#2A2D3A]/80 bg-[#0B0C12]/90 px-4 py-2 sm:px-8">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7A3D]">
                VIKRAFT Clinic Suite
              </span>
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold sm:gap-6">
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

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#2A2D3A] bg-[#0B0C12] px-4 py-10 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-[#9CA3AF] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/" className="flex items-center gap-2">
            <img src="/vikraft-logo.png" alt="VIKRAFT" className="vikraft-logo-img h-5 w-auto sm:h-6" />
          </Link>
          <Link href="/#services" className="font-medium hover:text-white">
            Services
          </Link>
          <Link href="/clinic" className="font-medium hover:text-white">
            Clinic Suite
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
        </div>
        <span>
          Talk to VIKRAFT:{" "}
          <a
            href="tel:+918818980001"
            className="font-mono font-bold text-[#FF7A3D] hover:underline"
          >
            +91 88189 80001
          </a>
        </span>
      </div>
    </footer>
  );
}
