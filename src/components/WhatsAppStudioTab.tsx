"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Bot,
  Check,
  CheckCheck,
  Copy,
  KeyRound,
  MessageSquare,
  Plus,
  Power,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCog,
} from "lucide-react";
import type { ClinicDetail, WhatsAppThread } from "@/types/clinic";
import { formatTime } from "@/lib/utils";
import { CENTRAL_BOT_DISPLAY, getClinicBookingLink } from "@/lib/whatsapp-routing";

interface WhatsAppStudioTabProps {
  clinic: ClinicDetail;
  onRefresh: () => Promise<void>;
}

interface FaqItem {
  q: string;
  a: string;
}

export function WhatsAppStudioTab({ clinic, onRefresh }: WhatsAppStudioTabProps) {
  const cfg = clinic.agentConfig;
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    clinic.threads[0]?.id || "__NEW__"
  );
  const [configTab, setConfigTab] = useState<"behavior" | "faqs" | "api">("behavior");
  const [copiedBookingLink, setCopiedBookingLink] = useState(false);

  const [simName, setSimName] = useState("Rahul Verma");
  const [simPhone, setSimPhone] = useState("+91 98111 77665");
  const [simMessage, setSimMessage] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [staffReply, setStaffReply] = useState("");
  const [lastBookingToast, setLastBookingToast] = useState<string | null>(null);
  const [aiDiag, setAiDiag] = useState<string | null>(null);
  const [lastProvider, setLastProvider] = useState<string | null>(null);

  const [isEnabled, setIsEnabled] = useState(cfg?.isEnabled ?? true);
  const [agentName, setAgentName] = useState(cfg?.agentName || "AI Receptionist");
  const [whatsappNumber, setWhatsappNumber] = useState(
    cfg?.whatsappNumber || clinic.phone
  );
  const [phoneNumberId, setPhoneNumberId] = useState(cfg?.phoneNumberId || "");
  const [whatsappAccessToken, setWhatsappAccessToken] = useState(
    cfg?.whatsappAccessToken || ""
  );
  const [geminiApiKey, setGeminiApiKey] = useState(cfg?.geminiApiKey || "");
  const [tone, setTone] = useState(cfg?.tone || "WARM_PROFESSIONAL");
  const [autoBook, setAutoBook] = useState(cfg?.autoBookAppointments ?? true);
  const [welcomeMessage, setWelcomeMessage] = useState(cfg?.welcomeMessage || "");
  const [systemPrompt, setSystemPrompt] = useState(cfg?.systemPrompt || "");
  const [handoffKeywords, setHandoffKeywords] = useState(
    cfg?.handoffKeywords || "emergency,bleeding,human"
  );
  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    try {
      return JSON.parse(cfg?.faqJson || "[]");
    } catch {
      return [];
    }
  });
  const [savingConfig, setSavingConfig] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const loadedClinicIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (loadedClinicIdRef.current !== clinic.id) {
      loadedClinicIdRef.current = clinic.id;
      setIsEnabled(cfg?.isEnabled ?? true);
      setAgentName(cfg?.agentName || "AI Receptionist");
      setWhatsappNumber(cfg?.whatsappNumber || clinic.phone);
      setPhoneNumberId(cfg?.phoneNumberId || "");
      setWhatsappAccessToken(cfg?.whatsappAccessToken || "");
      setGeminiApiKey(cfg?.geminiApiKey || "");
      setTone(cfg?.tone || "WARM_PROFESSIONAL");
      setAutoBook(cfg?.autoBookAppointments ?? true);
      setWelcomeMessage(cfg?.welcomeMessage || "");
      setSystemPrompt(cfg?.systemPrompt || "");
      setHandoffKeywords(cfg?.handoffKeywords || "");
      try {
        setFaqs(JSON.parse(cfg?.faqJson || "[]"));
      } catch {
        setFaqs([]);
      }
      if (clinic.threads[0]) {
        setSelectedThreadId((prev) =>
          clinic.threads.some((t) => t.id === prev) ? prev : clinic.threads[0].id
        );
      }
    }
  }, [clinic.id, cfg, clinic.phone, clinic.threads]);

  const activeThread: WhatsAppThread | undefined = clinic.threads.find(
    (t) => t.id === selectedThreadId
  );

  async function handleSimulateMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!simMessage.trim()) return;
    setSendingMsg(true);
    setLastBookingToast(null);
    try {
      const targetPhone =
        activeThread && selectedThreadId !== "__NEW__"
          ? activeThread.contactPhone
          : simPhone;
      const targetName =
        activeThread && selectedThreadId !== "__NEW__"
          ? activeThread.contactName
          : simName;

      const res = await fetch("/api/whatsapp/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinic.id,
          contactPhone: targetPhone,
          contactName: targetName,
          messageBody: simMessage,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSimMessage("");
        setLastProvider(data.result?.aiProvider || null);
        setAiDiag(data.result?.aiError || null);
        if (data.result?.bookedAppointmentId) {
          setLastBookingToast("Appointment auto-booked into Clinic Schedule!");
        }
        await onRefresh();
        if (data.thread?.id) {
          setSelectedThreadId(data.thread.id);
        }
      }
    } finally {
      setSendingMsg(false);
    }
  }

  async function handleStaffReply(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !staffReply.trim()) return;
    await fetch("/api/whatsapp/simulate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        threadId: activeThread.id,
        staffReply,
        status: "HUMAN_HANDOFF",
      }),
    });
    setStaffReply("");
    await onRefresh();
  }

  async function handleToggleThreadStatus(status: string) {
    if (!activeThread) return;
    await fetch("/api/whatsapp/simulate", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threadId: activeThread.id, status }),
    });
    await onRefresh();
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await fetch(`/api/clinics/${clinic.id}/agent`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isEnabled,
          agentName,
          whatsappNumber,
          phoneNumberId,
          whatsappAccessToken,
          geminiApiKey,
          tone,
          autoBookAppointments: autoBook,
          welcomeMessage,
          systemPrompt,
          handoffKeywords,
          faqJson: JSON.stringify(faqs),
        }),
      });
      if (res.ok) {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
        await onRefresh();
      }
    } finally {
      setSavingConfig(false);
    }
  }

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/whatsapp/webhook`
      : "/api/whatsapp/webhook";

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* LEFT: Inbox + Crisp Daylight WhatsApp Business Frame */}
      <div className="xl:col-span-7 grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="glass-card-light md:col-span-4 flex flex-col rounded-3xl p-3">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Chats ({clinic.threads.length})
            </span>
            <button
              onClick={() => setSelectedThreadId("__NEW__")}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700"
            >
              <Plus className="h-3 w-3" />
              Test New
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[540px]">
            {clinic.threads.map((t) => {
              const last = t.messages[t.messages.length - 1];
              const isSelected = selectedThreadId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedThreadId(t.id)}
                  className={`w-full rounded-2xl p-3 text-left transition ${
                    isSelected
                      ? "border border-emerald-300 bg-emerald-50 text-slate-900 shadow-sm"
                      : "border border-slate-100 bg-slate-50/70 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {t.contactName}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                        t.status === "HUMAN_HANDOFF"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {t.status === "HUMAN_HANDOFF" ? "STAFF" : "AI"}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {t.contactPhone}
                  </div>
                  <p className="mt-1 line-clamp-1 text-[11px] text-slate-600">
                    {last?.body}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Classic Daylight WhatsApp Phone Frame */}
        <div className="md:col-span-8 flex flex-col overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-white shadow-xl">
          <div className="flex items-center justify-between bg-[#075e54] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-xs font-extrabold text-slate-950">
                {clinic.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-xs font-bold truncate">
                  {activeThread ? activeThread.contactName : clinic.name}
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                </div>
                <div className="text-[10px] text-emerald-100">
                  {activeThread
                    ? activeThread.status === "HUMAN_HANDOFF"
                      ? "Human staff joined chat"
                      : `${agentName} · ${
                          geminiApiKey.startsWith("gsk_")
                            ? "Groq Llama 3.3 AI"
                            : geminiApiKey.startsWith("sk-")
                              ? "OpenAI GPT-4o Mini"
                              : geminiApiKey
                                ? "Gemini AI"
                                : "Smart Engine"
                        }`
                    : `${agentName} · Simulator Mode`}
                </div>
              </div>
            </div>

            {activeThread && (
              <div>
                {activeThread.status === "HUMAN_HANDOFF" ? (
                  <button
                    onClick={() => handleToggleThreadStatus("AI_ACTIVE")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950"
                  >
                    <Bot className="h-3 w-3" />
                    Resume AI
                  </button>
                ) : (
                  <button
                    onClick={() => handleToggleThreadStatus("HUMAN_HANDOFF")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/25"
                  >
                    <UserCog className="h-3 w-3" />
                    Take Over
                  </button>
                )}
              </div>
            )}
          </div>

          {!activeThread && (
            <div className="flex gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
              <input
                value={simName}
                onChange={(e) => setSimName(e.target.value)}
                placeholder="Patient Name"
                className="glass-input-light flex-1 rounded-xl px-2.5 py-1 text-xs"
              />
              <input
                value={simPhone}
                onChange={(e) => setSimPhone(e.target.value)}
                placeholder="+91 Phone"
                className="glass-input-light w-32 rounded-xl px-2.5 py-1 text-xs"
              />
            </div>
          )}

          {lastBookingToast && (
            <div className="bg-emerald-600 px-3 py-1.5 text-center text-[11px] font-bold text-white">
              <Sparkles className="mr-1 inline h-3.5 w-3.5" />
              {lastBookingToast}
            </div>
          )}

          <div className="bg-whatsapp-light flex-1 space-y-2.5 overflow-y-auto p-3.5 min-h-[370px] max-h-[410px]">
            <div className="mx-auto w-fit rounded-lg bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500 shadow-sm">
              TODAY ·{" "}
              {geminiApiKey.startsWith("gsk_")
                ? "GROQ LLAMA 3.3 CONNECTED"
                : geminiApiKey.startsWith("sk-")
                  ? "OPENAI CONNECTED"
                  : geminiApiKey
                    ? "GEMINI AI CONNECTED"
                    : "SMART AI SANDBOX"}
            </div>

            {!activeThread ? (
              <div className="mx-auto max-w-xs rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-sm">
                <p className="font-display text-sm font-semibold text-slate-900">
                  Test {clinic.name}&apos;s WhatsApp AI
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Tap a quick prompt to test live slots & auto-booking:
                </p>
                <div className="mt-3 flex flex-col gap-1.5">
                  {[
                    "Book an appointment tomorrow 5 pm",
                    "Available slots today?",
                    "What is the consultation fee?",
                    "Severe pain emergency please help",
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setSimMessage(prompt)}
                      className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-left text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      &ldquo;{prompt}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeThread.messages.map((m) => {
                const isPatient = m.sender === "PATIENT";
                return (
                  <div
                    key={m.id}
                    className={`flex ${isPatient ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${
                        isPatient
                          ? "rounded-tl-sm bg-white text-slate-900"
                          : m.sender === "HUMAN_STAFF"
                          ? "rounded-tr-sm bg-sky-100 text-slate-900"
                          : "rounded-tr-sm bg-[#d9fdd3] text-slate-900"
                      }`}
                    >
                      {!isPatient && (
                        <div className="mb-0.5 flex items-center justify-between gap-2 text-[9px] font-bold text-emerald-800">
                          <span>
                            {m.sender === "HUMAN_STAFF" ? "Clinic Desk" : agentName}
                          </span>
                          {m.intent && (
                            <span className="rounded bg-black/5 px-1 py-0.5 font-mono text-[8px] text-slate-600">
                              {m.intent}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="whitespace-pre-wrap leading-relaxed">
                        {m.body}
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[9px] text-slate-500">
                        <span>{formatTime(m.createdAt)}</span>
                        {!isPatient && (
                          <CheckCheck className="h-3 w-3 text-sky-600" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-200 bg-[#f0f2f5] p-2.5 space-y-2">
            {(aiDiag || lastProvider) && (
              <div
                className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${
                  aiDiag || lastProvider === "FALLBACK"
                    ? "border-amber-300 bg-amber-50 text-amber-900"
                    : "border-emerald-300 bg-emerald-50 text-emerald-900"
                }`}
              >
                <span>AI Engine: <strong>{lastProvider || "UNKNOWN"}</strong></span>
                {aiDiag && <span className="ml-2">· Reason: {aiDiag}</span>}
              </div>
            )}
            <div className="flex flex-wrap gap-1">
              {["Available slots?", "Book slot today 6 pm", "Fees kitni hai?"].map(
                (chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSimMessage(chip)}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-emerald-50"
                  >
                    {chip}
                  </button>
                )
              )}
            </div>

            <form onSubmit={handleSimulateMessage} className="flex gap-1.5">
              <input
                value={simMessage}
                onChange={(e) => setSimMessage(e.target.value)}
                placeholder="Type as patient on WhatsApp..."
                className="glass-input-light flex-1 rounded-full px-3.5 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={sendingMsg}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white shadow hover:bg-[#008f6f] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {activeThread && (
              <form onSubmit={handleStaffReply} className="flex gap-1.5">
                <input
                  value={staffReply}
                  onChange={(e) => setStaffReply(e.target.value)}
                  placeholder="Reply manually as Reception Staff..."
                  className="glass-input-light flex-1 rounded-full px-3 py-1.5 text-[11px]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-sky-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-700"
                >
                  Staff Reply
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: Light Glass AI Agent Brain */}
      <form
        onSubmit={handleSaveConfig}
        className="glass-card-light xl:col-span-5 flex flex-col justify-between rounded-3xl p-6 space-y-5"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  AI Receptionist Studio
                </h2>
                <p className="text-[11px] text-slate-500">
                  Manage bot personality, FAQs & Cloud API
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsEnabled(!isEnabled)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                isEnabled
                  ? "border border-emerald-200 bg-emerald-100 text-emerald-800"
                  : "border border-slate-200 bg-slate-100 text-slate-500"
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              {isEnabled ? "AI ON" : "PAUSED"}
            </button>
          </div>

          <div className="grid grid-cols-3 rounded-2xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
            {[
              { id: "behavior", label: "Behavior" },
              { id: "faqs", label: `FAQs (${faqs.length})` },
              { id: "api", label: "AI & Meta API" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setConfigTab(t.id as "behavior" | "faqs" | "api")}
                className={`rounded-xl py-1.5 transition ${
                  configTab === t.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {configTab === "behavior" && (
            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Bot Name
                </label>
                <input
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="font-bold text-slate-800">
                  Auto-book free slots into calendar
                </span>
                <input
                  type="checkbox"
                  checked={autoBook}
                  onChange={(e) => setAutoBook(e.target.checked)}
                  className="h-4 w-4 accent-sky-600"
                />
              </label>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  First Greeting Message
                </label>
                <textarea
                  rows={2}
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  className="glass-input-light w-full rounded-2xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  AI System Instructions
                </label>
                <textarea
                  rows={3}
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="glass-input-light w-full rounded-2xl px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {configTab === "faqs" && (
            <div className="space-y-3.5">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-bold text-rose-700">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Emergency / Handoff Keywords
                </label>
                <input
                  value={handoffKeywords}
                  onChange={(e) => setHandoffKeywords(e.target.value)}
                  className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Trained Clinic FAQs
                  </span>
                  <button
                    type="button"
                    onClick={() => setFaqs([...faqs, { q: "", a: "" }])}
                    className="text-xs font-bold text-sky-700 hover:underline"
                  >
                    + Add Q&A
                  </button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {faqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-2.5"
                    >
                      <div className="flex gap-1.5">
                        <input
                          value={faq.q}
                          onChange={(e) => {
                            const next = [...faqs];
                            next[idx].q = e.target.value;
                            setFaqs(next);
                          }}
                          placeholder="Patient Question..."
                          className="glass-input-light flex-1 rounded-lg px-2 py-1 text-[11px]"
                        />
                        <button
                          type="button"
                          onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={faq.a}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[idx].a = e.target.value;
                          setFaqs(next);
                        }}
                        placeholder="Bot Answer..."
                        className="glass-input-light w-full rounded-lg px-2 py-1 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {configTab === "api" && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-bold text-sky-800">
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                  AI API Key (Groq <code className="font-mono">gsk_</code> / OpenAI <code className="font-mono">sk-</code> / Gemini <code className="font-mono">AIza</code>)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="gsk_... or sk-... or AIza..."
                  className="glass-input-light w-full rounded-xl px-3 py-2 font-mono text-xs"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Recommended: Free <strong>Groq API Key</strong> (<code className="font-mono">gsk_...</code> from console.groq.com) — ultra-fast &amp; super accurate in Hinglish!
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    WhatsApp Number
                  </label>
                  <input
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="glass-input-light w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Meta Phone Number ID
                  </label>
                  <input
                    value={phoneNumberId}
                    onChange={(e) => setPhoneNumberId(e.target.value)}
                    placeholder="From Meta App Dashboard"
                    className="glass-input-light w-full rounded-xl px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-sky-600" />
                  Meta Cloud API Access Token
                </label>
                <input
                  type="password"
                  value={whatsappAccessToken}
                  onChange={(e) => setWhatsappAccessToken(e.target.value)}
                  placeholder="EAAG..."
                  className="glass-input-light w-full rounded-xl px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3.5 text-[11px] text-slate-300">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>Meta Cloud API Webhook URL</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(webhookUrl);
                      setCopiedWebhook(true);
                      setTimeout(() => setCopiedWebhook(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[10px] hover:bg-white/20"
                  >
                    {copiedWebhook ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedWebhook ? "Copied" : "Copy"}
                  </button>
                </div>
                <code className="mt-1 block truncate text-cyan-300">
                  {webhookUrl}
                </code>
                <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-400">
                  <AlertTriangle className="h-3 w-3 text-amber-400" />
                  Verify token: `clinicflow_verify_2026`
                </div>
              </div>
            </div>
          )}
        </div>

        {/* VIKRAFT Central Bot 1-Click Booking Link */}
        <div className="rounded-2xl border border-violet-200 bg-violet-50/80 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">
                1-Click Patient Booking Link (VIKRAFT Bot {CENTRAL_BOT_DISPLAY})
              </div>
              <div className="text-[11px] text-slate-600">
                Google Maps, Instagram aur Reception QR par lagayein — bina apna WhatsApp band kiye!
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(getClinicBookingLink(clinic.slug));
                  setCopiedBookingLink(true);
                  setTimeout(() => setCopiedBookingLink(false), 1800);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-violet-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-violet-700 hover:bg-violet-100"
              >
                {copiedBookingLink ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedBookingLink ? "Copied" : "Copy Link"}
              </button>
              <a
                href={getClinicBookingLink(clinic.slug)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
              >
                Test Bot
              </a>
            </div>
          </div>
          <code className="mt-2 block truncate rounded-lg bg-white/80 px-2.5 py-1.5 font-mono text-[11px] text-violet-800 border border-violet-200/80">
            {getClinicBookingLink(clinic.slug)}
          </code>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          {savedNotice ? (
            <span className="text-xs font-bold text-emerald-700">
              ✓ Saved to {clinic.name}
            </span>
          ) : (
            <span className="text-[11px] text-slate-500">
              Changes apply instantly to WhatsApp AI
            </span>
          )}
          <button
            type="submit"
            disabled={savingConfig}
            className="rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/20"
          >
            {savingConfig ? "Saving..." : "Save Agent Config"}
          </button>
        </div>
      </form>
    </div>
  );
}
