"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandBackdrop } from "@/components/BrandBackdrop";
import { VikraftThemeToggle } from "@/components/VikraftThemeToggle";
import {
  ArrowRight,
  Bot,
  Building2,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  Stethoscope,
} from "lucide-react";

interface DemoAccount {
  label: string;
  sublabel: string;
  roleBadge: string;
  email: string;
  password: string;
}

const DEMO_CLINIC_ACCOUNTS: DemoAccount[] = [
  {
    label: "Dr. Rohan Sharma",
    sublabel: "Aarogya Care Polyclinic · Clinic Admin",
    roleBadge: "MEDICAL CLINIC",
    email: "rohan@aarogyaclinic.in",
    password: "doctor123",
  },
  {
    label: "Dr. Priya Nair",
    sublabel: "Aarogya Care · Individual Doctor Workspace",
    roleBadge: "DOCTOR LOGIN",
    email: "priya@aarogyaclinic.in",
    password: "doctor123",
  },
  {
    label: "Dr. Ananya Verma",
    sublabel: "PearlSmile Dental Studio · Dedicated Portal",
    roleBadge: "DENTAL",
    email: "ananya@pearlsmile.in",
    password: "doctor123",
  },
  {
    label: "Dr. Kabir Mehta",
    sublabel: "Paws & Claws Vet Hospital · Dedicated Portal",
    roleBadge: "VETERINARY",
    email: "kabir@pawsandclaws.vet",
    password: "doctor123",
  },
];

export function LoginPortal({
  nextPath,
  initialShowDemo = false,
}: {
  nextPath?: string;
  initialShowDemo?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDemo, setShowDemo] = useState(initialShowDemo);

  async function doLogin(targetEmail: string, targetPassword: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail.trim(), password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      const dest =
        nextPath && nextPath.startsWith("/") ? nextPath : data.redirectTo || "/";
      window.location.assign(dest);
    } catch {
      setError("Network error while signing in");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    doLogin(email, password);
  }

  return (
    <div className="vikraft-public-shell min-h-screen grid grid-cols-1 bg-[#0B0C12] text-white lg:grid-cols-12">
      {/* Left Brand Identity Showcase */}
      <div className="relative flex flex-col justify-between overflow-hidden border-b border-[#2A2D3A] bg-[#0B0C12] p-8 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-14">
        <BrandBackdrop variant="hero" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <img src="/vikraft-logo.png" alt="VIKRAFT" className="vikraft-logo-img h-8 w-auto sm:h-9" />
          </Link>
          <div className="flex items-center gap-2">
            <VikraftThemeToggle />
            <Link
              href="/"
              className="rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2 text-[11px] font-bold text-[#9CA3AF] transition hover:text-white"
            >
              Back to Website
            </Link>
          </div>
        </div>

        <div className="relative z-10 my-12 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3.5 py-1.5 text-xs font-bold text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
            Private Workspace for Your Clinic &amp; Doctors
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.08]">
            Sign in to Your{" "}
            <span className="bg-gradient-to-r from-[#7C3AED] to-[#FF7A3D] bg-clip-text text-transparent">
              Clinic Portal
            </span>
            .
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-[#9CA3AF]">
            Use the email and password provided for your clinic or doctor account. Every clinic&apos;s
            appointments, patient records, and billing are completely private and synced in real
            time.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#171821] p-4">
              <Building2 className="h-5 w-5 text-[#7C3AED]" />
              <div className="mt-2 text-xs font-bold text-white">
                Dedicated Practice Portal
              </div>
              <div className="mt-0.5 text-[11px] text-[#9CA3AF]">
                Custom schedules, patients/pets &amp; GST billing
              </div>
            </div>
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#171821] p-4">
              <Bot className="h-5 w-5 text-[#FF7A3D]" />
              <div className="mt-2 text-xs font-bold text-white">
                Smart Clinical Desk
              </div>
              <div className="mt-0.5 text-[11px] text-[#9CA3AF]">
                Online slot booking, consultations &amp; digital Rx
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#9CA3AF]">
          VIKRAFT · Practice Management &amp; Clinical Suite
        </div>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex items-center justify-center bg-[#0B0C12] p-6 sm:p-10 lg:col-span-6">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-8 shadow-2xl shadow-black/40">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                Clinic &amp; Doctor Login
              </h2>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Enter your clinic or practitioner credentials
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
                  <input
                    type="email"
                    required
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@yourclinic.in"
                    className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-200">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] py-3 text-sm font-bold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9] disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>

          {initialShowDemo && (
            <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-4">
              <button
                type="button"
                onClick={() => setShowDemo(!showDemo)}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-violet-300">
                  <Stethoscope className="h-3.5 w-3.5 text-[#FF7A3D]" />
                  Explore Demo Clinic Accounts
                </span>
                {showDemo ? (
                  <ChevronUp className="h-4 w-4 text-[#9CA3AF]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#9CA3AF]" />
                )}
              </button>

              {showDemo && (
                <div className="mt-3 space-y-2">
                  {DEMO_CLINIC_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      disabled={loading}
                      onClick={() => doLogin(acc.email, acc.password)}
                      className="flex w-full items-center justify-between rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] px-3.5 py-2.5 text-left transition hover:border-[#7C3AED]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold text-white">
                            {acc.label}
                          </span>
                          <span className="rounded-md border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-violet-200">
                            {acc.roleBadge}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#9CA3AF]">
                          {acc.sublabel}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#FF7A3D]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
