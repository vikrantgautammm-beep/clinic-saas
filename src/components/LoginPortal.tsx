"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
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
    <div className="clinical-light-mesh min-h-screen grid grid-cols-1 lg:grid-cols-12 text-slate-900">
      {/* Left Daylight Editorial Showcase */}
      <div className="relative flex flex-col justify-between p-8 lg:col-span-6 lg:p-14 overflow-hidden border-b border-slate-200/80 lg:border-b-0 lg:border-r bg-white/60 backdrop-blur-xl">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-600/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-semibold tracking-tight text-slate-900">
                ClinicFlow OS
              </div>
              <div className="text-[11px] font-semibold text-sky-700">
                Practice Operating System
              </div>
            </div>
          </Link>
        </div>

        <div className="relative z-10 my-12 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-800">
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            Private Workspace for Your Clinic & Doctors
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl leading-[1.08] text-slate-900">
            Sign in to Your{" "}
            <span className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-transparent">
              Clinic Portal
            </span>
            .
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-slate-600">
            Use the email and password provided for your clinic or doctor account. Every clinic&apos;s appointments, patient records, and billing are completely private and synced in real time.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
            <div className="glass-card-light rounded-2xl p-4">
              <Building2 className="h-5 w-5 text-sky-600" />
              <div className="mt-2 text-xs font-bold text-slate-900">
                Dedicated Practice Portal
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                Custom schedules, patients/pets & GST billing
              </div>
            </div>
            <div className="glass-card-light rounded-2xl p-4">
              <Bot className="h-5 w-5 text-emerald-600" />
              <div className="mt-2 text-xs font-bold text-slate-900">
                Smart Clinical Desk
              </div>
              <div className="mt-0.5 text-[11px] text-slate-500">
                Online slot booking, consultations & digital Rx
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          ClinicFlow OS · Clear Daylight Clinical Edition
        </div>
      </div>

      {/* Right Light Glass Sign-In */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:col-span-6">
        <div className="w-full max-w-md space-y-4">
          <div className="glass-card-light rounded-3xl p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
                Clinic & Doctor Login
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter your clinic or practitioner credentials
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@yourclinic.in"
                    className="glass-input-light w-full rounded-2xl py-2.5 pl-10 pr-3.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="glass-input-light w-full rounded-2xl py-2.5 pl-10 pr-3.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-md shadow-sky-600/20 transition hover:brightness-105 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>

          {initialShowDemo && (
            <div className="glass-card-light rounded-3xl p-4">
              <button
                type="button"
                onClick={() => setShowDemo(!showDemo)}
                className="flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
                  <Stethoscope className="h-3.5 w-3.5" />
                  Explore Demo Clinic Accounts
                </span>
                {showDemo ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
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
                      className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left transition hover:border-sky-300 hover:bg-sky-50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {acc.label}
                          </span>
                          <span className="rounded-md border border-sky-200 bg-sky-100 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-sky-800">
                            {acc.roleBadge}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                          {acc.sublabel}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-sky-600" />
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
