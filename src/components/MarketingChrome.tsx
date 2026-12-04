import React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, MessageCircle, Phone } from "lucide-react";
import { VikraftThemeToggle } from "@/components/VikraftThemeToggle";

type ActiveNav = "home" | "clinic" | "features" | "demo" | "security";

export function MarketingHeader({ active = "home" }: { active?: ActiveNav }) {
  const navLinks: { id: ActiveNav; href: string; label: string }[] = [
    { id: "home", href: "/", label: "Agency" },
    { id: "clinic", href: "/clinic", label: "Clinic Suite" },
    { id: "features", href: "/features", label: "Features" },
    { id: "demo", href: "/demo", label: "Live Demo" },
    { id: "security", href: "/security", label: "Security" },
  ];

  return (
    <>
      {/* Top Contact Strip */}
      <div className="border-b border-[#2A2D3A] bg-[#0B0C12] px-4 py-2.5 text-center text-sm text-white">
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
            href="https://wa.me/918818980001?text=Hi%2C%20I%20want%20VIKRAFT%20software%20%26%20website%20for%20my%20clinic"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-200 transition hover:bg-[#7C3AED]/30"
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

          <nav className="flex items-center gap-2 sm:gap-5">
            {navLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={`hidden text-sm font-semibold transition sm:inline ${
                  active === item.id
                    ? "text-white underline decoration-[#7C3AED] decoration-2 underline-offset-8"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <VikraftThemeToggle />
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/25 transition hover:bg-[#6D28D9]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Clinic Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>

        {/* Mobile sub-nav */}
        <div className="flex items-center justify-center gap-5 border-t border-[#2A2D3A]/80 bg-[#0B0C12] px-4 py-2.5 text-xs font-semibold sm:hidden">
          {navLinks.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={
                active === item.id
                  ? "text-white underline decoration-[#7C3AED] underline-offset-4"
                  : "text-[#9CA3AF]"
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
    <footer className="border-t border-[#2A2D3A] bg-[#0B0C12] px-4 py-10 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-[#9CA3AF] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/" className="flex items-center gap-2">
            <img src="/vikraft-logo.png" alt="VIKRAFT" className="vikraft-logo-img h-5 w-auto sm:h-6" />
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
            Security &amp; Privacy
          </Link>
          <Link href="/login" className="font-medium hover:text-white">
            Clinic Sign In
          </Link>
        </div>
        <span>
          For your own software &amp; website:{" "}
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
