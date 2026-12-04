"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  MessageCircle,
  Printer,
  Receipt,
  Send,
  Share2,
  Sparkles,
  Stethoscope,
  UserPlus,
} from "lucide-react";

type DemoTab = "queue" | "rx" | "bill" | "whatsapp";

interface QueueItem {
  id: string;
  token: number;
  patientName: string;
  phone: string;
  doctor: string;
  slot: string;
  reason: string;
  status: "WAITING" | "IN_CABIN" | "COMPLETED";
  vitals: { bp: string; temp: string; spo2: string; weight: string };
  rx: string[];
  fee: number;
  paymentMode: "UPI" | "Cash" | "Card";
}

export interface InteractiveDemoProps {
  initialClinicName?: string;
  initialDoctorName?: string;
  initialCity?: string;
  initialSpecialty?: string;
}

const RX_TEMPLATES: { label: string; items: string[] }[] = [
  {
    label: "Viral Fever",
    items: [
      "Tab. Paracetamol 650mg — 1 tab SOS for fever (Max 3/day)",
      "Tab. Cetirizine 10mg — 1 tab at bedtime x 5 days",
      "Plenty of oral fluids & rest for 48 hours",
    ],
  },
  {
    label: "Acidity / Gastritis",
    items: [
      "Cap. Pantoprazole 40mg — 1 cap empty stomach morning x 7 days",
      "Syp. Sucralfate + Oxetacaine — 2 tsp before meals x 5 days",
    ],
  },
  {
    label: "Hypertension Follow-Up",
    items: [
      "Tab. Telmisartan 40mg — 1 tab once daily after breakfast",
      "Low-salt diet & daily 30-min brisk walk; re-check BP in 14 days",
    ],
  },
];

const INITIAL_QUEUE: QueueItem[] = [
  {
    id: "q1",
    token: 1,
    patientName: "Aarav Verma",
    phone: "+91 98201 11223",
    doctor: "Dr. Rohan Sharma",
    slot: "10:15 AM",
    reason: "Fever & throat pain since 2 days",
    status: "IN_CABIN",
    vitals: { bp: "118/78", temp: "100.4°F", spo2: "98%", weight: "68 kg" },
    rx: [
      "Tab. Paracetamol 650mg — 1 tab SOS for fever",
      "Warm saline gargles 3 times daily",
    ],
    fee: 500,
    paymentMode: "UPI",
  },
  {
    id: "q2",
    token: 2,
    patientName: "Meera Joshi",
    phone: "+91 97654 33445",
    doctor: "Dr. Priya Nair",
    slot: "10:30 AM",
    reason: "Pediatric routine checkup",
    status: "WAITING",
    vitals: { bp: "110/70", temp: "98.6°F", spo2: "99%", weight: "24 kg" },
    rx: ["Multivitamin Drops — 1 ml once daily"],
    fee: 600,
    paymentMode: "Cash",
  },
  {
    id: "q3",
    token: 3,
    patientName: "Suresh Kulkarni",
    phone: "+91 99112 77889",
    doctor: "Dr. Rohan Sharma",
    slot: "10:45 AM",
    reason: "BP follow-up",
    status: "COMPLETED",
    vitals: { bp: "132/84", temp: "98.4°F", spo2: "98%", weight: "74 kg" },
    rx: ["Tab. Telmisartan 40mg — 1 tab once daily after breakfast"],
    fee: 500,
    paymentMode: "UPI",
  },
];

export function InteractiveDemoWorkspace({
  initialClinicName,
  initialDoctorName,
  initialCity,
  initialSpecialty,
}: InteractiveDemoProps) {
  const clinicName = initialClinicName?.trim() || "Aarogya Care Polyclinic";
  const primaryDoctor = initialDoctorName?.trim() || "Dr. Rohan Sharma";
  const clinicCity = initialCity?.trim() || "42, MG Road, Indiranagar, Bengaluru";
  const primarySpecialty = initialSpecialty?.trim() || "General Physician";

  const doctorsList = [
    { name: primaryDoctor, specialty: primarySpecialty, fee: 500 },
    ...(primaryDoctor !== "Dr. Priya Nair"
      ? [{ name: "Dr. Priya Nair", specialty: "Specialist Consultant", fee: 600 }]
      : []),
  ];

  const [activeTab, setActiveTab] = useState<DemoTab>("queue");
  const [queue, setQueue] = useState<QueueItem[]>(() =>
    INITIAL_QUEUE.map((item, idx) =>
      idx === 0 || idx === 2 ? { ...item, doctor: primaryDoctor } : item
    )
  );
  const [selectedId, setSelectedId] = useState<string>("q1");

  const [walkName, setWalkName] = useState("");
  const [walkPhone, setWalkPhone] = useState("");
  const [walkDoctor, setWalkDoctor] = useState(primaryDoctor);
  const [walkReason, setWalkReason] = useState("");
  const [walkNotice, setWalkNotice] = useState<string | null>(null);

  // Shareable personalized link builder
  const [showShareBuilder, setShowShareBuilder] = useState(false);
  const [shareClinic, setShareClinic] = useState(clinicName);
  const [shareDoctor, setShareDoctor] = useState(primaryDoctor);
  const [shareCity, setShareCity] = useState(clinicCity);
  const [copiedLink, setCopiedLink] = useState(false);

  const [waInput, setWaInput] = useState("");
  const [waMessages, setWaMessages] = useState<
    { sender: "patient" | "ai"; text: string; time: string }[]
  >([
    {
      sender: "ai",
      text: `Hello! Welcome to ${clinicName}. How can I help you today? You can ask about ${primaryDoctor}'s timings, fees, or book an appointment.`,
      time: "10:02 AM",
    },
  ]);

  const selectedPatient = queue.find((q) => q.id === selectedId) || queue[0];

  function handleAddWalkIn(e: React.FormEvent) {
    e.preventDefault();
    if (!walkName.trim()) return;
    const docObj = doctorsList.find((d) => d.name === walkDoctor) || doctorsList[0];
    const nextToken = queue.reduce((max, q) => Math.max(max, q.token), 0) + 1;
    const newItem: QueueItem = {
      id: `q-${Date.now()}`,
      token: nextToken,
      patientName: walkName.trim(),
      phone: walkPhone.trim() || "+91 98000 00000",
      doctor: docObj.name,
      slot: "Walk-In Now",
      reason: walkReason.trim() || "General Consultation",
      status: "WAITING",
      vitals: { bp: "120/80", temp: "98.6°F", spo2: "99%", weight: "65 kg" },
      rx: [],
      fee: docObj.fee,
      paymentMode: "UPI",
    };
    setQueue((prev) => [newItem, ...prev]);
    setSelectedId(newItem.id);
    setWalkName("");
    setWalkPhone("");
    setWalkReason("");
    setWalkNotice(`Token #${nextToken} assigned to ${newItem.patientName}!`);
    setTimeout(() => setWalkNotice(null), 4000);
  }

  function updateSelected(patch: Partial<QueueItem>) {
    setQueue((prev) =>
      prev.map((q) => (q.id === selectedPatient.id ? { ...q, ...patch } : q))
    );
  }

  function handleWaSend(customText?: string) {
    const text = (customText ?? waInput).trim();
    if (!text) return;
    const now = "Just now";
    const lower = text.toLowerCase();

    let reply =
      `Sure! ${primaryDoctor} (${primarySpecialty}) is available today from 9:30 AM to 8:00 PM at ${clinicName}. Would you like me to book a slot? Please share your name and preferred time.`;

    if (lower.includes("fee") || lower.includes("kitni") || lower.includes("charge")) {
      reply =
        `Consultation fee at ${clinicName} is ₹500 for ${primaryDoctor}. Shall I book an appointment for you?`;
    } else if (lower.includes("timing") || lower.includes("open") || lower.includes("kab")) {
      reply =
        `${clinicName} is open Mon–Sat: 9:30 AM – 8:00 PM, and Sunday: 10:00 AM – 1:30 PM. Today's 11:15 AM and 11:45 AM slots are open!`;
    } else if (
      lower.includes("book") ||
      lower.includes("kal") ||
      lower.includes("11") ||
      lower.includes("appointment") ||
      lower.includes("milna")
    ) {
      reply =
        `Great! I have 11:15 AM available with ${primaryDoctor}. Shall I confirm your booking for 11:15 AM? Just reply with your full name to get your Token #.`;
    } else if (lower.includes("confirm") || lower.includes("haan") || lower.includes("yes")) {
      reply =
        `Confirmed! Your appointment with ${primaryDoctor} at ${clinicName} is booked for 11:15 AM (Token #14). Please arrive 10 mins early at ${clinicCity}.`;
    }

    setWaMessages((prev) => [
      ...prev,
      { sender: "patient", text, time: now },
      { sender: "ai", text: reply, time: now },
    ]);
    if (!customText) setWaInput("");
  }

  const tabs: { id: DemoTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "queue", label: "1. Walk-In & Queue", icon: UserPlus },
    { id: "rx", label: "2. Vitals & 1-Click Rx", icon: Stethoscope },
    { id: "bill", label: "3. A4 Bill + Rx Print", icon: Printer },
    { id: "whatsapp", label: "4. WhatsApp AI Demo", icon: Bot },
  ];

  function buildShareUrl() {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://vikraft.clinic";
    const params = new URLSearchParams();
    if (shareClinic.trim()) params.set("clinic", shareClinic.trim());
    if (shareDoctor.trim()) params.set("doctor", shareDoctor.trim());
    if (shareCity.trim()) params.set("city", shareCity.trim());
    return `${origin}/demo?${params.toString()}`;
  }

  function handleCopyShareUrl() {
    const url = buildShareUrl();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-[#2A2D3A] bg-[#171821] shadow-2xl shadow-black/40">
      {/* Top Simulated App Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2D3A] bg-[#0B0C12] px-5 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7C3AED]">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-xs font-extrabold tracking-tight">
              {clinicName} — Interactive Live Sandbox
            </div>
            <div className="text-[10px] text-[#9CA3AF]">
              Try clicking tabs, adding a walk-in token, applying 1-click Rx, or chatting with WhatsApp AI
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowShareBuilder((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-200 transition hover:bg-[#7C3AED]/30"
          >
            <Share2 className="h-3 w-3" />
            Create Custom Demo Link
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FF7A3D]">
            <Sparkles className="h-3 w-3" />
            Interactive Demo
          </span>
        </div>
      </div>

      {/* Personalized Shareable Demo Link Builder */}
      {showShareBuilder && (
        <div className="border-b border-[#2A2D3A] bg-[#171821] px-5 py-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-white">
              Generate a Personalized Demo Link for Any Doctor
            </div>
            <span className="text-[11px] text-[#9CA3AF]">
              Doctor opens link → sees their own Clinic Name, Letterhead &amp; AI Receptionist!
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={shareClinic}
              onChange={(e) => setShareClinic(e.target.value)}
              placeholder="Clinic Name (e.g. Verma ENT Clinic)"
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white outline-none focus:border-[#7C3AED]"
            />
            <input
              type="text"
              value={shareDoctor}
              onChange={(e) => setShareDoctor(e.target.value)}
              placeholder="Doctor Name (e.g. Dr. Amit Verma)"
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white outline-none focus:border-[#7C3AED]"
            />
            <input
              type="text"
              value={shareCity}
              onChange={(e) => setShareCity(e.target.value)}
              placeholder="Address / City (e.g. Raipur)"
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white outline-none focus:border-[#7C3AED]"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white hover:bg-[#6D28D9]"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedLink ? "Link Copied!" : "Copy Personalized Link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Namaste ${shareDoctor || "Doctor"}, aapke ${shareClinic || "clinic"} ke liye VIKRAFT clinic software ka live demo ready kiya hai. Yahan dekhein: ${buildShareUrl()}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A3D] px-4 py-2 text-xs font-bold text-white hover:brightness-110"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Share on WhatsApp
            </a>
          </div>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-[#2A2D3A] bg-[#0B0C12]/60 px-4 py-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                  : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-7">
        {activeTab === "queue" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Walk-in Form */}
            <form
              onSubmit={handleAddWalkIn}
              className="space-y-4 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-white">
                  30-Second Quick Walk-In
                </h3>
                <span className="rounded-full border border-[#FF7A3D]/35 bg-[#FF7A3D]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#FF7A3D]">
                  Auto Token #
                </span>
              </div>

              {walkNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/20 px-3 py-2 text-xs font-bold text-violet-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF7A3D]" />
                  {walkNotice}
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#9CA3AF]">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={walkName}
                  onChange={(e) => setWalkName(e.target.value)}
                  placeholder="e.g. Priya Deshmukh"
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2 text-xs text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#9CA3AF]">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={walkPhone}
                  onChange={(e) => setWalkPhone(e.target.value)}
                  placeholder="+91 98110 00000"
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2 text-xs text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#9CA3AF]">
                  Assign Doctor
                </label>
                <select
                  value={walkDoctor}
                  onChange={(e) => setWalkDoctor(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2 text-xs text-white outline-none focus:border-[#7C3AED]"
                >
                  {doctorsList.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name} ({d.specialty} · ₹{d.fee})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[#9CA3AF]">
                  Chief Complaint
                </label>
                <input
                  type="text"
                  value={walkReason}
                  onChange={(e) => setWalkReason(e.target.value)}
                  placeholder="e.g. Cough & mild fever"
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#171821] px-3 py-2 text-xs text-white placeholder-[#9CA3AF]/50 outline-none focus:border-[#7C3AED]"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#6D28D9]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Walk-In &amp; Assign Token
              </button>
            </form>

            {/* Live OPD Queue */}
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-white">
                  Today&apos;s Live OPD Token Queue ({queue.length})
                </h3>
                <span className="text-[11px] font-semibold text-[#9CA3AF]">
                  Click any patient to open in Doctor Cabin
                </span>
              </div>

              <div className="space-y-2.5">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setActiveTab("rx");
                    }}
                    className={`flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                      selectedId === item.id
                        ? "border-[#7C3AED] bg-[#7C3AED]/10"
                        : "border-[#2A2D3A] bg-[#0B0C12] hover:border-[#7C3AED]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C3AED] font-mono text-xs font-extrabold text-white">
                        #{item.token}
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          {item.patientName}
                        </div>
                        <div className="text-[11px] text-[#9CA3AF]">
                          {item.doctor} · {item.slot} · {item.reason}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                          item.status === "IN_CABIN"
                            ? "border-[#7C3AED]/40 bg-[#7C3AED]/20 text-violet-200"
                            : item.status === "COMPLETED"
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                              : "border-[#FF7A3D]/40 bg-[#FF7A3D]/15 text-[#FF7A3D]"
                        }`}
                      >
                        {item.status.replace("_", " ")}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#9CA3AF]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "rx" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-4 py-3">
                <div>
                  <div className="text-xs font-extrabold text-white">
                    Token #{selectedPatient.token} · {selectedPatient.patientName}
                  </div>
                  <div className="text-[11px] text-[#9CA3AF]">
                    {selectedPatient.doctor} · {selectedPatient.reason}
                  </div>
                </div>
                <select
                  value={selectedPatient.status}
                  onChange={(e) =>
                    updateSelected({
                      status: e.target.value as QueueItem["status"],
                    })
                  }
                  className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <option value="WAITING">WAITING</option>
                  <option value="IN_CABIN">IN CABIN</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              {/* Vitals */}
              <div>
                <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#9CA3AF]">
                  Patient Vitals
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      ["bp", "BP (mmHg)"],
                      ["temp", "Temp"],
                      ["spo2", "SpO2"],
                      ["weight", "Weight"],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key} className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-2.5">
                      <label className="block text-[10px] font-bold text-[#9CA3AF]">{label}</label>
                      <input
                        type="text"
                        value={selectedPatient.vitals[key]}
                        onChange={(e) =>
                          updateSelected({
                            vitals: { ...selectedPatient.vitals, [key]: e.target.value },
                          })
                        }
                        className="mt-1 w-full bg-transparent font-mono text-xs font-extrabold text-white outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 1-Click Rx Templates */}
              <div>
                <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#9CA3AF]">
                  1-Click Rx Templates
                </div>
                <div className="flex flex-wrap gap-2">
                  {RX_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => updateSelected({ rx: tpl.items })}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1.5 text-xs font-bold text-violet-200 transition hover:bg-[#7C3AED]/30"
                    >
                      <ClipboardList className="h-3.5 w-3.5 text-[#FF7A3D]" />
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4">
                <div className="mb-2 text-xs font-extrabold text-white">
                  Prescription Items ({selectedPatient.rx.length})
                </div>
                {selectedPatient.rx.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF]">
                    Click a 1-Click Rx Template above to populate medicines instantly.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {selectedPatient.rx.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono font-bold text-[#FF7A3D]">{i + 1}.</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5 lg:col-span-5">
              <div className="space-y-3">
                <h4 className="font-display text-base font-semibold text-white">
                  Ready for Billing &amp; A4 Print?
                </h4>
                <p className="text-xs leading-relaxed text-[#9CA3AF]">
                  Once the doctor saves vitals and Rx, reception immediately sees the updated
                  consultation fee (₹{selectedPatient.fee}) and can print the combined 1-page A4
                  Bill + Prescription.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("bill")}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#7C3AED]/25 hover:bg-[#6D28D9]"
              >
                <Receipt className="h-4 w-4" />
                Preview 1-Page A4 Bill + Rx
              </button>
            </div>
          </div>
        )}

        {activeTab === "bill" && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-bold text-[#9CA3AF]">
                Combined A4 Prescription + Tax Invoice for{" "}
                <span className="text-white">{selectedPatient.patientName}</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedPatient.paymentMode}
                  onChange={(e) =>
                    updateSelected({
                      paymentMode: e.target.value as QueueItem["paymentMode"],
                    })
                  }
                  className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                </select>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A3D] px-4 py-2 text-xs font-bold text-white hover:brightness-110"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print A4 Sheet
                </button>
              </div>
            </div>

            {/* Crisp White Simulated A4 Paper */}
            <div className="rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
                <div>
                  <div className="font-display text-lg font-bold text-slate-900">
                    {clinicName}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {clinicCity} · +91 98110 44221
                  </div>
                </div>
                <div className="text-right text-[11px]">
                  <div className="font-mono font-extrabold text-slate-900">
                    TOKEN #{selectedPatient.token}
                  </div>
                  <div className="text-slate-600">{selectedPatient.doctor}</div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-500">PATIENT</span>
                  <div className="font-bold text-slate-900">{selectedPatient.patientName}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500">VITALS</span>
                  <div className="font-mono text-[11px] font-semibold text-slate-800">
                    BP {selectedPatient.vitals.bp} · {selectedPatient.vitals.temp}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500">SPO2 / WT</span>
                  <div className="font-mono text-[11px] font-semibold text-slate-800">
                    {selectedPatient.vitals.spo2} · {selectedPatient.vitals.weight}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500">PAYMENT</span>
                  <div className="font-bold text-emerald-700">
                    PAID ({selectedPatient.paymentMode})
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="font-display text-sm font-bold text-slate-900">℞ Prescription</div>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {selectedPatient.rx.length > 0 ? (
                    selectedPatient.rx.map((r, idx) => (
                      <li key={idx}>
                        {idx + 1}. {r}
                      </li>
                    ))
                  ) : (
                    <li className="italic text-slate-400">
                      (Ruled space for handwritten notes or select a 1-Click Rx template)
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span>OPD Consultation Fee ({selectedPatient.doctor})</span>
                  <span className="font-mono">₹{selectedPatient.fee}.00</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Total Paid</span>
                  <span className="font-mono text-emerald-700">₹{selectedPatient.fee}.00</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "whatsapp" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/15 px-3 py-1 text-[11px] font-extrabold text-violet-200">
                <MessageCircle className="h-3.5 w-3.5 text-[#FF7A3D]" />
                24/7 Hinglish + English AI Receptionist
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                Test WhatsApp AI Replies Live
              </h3>
              <p className="text-xs leading-relaxed text-[#9CA3AF]">
                Patients message your clinic&apos;s official WhatsApp number in English or Hinglish.
                Try clicking a sample message below or typing your own!
              </p>

              <div className="space-y-2 pt-2">
                {[
                  "Clinic timing kya hai?",
                  `${primaryDoctor} ki fees kitni hai?`,
                  "Kal subah 11 baje appointment book karna hai",
                  "Haan confirm kar dijiye",
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleWaSend(prompt)}
                    className="block w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3.5 py-2 text-left text-xs font-semibold text-slate-200 transition hover:border-[#7C3AED]"
                  >
                    &ldquo;{prompt}&rdquo;
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#2A2D3A] bg-[#efeae2] lg:col-span-7">
              <div className="flex items-center gap-2.5 bg-[#075e54] px-4 py-3 text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">{clinicName} AI Receptionist</div>
                  <div className="text-[10px] text-emerald-200">Online · Official WhatsApp Bot</div>
                </div>
              </div>

              <div className="max-h-80 flex-1 space-y-2.5 overflow-y-auto p-4">
                {waMessages.map((m, i) => (
                  <div
                    key={i}
                    className={`flex ${m.sender === "patient" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                        m.sender === "patient"
                          ? "bg-[#d9fdd3] text-slate-900"
                          : "bg-white text-slate-800"
                      }`}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      <div className="mt-1 text-right text-[9px] text-slate-400">{m.time}</div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleWaSend();
                }}
                className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5 text-slate-900"
              >
                <input
                  type="text"
                  value={waInput}
                  onChange={(e) => setWaInput(e.target.value)}
                  placeholder="Type a message in English or Hinglish..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#075e54] px-4 py-2 text-xs font-bold text-white hover:brightness-110"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2D3A] bg-[#0B0C12] px-5 py-4">
        <div className="text-xs font-semibold text-[#9CA3AF]">
          Want to test the full database-backed portal with your own clinic?
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/login?demo=1"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#171821] px-4 py-2 text-xs font-bold text-white hover:border-[#7C3AED]"
          >
            Open Full Portal Login
          </Link>
          <a
            href="https://wa.me/918818980001?text=Hi%2C%20I%20tried%20the%20VIKRAFT%20demo%20and%20want%20my%207-day%20free%20trial"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A3D] px-4 py-2 text-xs font-bold text-white hover:brightness-110"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Start 7-Day Free Trial
          </a>
        </div>
      </div>
    </div>
  );
}
