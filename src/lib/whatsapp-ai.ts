import { prisma } from "@/lib/prisma";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  findNearestAvailableSlot,
  getAvailableSlotsForDate,
  isSlotAvailable,
} from "@/lib/slots";

interface ProcessWhatsAppInput {
  clinicId: string;
  contactPhone: string;
  contactName: string;
  messageBody: string;
}

interface ProcessWhatsAppResult {
  threadId: string;
  reply: string;
  intent: string;
  bookedAppointmentId?: string;
  handoffTriggered: boolean;
  aiProvider?: string;
  aiError?: string;
}

const IST_OFFSET_MS = 330 * 60 * 1000;

function getNowInIST() {
  const istMs = Date.now() + IST_OFFSET_MS;
  const d = new Date(istMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(), // 0-indexed
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

function formatDateTimeIST(date: Date): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getISTIsoDateOffset(daysOffset: number): string {
  const d = new Date(Date.now() + IST_OFFSET_MS + daysOffset * 86400000);
  return d.toISOString().slice(0, 10);
}

function hasExplicitTime(text: string): boolean {
  return /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje|bj)\b/i.test(text) ||
    /\b\d{1,2}:\d{2}\b/.test(text) ||
    /\b(subah|shaam|evening|morning|dopahar|afternoon)\s*\d{1,2}\b/i.test(text) ||
    /\b\d{1,2}\s*(subah|shaam|evening|morning|dopahar|afternoon)\b/i.test(text);
}

function isHinglishMessage(text: string): boolean {
  return /\b(hai|hain|karni|karna|chahiye|chaiye|chahie|baje|bje|bj|aaj|kal|parso|shaam|sham|subah|kitna|kitni|kab|kahan|kaise|milega|milegi|namaste|ji|haan|nahi|nhi|mera|meri|mujhe|batao|btao|bta|krni|krna|krdo|dikha|dikhao|dijiye|kya|kyu|abhi)\b/i.test(
    text
  );
}

function parseRequestedDateTime(text: string): Date {
  const lower = text.toLowerCase();
  const istNow = getNowInIST();
  let dayOffset = 0;

  if (lower.includes("tomorrow") || lower.includes("kal")) {
    dayOffset = 1;
  } else if (lower.includes("day after") || lower.includes("parso")) {
    dayOffset = 2;
  }

  const timeMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje|bj)?\b/);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const meridiem = timeMatch[3];
    const isEveningWord = /(shaam|evening|night|raat|dopahar|afternoon)/i.test(lower);
    const isMorningWord = /(subah|morning)/i.test(lower);

    if (meridiem === "pm" && hour < 12) hour += 12;
    else if (meridiem === "am" && hour === 12) hour = 0;
    else if (isEveningWord && hour < 12) hour += 12;
    else if (!meridiem && !isMorningWord && hour >= 1 && hour <= 7) {
      hour += 12;
    }

    if (hour >= 8 && hour <= 21 && minute >= 0 && minute < 60) {
      let utcMs =
        Date.UTC(istNow.year, istNow.month, istNow.day + dayOffset, hour, minute, 0, 0) -
        IST_OFFSET_MS;
      if (
        utcMs < Date.now() &&
        dayOffset === 0 &&
        !lower.includes("today") &&
        !lower.includes("aaj")
      ) {
        utcMs += 86400000;
      }
      return new Date(utcMs);
    }
  }

  let nextHour = istNow.hour + 1;
  let extraDay = dayOffset;
  if (nextHour < 10) nextHour = 10;
  if (nextHour > 19) {
    extraDay += 1;
    nextHour = 10;
  }
  return new Date(
    Date.UTC(istNow.year, istNow.month, istNow.day + extraDay, nextHour, 30, 0, 0) -
      IST_OFFSET_MS
  );
}

function formatTonePrefix(tone: string, contactName: string): string {
  const first = contactName.split(" ")[0] || "there";
  if (tone === "FRIENDLY_HINGLISH") return `Namaste ${first} ji! `;
  if (tone === "CONCISE") return "";
  return `Hello ${first}, `;
}

interface GeminiStructuredResponse {
  intent: string;
  action?: "REPLY" | "BOOK" | "RESCHEDULE" | "CANCEL" | "SHOW_CLINICS";
  reply: string;
  shouldBook?: boolean;
  slotISO?: string;
  targetAppointmentId?: string;
  targetAppointmentIds?: string[];
  cancelAll?: boolean;
  doctorName?: string;
  serviceName?: string;
  patientName?: string;
  patientAge?: string;
  patientGender?: string;
  patientBloodGroup?: string;
  patientAllergies?: string;
  patientNotes?: string;
  reason?: string;
}

function summarizeSlotsByWindow(slots: Array<{ label: string; iso: string; available: boolean }>): string {
  const free = slots.filter((s) => s.available);
  if (free.length === 0) return "No free slots left";
  const morning: string[] = [];
  const afternoon: string[] = [];
  const evening: string[] = [];
  for (const s of free) {
    const istHour = new Date(new Date(s.iso).getTime() + IST_OFFSET_MS).getUTCHours();
    const item = `${s.label} [${s.iso}]`;
    if (istHour < 12) morning.push(item);
    else if (istHour < 16) afternoon.push(item);
    else evening.push(item);
  }
  const parts: string[] = [];
  if (morning.length) parts.push(`Morning: ${morning.join(", ")}`);
  if (afternoon.length) parts.push(`Afternoon: ${afternoon.join(", ")}`);
  if (evening.length) parts.push(`Evening: ${evening.join(", ")}`);
  return parts.join(" | ");
}

async function tryAIStructuredReply(params: {
  apiKey: string;
  systemPrompt: string;
  nowIstText: string;
  patientProfileSummary: string;
  existingAppointments: string;
  clinicSummary: string;
  freeSlotsSummary: string;
  history: string;
  userMessage: string;
}): Promise<{ data: GeminiStructuredResponse | null; provider: string; error?: string }> {
  const key = params.apiKey.trim();
  if (!key) return { data: null, provider: "FALLBACK", error: "No AI API key configured" };

  const prompt = `
${params.systemPrompt}
Current Date & Time (IST): ${params.nowIstText}
Patient Profile on File:
${params.patientProfileSummary}

Conversation & Intelligence Rules:
- You are a sharp, warm, human-like Indian clinic receptionist talking on WhatsApp. NEVER sound robotic, scripted, or like a form.
- Understand ANY writing style effortlessly: Hinglish, Hindi-in-Roman, broken English, WhatsApp shorthand ("kb", "bje", "krdo", "kitna", "kaha", "kal", "aaj", "haan", "nhi", "thik h", "bhai", "sir"), typos, or voice-to-text messages.
- Mirror the patient's language and tone naturally: if they write in casual Hinglish, reply in natural everyday Hinglish; if they write in English, reply in crisp, friendly English.
- Read "Recent Conversation" carefully so you ALWAYS understand short follow-ups ("5 bje ki kardo", "kal?", "haan", "ok", "kitni fees?", "location?", "doctor kaun hai?") in full context.
- If the patient shares a symptom or pain (e.g., "bahut bukhar hai", "pet dard", "daant me dard"), show brief empathy first ("Take care! ...") and offer to book the earliest available slot.
- Never repeat the same greeting or canned menu twice in a row. Never say "Namaste" again if AI_AGENT already greeted them in Recent Conversation.
- Keep replies crisp, natural, and WhatsApp-friendly (1–3 short sentences, easy to read on phone).
- Always check "Patient's Existing Upcoming Appointments" before answering status, cancel, or reschedule questions.
- SMART BOOKING RULES (Zero Friction — never irritate the patient!):
  * Check "Patient Profile on File" above. Only ask for what is genuinely needed to book:
    - If Name is MISSING: politely ask their name (if WhatsApp profile already gave a real name, DO NOT ask again!).
    - Preferred Day & Time: must match a free slot in "Real-Time Available Free Slots". If they say "5 bje" or "shaam ko", pick the closest free slot (e.g. 05:00 PM) or offer 2–3 nearest slots!
    - Visit Reason: if they already mentioned a symptom/service, use it. If they just say "5 bje ki kardo" / "book kardo" without a symptom, you can STILL BOOK right away with reason "OPD Consultation" (don't block booking just to ask for Blood Group, Allergies, Age, or Gender!).
    - Age, Gender, Blood Group, Allergies: NEVER block or delay a booking for these! Collect them only if the patient naturally mentions them or after confirming if relevant.
  * Whenever the patient mentions ANY detail (name, age, gender, blood group, allergies, notes, reason), fill those JSON fields immediately so they get saved.
  * "BOOK": Use as soon as you have a valid Day/Time (matching a free slot) + Name (on file or from WhatsApp contact). Set exact "slotISO" from Real-Time Available Free Slots.
  * "RESCHEDULE": Use when the patient asks to shift/change an existing appointment to a new time. Set "targetAppointmentId" and new "slotISO".
  * "CANCEL": Use when the patient clearly asks to cancel one or all existing appointments. Set "targetAppointmentId" or "cancelAll": true + "targetAppointmentIds".
  * "SHOW_CLINICS": IMPORTANT — A Clinic is NOT a Doctor! If the patient asks which clinics are available, asks for another/other clinic, or wants to switch clinics, NEVER list doctors — set action to "SHOW_CLINICS" and reply with the numbered list of All VIKRAFT Partner Clinics (with reply 1 / 2 / Book <slug>).
  * "REPLY": For greetings, general chat, symptom triage, fees, timings, directions, or clarifying a time slot.

Clinic Knowledge:
${params.clinicSummary}

Patient's Existing Upcoming Appointments:
${params.existingAppointments}

Real-Time Available Free Slots (IST):
${params.freeSlotsSummary}

Recent Conversation:
${params.history}

New WhatsApp message from patient: "${params.userMessage}"

Respond ONLY with valid JSON matching this schema:
{
  "intent": "BOOK_APPOINTMENT" | "RESCHEDULE_APPOINTMENT" | "CANCEL_APPOINTMENT" | "CHECK_SLOTS" | "PRICING" | "CHECK_HOURS" | "FAQ_MATCH" | "GENERAL_QUERY",
  "action": "REPLY" | "BOOK" | "RESCHEDULE" | "CANCEL" | "SHOW_CLINICS",
  "reply": "Warm, human-like, concise WhatsApp reply",
  "shouldBook": boolean,
  "slotISO": "Exact ISO-8601 timestamp from Real-Time Available Free Slots if action is BOOK or RESCHEDULE, else empty string",
  "targetAppointmentId": "Appointment ID from Existing Upcoming Appointments if cancelling/rescheduling one, else empty string",
  "targetAppointmentIds": ["Array of Appointment IDs if cancelling multiple/all, else empty array"],
  "cancelAll": false,
  "doctorName": "exact doctor name if chosen or empty string",
  "serviceName": "exact service name if chosen or empty string",
  "patientName": "patient's full name gathered from conversation or empty string",
  "patientAge": "patient's age if mentioned (e.g. '28') or empty string",
  "patientGender": "Male | Female | Other if mentioned or empty string",
  "patientBloodGroup": "blood group if mentioned (e.g. 'O+', 'B+') or empty string",
  "patientAllergies": "allergies if mentioned (e.g. 'None', 'Penicillin') or empty string",
  "patientNotes": "medical history / ongoing conditions / notes if mentioned or empty string",
  "reason": "clean concise visit reason/symptom summary from conversation or empty string"
}
`.trim();

  // 1. Groq (gsk_...) or OpenAI (sk-...)
  if (key.startsWith("gsk_") || key.startsWith("sk-")) {
    const isGroq = key.startsWith("gsk_");
    const endpoint = isGroq
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const candidateModels = isGroq
      ? [
          "llama-3.3-70b-versatile",
          "meta-llama/llama-4-scout-17b-16e-instruct",
          "openai/gpt-oss-120b",
          "llama-3.1-8b-instant",
        ]
      : ["gpt-4o-mini"];
    const providerLabel = isGroq ? "GROQ" : "OPENAI_GPT4O_MINI";

    try {
      let modelsToTry = [...candidateModels];
      let lastErr = "";

      for (let attempt = 0; attempt < 2; attempt++) {
        for (const model of modelsToTry) {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${key}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0.55,
              max_tokens: 1024,
              ...(isGroq ? {} : { response_format: { type: "json_object" } }),
              messages: [
                {
                  role: "system",
                  content:
                    "You are an intelligent, warm Indian clinic WhatsApp receptionist. Respond ONLY with valid JSON matching the requested schema.",
                },
                { role: "user", content: prompt },
              ],
            }),
          });

          if (!res.ok) {
            const errBody = await res.text().catch(() => "");
            lastErr = `${providerLabel} (${model}) HTTP ${res.status}: ${errBody.slice(0, 140)}`;
            if (res.status === 404 || res.status === 400) continue;
            return { data: null, provider: providerLabel, error: lastErr };
          }

          const data = await res.json();
          const rawText = data?.choices?.[0]?.message?.content?.trim();
          if (!rawText) {
            lastErr = `${providerLabel} (${model}) returned empty reply`;
            continue;
          }

          const cleaned = rawText
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();
          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          const candidate = jsonMatch ? jsonMatch[0] : cleaned;
          try {
            const parsed = JSON.parse(candidate) as GeminiStructuredResponse;
            if (parsed && parsed.reply) {
              return { data: parsed, provider: `${providerLabel} (${model})` };
            }
          } catch {
            try {
              const sanitized = candidate.replace(/\r?\n/g, "\\n");
              const parsed2 = JSON.parse(sanitized) as GeminiStructuredResponse;
              if (parsed2 && parsed2.reply) {
                return {
                  data: { ...parsed2, reply: parsed2.reply.replace(/\\n/g, "\n") },
                  provider: `${providerLabel} (${model})`,
                };
              }
            } catch {
              const replyMatch = candidate.match(
                /"reply"\s*:\s*"([\s\S]*?)"\s*,\s*"(?:shouldBook|slotISO|action|intent|doctorName)/
              );
              if (replyMatch?.[1]) {
                return {
                  data: {
                    intent: "GENERAL_QUERY",
                    action: "REPLY",
                    reply: replyMatch[1].replace(/\\n/g, "\n").trim(),
                    shouldBook: false,
                  },
                  provider: `${providerLabel} (${model})`,
                };
              }
              if (!cleaned.startsWith("{") && cleaned.length > 3) {
                return {
                  data: {
                    intent: "GENERAL_QUERY",
                    action: "REPLY",
                    reply: cleaned,
                    shouldBook: false,
                  },
                  provider: `${providerLabel} (${model})`,
                };
              }
            }
          }
          lastErr = `${providerLabel} (${model}) JSON parse failed`;
        }

        // If all hardcoded Groq models 404'd, discover enabled chat models for this key dynamically
        if (isGroq && attempt === 0) {
          const listRes = await fetch("https://api.groq.com/openai/v1/models", {
            headers: { Authorization: `Bearer ${key}` },
          });
          if (listRes.ok) {
            const listData = (await listRes.json()) as { data?: Array<{ id: string }> };
            const discovered = (listData.data || [])
              .map((m) => m.id)
              .filter(
                (id) =>
                  !/whisper|tts|guard|safeguard|embed/i.test(id) &&
                  !modelsToTry.includes(id)
              );
            if (discovered.length > 0) {
              modelsToTry = discovered.slice(0, 5);
              continue;
            }
          }
        }
        break;
      }

      return { data: null, provider: providerLabel, error: lastErr || `${providerLabel} failed` };
    } catch (err) {
      return {
        data: null,
        provider: providerLabel,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // 2. Google Gemini (AIza...)
  let lastError = "";
  try {
    const models = [
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
      "gemini-1.5-flash",
    ];
    for (const model of models) {
      const generationConfig: Record<string, unknown> = {
        temperature: 0.4,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
      };
      if (model.startsWith("gemini-2.5")) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig,
          }),
        }
      );

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        lastError = `Gemini ${model} (${res.status}): ${errBody.slice(0, 140)}`;
        console.error(lastError);
        continue;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!rawText) {
        lastError = `Gemini ${model} returned empty text`;
        continue;
      }
      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      try {
        const parsed = JSON.parse(cleaned) as GeminiStructuredResponse;
        if (parsed && parsed.reply) return { data: parsed, provider: `GEMINI (${model})` };
      } catch (parseErr) {
        lastError = `Gemini ${model} JSON parse failed: ${String(parseErr)}`;
        console.error(lastError, cleaned.slice(0, 200));
      }
    }
    return { data: null, provider: "GEMINI", error: lastError || "All Gemini models failed" };
  } catch (err) {
    return {
      data: null,
      provider: "GEMINI",
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function processIncomingWhatsAppMessage(
  input: ProcessWhatsAppInput
): Promise<ProcessWhatsAppResult> {
  const clinic = await prisma.clinic.findUnique({
    where: { id: input.clinicId },
    include: {
      agentConfig: true,
      doctors: { where: { isActive: true } },
      services: { where: { isActive: true } },
    },
  });

  if (!clinic) {
    throw new Error("Clinic not found");
  }

  const config = clinic.agentConfig;
  const template = getPracticeTemplate(clinic.practiceType);

  let thread = await prisma.whatsAppThread.findFirst({
    where: {
      clinicId: clinic.id,
      contactPhone: input.contactPhone,
    },
    include: {
      messages: { orderBy: { createdAt: "desc" }, take: 12 },
    },
  });

  let patient = await prisma.patient.findFirst({
    where: {
      clinicId: clinic.id,
      phone: input.contactPhone,
    },
  });

  if (!thread) {
    thread = await prisma.whatsAppThread.create({
      data: {
        clinicId: clinic.id,
        patientId: patient?.id ?? null,
        contactPhone: input.contactPhone,
        contactName: input.contactName || input.contactPhone,
        status: "AI_ACTIVE",
      },
      include: { messages: true },
    });
  }

  await prisma.whatsAppMessage.create({
    data: {
      threadId: thread.id,
      sender: "PATIENT",
      body: input.messageBody,
      intent: "INCOMING",
    },
  });

  if (thread.status === "HUMAN_HANDOFF") {
    await prisma.whatsAppThread.update({
      where: { id: thread.id },
      data: { lastMessageAt: new Date(), unreadCount: { increment: 1 } },
    });
    return {
      threadId: thread.id,
      reply: "",
      intent: "HUMAN_HANDOFF_ACTIVE",
      handoffTriggered: true,
    };
  }

  if (!config || !config.isEnabled) {
    const awayText =
      config?.awayMessage ||
      `Thank you for messaging ${clinic.name}. Our AI receptionist is currently paused; our front desk will reply shortly.`;
    await prisma.whatsAppMessage.create({
      data: {
        threadId: thread.id,
        sender: "AI_AGENT",
        body: awayText,
        intent: "AWAY",
      },
    });
    await prisma.whatsAppThread.update({
      where: { id: thread.id },
      data: { lastMessageAt: new Date() },
    });
    return {
      threadId: thread.id,
      reply: awayText,
      intent: "AWAY",
      handoffTriggered: false,
    };
  }

  const lower = input.messageBody.toLowerCase();
  const handoffWords = (config.handoffKeywords || "")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  if (handoffWords.some((kw) => lower.includes(kw))) {
    const handoffReply = `${formatTonePrefix(config.tone, input.contactName)}I've flagged your message as urgent and alerted our ${clinic.name} front desk right away. A team member will call/message you momentarily. For immediate emergencies, please call ${clinic.phone}.`;
    await prisma.whatsAppMessage.create({
      data: {
        threadId: thread.id,
        sender: "AI_AGENT",
        body: handoffReply,
        intent: "EMERGENCY_HANDOFF",
      },
    });
    await prisma.whatsAppThread.update({
      where: { id: thread.id },
      data: {
        status: "HUMAN_HANDOFF",
        lastMessageAt: new Date(),
        unreadCount: { increment: 1 },
      },
    });
    return {
      threadId: thread.id,
      reply: handoffReply,
      intent: "EMERGENCY_HANDOFF",
      handoffTriggered: true,
    };
  }

  const faqs: Array<{ q: string; a: string }> = (() => {
    try {
      return JSON.parse(config.faqJson || "[]");
    } catch {
      return [];
    }
  })();

  const hours: Record<string, string> = (() => {
    try {
      return JSON.parse(clinic.workingHoursJson || "{}");
    } catch {
      return {};
    }
  })();

  // Fetch real free slots for today, tomorrow & day after in IST
  const todayIsoDate = getISTIsoDateOffset(0);
  const tmrwIsoDate = getISTIsoDateOffset(1);
  const dayAfterIsoDate = getISTIsoDateOffset(2);

  const [todaySlots, tmrwSlots, dayAfterSlots, upcomingPatientAppts] = await Promise.all([
    getAvailableSlotsForDate({ clinicId: clinic.id, dateStr: todayIsoDate }),
    getAvailableSlotsForDate({ clinicId: clinic.id, dateStr: tmrwIsoDate }),
    getAvailableSlotsForDate({ clinicId: clinic.id, dateStr: dayAfterIsoDate }),
    patient
      ? prisma.appointment.findMany({
          where: {
            clinicId: clinic.id,
            patientId: patient.id,
            scheduledAt: { gte: new Date(Date.now() - 3600000) },
            status: { in: ["SCHEDULED", "CONFIRMED", "CHECKED_IN"] },
          },
          include: { doctor: true },
          orderBy: { scheduledAt: "asc" },
          take: 5,
        })
      : Promise.resolve([]),
  ]);

  const freeToday = todaySlots.filter((s) => s.available);
  const freeTmrw = tmrwSlots.filter((s) => s.available);

  const geminiKey =
    config.geminiApiKey?.trim() ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    "";

  let reply = "";
  let intent = "GENERAL_QUERY";
  let bookedAppointmentId: string | undefined;
  let aiProvider = "FALLBACK";
  let aiError: string | undefined;

  async function ensurePatientRecord() {
    if (patient) return patient;
    const created = await prisma.patient.create({
      data: {
        clinicId: input.clinicId,
        name: input.contactName || "WhatsApp Visitor",
        phone: input.contactPhone,
        ownerName: template.isVet ? input.contactName || "Pet Parent" : "",
        species: template.isVet
          ? lower.includes("cat")
            ? "Cat"
            : "Dog"
          : "",
        notes: "Auto-created via AI WhatsApp booking",
      },
    });
    await prisma.whatsAppThread.update({
      where: { id: thread!.id },
      data: { patientId: created.id },
    });
    patient = created;
    return created;
  }

  // 1. Try Gemini Structured AI if API key is configured
  if (geminiKey) {
    const allPartnerClinics = await prisma.clinic.findMany({
      where: { setupStatus: { in: ["ACTIVE", "TRIAL"] } },
      select: { name: true, slug: true, city: true },
      orderBy: { createdAt: "asc" },
      take: 10,
    });
    const partnerClinicsLine =
      allPartnerClinics.length > 0
        ? allPartnerClinics
            .map(
              (c, idx) =>
                `${idx + 1}. ${c.name}${c.city ? ` (${c.city})` : ""} [reply ${idx + 1} or Book ${c.slug}]`
            )
            .join(" | ")
        : clinic.name;

    const clinicSummary = [
      `Current Clinic: ${clinic.name} (${template.label})${clinic.tagline ? ` — ${clinic.tagline}` : ""}, ${clinic.address}, ${clinic.city}, Phone: ${clinic.phone}`,
      `Doctors at Current Clinic: ${clinic.doctors.map((d) => `${d.name} (${d.specialty}, ${formatCurrency(d.consultationFee, clinic.currency)})`).join("; ")}`,
      `Services: ${clinic.services.map((s) => `${s.name}: ${formatCurrency(s.price, clinic.currency)} (${s.durationMin}m)`).join("; ")}`,
      `Hours: Mon-Sat ${hours.monSat || "9:30 AM - 8:00 PM"}, Sun ${hours.sunday || "Closed"}`,
      `FAQs: ${faqs.map((f) => `Q: ${f.q} A: ${f.a}`).join(" | ")}`,
      `All VIKRAFT Partner Clinics (use ONLY if patient asks for other clinics / clinic list): ${partnerClinicsLine}`,
    ].join("\n");

    const freeSlotsSummary = [
      `Today (${todayIsoDate}): ${summarizeSlotsByWindow(todaySlots)}`,
      `Tomorrow (${tmrwIsoDate}): ${summarizeSlotsByWindow(tmrwSlots)}`,
      `Day After (${dayAfterIsoDate}): ${summarizeSlotsByWindow(dayAfterSlots)}`,
    ].join("\n");

    const existingAppointmentsText =
      upcomingPatientAppts.length > 0
        ? upcomingPatientAppts
            .map(
              (a) =>
                `ID=${a.id} | ${formatDateTimeIST(a.scheduledAt)} | ${a.doctor?.name || template.practitionerLabel} | Status=${a.status}`
            )
            .join("\n")
        : "None";

    const nowIstText = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const historyText = [...(thread.messages || [])]
      .reverse()
      .map((m) => `${m.sender}: ${m.body}`)
      .join("\n");

    const profileName =
      patient?.name && !/^(guest|patient|whatsapp visitor)$/i.test(patient.name) && !/^\+?\d[\d\s-]+$/.test(patient.name)
        ? patient.name
        : input.contactName && !/^(guest|patient|whatsapp visitor)$/i.test(input.contactName) && !/^\+?\d[\d\s-]+$/.test(input.contactName)
          ? input.contactName
          : "MISSING";

    const patientProfileSummary = [
      `Name: ${profileName}`,
      `Phone: ${patient?.phone || input.contactPhone}`,
      `Age: ${patient?.age || "MISSING"}`,
      `Gender: ${patient?.gender || "MISSING"}`,
      `Blood Group: ${patient?.bloodGroup || "MISSING"}`,
      `Allergies: ${patient?.allergies || "MISSING"}`,
      `Medical / History Notes: ${patient?.notes && !patient.notes.startsWith("Auto-created") ? patient.notes : "MISSING"}`,
    ].join(" | ");

    const aiRes = await tryAIStructuredReply({
      apiKey: geminiKey,
      systemPrompt: config.systemPrompt || template.defaultSystemPrompt,
      nowIstText,
      patientProfileSummary,
      existingAppointments: existingAppointmentsText,
      clinicSummary,
      freeSlotsSummary,
      history: historyText,
      userMessage: input.messageBody,
    });
    aiProvider = aiRes.provider;
    aiError = aiRes.error;
    const gem = aiRes.data;

    if (gem) {
      intent = gem.intent || "GEMINI_AI";
      reply = gem.reply;

      async function syncPatientDetails(patRecord: NonNullable<typeof patient>) {
        const updates: Record<string, string> = {};
        const cleanAiName = gem!.patientName?.trim();
        if (
          cleanAiName &&
          !/^(guest|patient|whatsapp visitor|missing)$/i.test(cleanAiName) &&
          (/^(guest|patient|whatsapp visitor)$/i.test(patRecord.name) ||
            /^\+?\d[\d\s-]+$/.test(patRecord.name))
        ) {
          updates.name = cleanAiName;
        }
        if (gem!.patientAge?.trim() && !/missing/i.test(gem!.patientAge) && !patRecord.age) {
          updates.age = gem!.patientAge.trim().slice(0, 12);
        }
        if (gem!.patientGender?.trim() && !/missing/i.test(gem!.patientGender) && !patRecord.gender) {
          updates.gender = gem!.patientGender.trim().slice(0, 20);
        }
        if (gem!.patientBloodGroup?.trim() && !/missing/i.test(gem!.patientBloodGroup) && !patRecord.bloodGroup) {
          updates.bloodGroup = gem!.patientBloodGroup.trim().slice(0, 10);
        }
        if (gem!.patientAllergies?.trim() && !/missing/i.test(gem!.patientAllergies) && !patRecord.allergies) {
          updates.allergies = gem!.patientAllergies.trim().slice(0, 120);
        }
        if (
          gem!.patientNotes?.trim() &&
          !/missing/i.test(gem!.patientNotes) &&
          (!patRecord.notes || patRecord.notes.startsWith("Auto-created"))
        ) {
          updates.notes = gem!.patientNotes.trim().slice(0, 300);
        }
        if (Object.keys(updates).length > 0) {
          const updated = await prisma.patient.update({
            where: { id: patRecord.id },
            data: updates,
          });
          patient = updated;
          return updated;
        }
        return patRecord;
      }

      if (patient) {
        await syncPatientDetails(patient);
      }

      const resolvedAction =
        gem.action || (gem.shouldBook ? "BOOK" : "REPLY");

      if (resolvedAction === "CANCEL") {
        const wantsAll =
          Boolean(gem.cancelAll) ||
          gem.targetAppointmentId?.toUpperCase() === "ALL" ||
          /\b(sab|all|sare|saare|sabhi)\b/i.test(input.messageBody);

        if (wantsAll && upcomingPatientAppts.length > 0) {
          await prisma.appointment.updateMany({
            where: { id: { in: upcomingPatientAppts.map((a) => a.id) } },
            data: { status: "CANCELLED" },
          });
        } else {
          const requestedIds = new Set<string>();
          if (gem.targetAppointmentId) {
            gem.targetAppointmentId
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .forEach((id) => requestedIds.add(id));
          }
          if (Array.isArray(gem.targetAppointmentIds)) {
            gem.targetAppointmentIds.forEach((id) => {
              if (typeof id === "string" && id.trim()) requestedIds.add(id.trim());
            });
          }
          const matchedIds = upcomingPatientAppts
            .filter((a) => requestedIds.has(a.id))
            .map((a) => a.id);
          if (matchedIds.length > 0) {
            await prisma.appointment.updateMany({
              where: { id: { in: matchedIds } },
              data: { status: "CANCELLED" },
            });
          } else if (upcomingPatientAppts.length === 1) {
            await prisma.appointment.update({
              where: { id: upcomingPatientAppts[0].id },
              data: { status: "CANCELLED" },
            });
          }
        }
      } else if (
        resolvedAction === "RESCHEDULE" &&
        gem.targetAppointmentId &&
        gem.slotISO
      ) {
        const target = upcomingPatientAppts.find((a) => a.id === gem.targetAppointmentId);
        const newDate = new Date(gem.slotISO);
        if (target && !isNaN(newDate.getTime())) {
          const { slot: finalSlot } = await findNearestAvailableSlot({
            clinicId: clinic.id,
            doctorId: target.doctorId ?? undefined,
            desiredDate: newDate,
            durationMin: target.durationMin,
          });
          await prisma.appointment.update({
            where: { id: target.id },
            data: { scheduledAt: finalSlot },
          });
          bookedAppointmentId = target.id;
        }
      } else if (
        (resolvedAction === "BOOK" || gem.shouldBook) &&
        config.autoBookAppointments
      ) {
        const matchedDoctor =
          clinic.doctors.find(
            (d) =>
              gem.doctorName &&
              d.name.toLowerCase().includes(gem.doctorName.toLowerCase())
          ) || clinic.doctors[0];
        const matchedService =
          clinic.services.find(
            (s) =>
              gem.serviceName &&
              s.name.toLowerCase().includes(gem.serviceName.toLowerCase())
          ) || clinic.services[0];

        const parsedGemDate = gem.slotISO ? new Date(gem.slotISO) : null;
        const hasValidGemDate =
          parsedGemDate !== null && !isNaN(parsedGemDate.getTime());

        // Guard: never invent a random slot if neither Gemini nor user message gave a valid time
        if (hasValidGemDate || hasExplicitTime(input.messageBody)) {
          const safeDate = hasValidGemDate
            ? parsedGemDate!
            : parseRequestedDateTime(input.messageBody);

          const { slot: finalSlot, wasShifted } = await findNearestAvailableSlot({
            clinicId: clinic.id,
            doctorId: matchedDoctor?.id,
            desiredDate: safeDate,
            durationMin: matchedService?.durationMin ?? 20,
          });

          const basePat = await ensurePatientRecord();
          const pat = await syncPatientDetails(basePat);

          const appt = await prisma.appointment.create({
            data: {
              clinicId: clinic.id,
              patientId: pat.id,
              doctorId: matchedDoctor?.id ?? null,
              serviceId: matchedService?.id ?? null,
              scheduledAt: finalSlot,
              durationMin: matchedService?.durationMin ?? 20,
              status: "SCHEDULED",
              source: "WHATSAPP_AI",
              reason: (gem.reason?.trim() || input.messageBody).slice(0, 140),
            },
          });
          bookedAppointmentId = appt.id;
          if (wasShifted) {
            reply += `\n\n📅 *Confirmed Slot:* ${formatDateTimeIST(finalSlot)} with ${matchedDoctor?.name || template.practitionerLabel}`;
          }
        }
      }
    }
  } else {
    aiError =
      "No AI API Key found for this clinic. Paste a Groq (gsk_...), OpenAI (sk-...), or Gemini (AIza...) key in 'AI & Meta API' and click Save Configuration.";
  }

  // 2. Deterministic Smart Engine (runs if Gemini wasn't configured or failed)
  if (!reply) {
    const lastAgentMsg = (thread.messages || []).find((m) => m.sender === "AI_AGENT");
    const wasAskedForTime =
      lastAgentMsg?.intent === "ASK_PREFERRED_TIME" ||
      lastAgentMsg?.intent === "CHECK_SLOTS" ||
      lastAgentMsg?.intent === "SYMPTOM_TRIAGE";

    const hinglish =
      isHinglishMessage(input.messageBody) ||
      isHinglishMessage(lastAgentMsg?.body || "") ||
      config.tone === "FRIENDLY_HINGLISH";
    const firstName = input.contactName.split(" ")[0] || "ji";
    const isFirstTurn = (thread.messages || []).length === 0;
    const prefix = isFirstTurn
      ? hinglish
        ? `Namaste ${firstName} ji! `
        : formatTonePrefix(config.tone, input.contactName)
      : "";
    const hasTime = hasExplicitTime(input.messageBody);
    const hasDayWord = /\b(today|aaj|tomorrow|kal|parso)\b/i.test(lower);
    const hasWindowWord = /\b(subah|morning|dopahar|afternoon|shaam|evening|night|raat)\b/i.test(lower);

    const isThanks =
      /^(ok|okay|okk|thanks|thank you|thx|shukriya|dhanyawad|theek hai|thik hai|achha|acha|done|ji|haan ji)\b/i.test(
        lower.trim()
      ) && !hasTime;

    const isCancelIntent = /\b(cancel|reschedule|shift|badalna|hatana)\b/i.test(lower);

    const isDoctorInquiry =
      /\b(doctor|dr|kaun|specialist|available doctor|doctors)\b/i.test(lower) &&
      !/\b(book|appointment|slot)\b/i.test(lower) &&
      !hasTime;

    const isSymptomMessage =
      /\b(dard|pain|bukhar|fever|khansi|cough|cold|zukam|jukam|ear|kaan|gala|throat|tooth|daant|pet|stomach|headache|sir dard|chakkar|allergy|infection)\b/i.test(
        lower
      ) && !hasTime;

    const isCheckSlotsIntent =
      (/\b(available|free|slots|slot|availability|kab|khaali|kitne)\b/i.test(lower) ||
        (/\b(batao|btao|dikha|dikhao)\b/i.test(lower) && (hasDayWord || hasWindowWord))) &&
      !/\b(book|confirm|fix|kar do|kardo)\b/i.test(lower) &&
      !hasTime;

    const isBookingIntent =
      !isCheckSlotsIntent &&
      (/\b(book|appointment|slot|schedule|visit|checkup|consult|reserve|fix|chahiye|milega|aana|dikha|dikhana|milna)\b/i.test(
        lower
      ) ||
        hasTime ||
        (wasAskedForTime && (hasDayWord || hasWindowWord || /\b\d{1,2}\b/.test(lower))));

    const isPricingIntent =
      /\b(price|fee|fees|cost|charge|charges|kitna|kitni|rate|rates|bill|service|services|treatment|treatments|facility|facilities|konsi|kaunsi|kya kya)\b/i.test(lower);

    const isHoursIntent =
      /\b(time|timing|timings|hours|open|close|address|location|where|kahan)\b/i.test(
        lower
      );

    const isGreeting =
      /^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))\b/i.test(
        lower.trim()
      );

    if (isThanks) {
      intent = "ACKNOWLEDGEMENT";
      reply = hinglish
        ? `Ji bilkul ${firstName} ji 😊 Agar kuch aur poochna ho ya timing change karni ho to kabhi bhi message kar dein!`
        : `You're most welcome, ${firstName}! Let us know anytime if you need anything else 😊`;
    } else if (isCancelIntent) {
      intent = "CANCEL_OR_RESCHEDULE";
      reply = hinglish
        ? `${prefix}Koi baat nahi ji — agar aapko apni appointment cancel ya reschedule karni hai, to bas naya preferred time likh dein (ya *"human"* likhein taaki hamari reception team turant update kar de).`
        : `${prefix}no problem at all! Just reply with your new preferred time to reschedule, or type *"human"* to speak with our front desk.`;
    } else if (isDoctorInquiry) {
      intent = "DOCTOR_INFO";
      const docLines = clinic.doctors
        .map(
          (d) =>
            `• *${d.name}* (${d.specialty}${d.qualification ? `, ${d.qualification}` : ""}) — Fee: ${formatCurrency(d.consultationFee, clinic.currency)}`
        )
        .join("\n");
      reply = hinglish
        ? `${prefix}*${clinic.name}* me hamare doctors:\n\n${docLines}\n\nBatayein kis doctor ke saath aur kis time appointment book karni hai?`
        : `${prefix}here are our doctors at *${clinic.name}*:\n\n${docLines}\n\nLet me know which doctor and time you'd like to book!`;
    } else if (isSymptomMessage) {
      intent = "SYMPTOM_TRIAGE";
      const docName = clinic.doctors[0]?.name || template.practitionerLabel;
      const todayList = freeToday.slice(0, 4).map((s) => s.label).join(", ");
      const tmrwList = freeTmrw.slice(0, 4).map((s) => s.label).join(", ");
      reply = hinglish
        ? `${prefix}Apna dhyan rakhein 🙏 Iske liye *${docName}* se ek baar checkup karwana best rahega.\n\nKya main aapki appointment book kar du?\n${todayList ? `🗓️ *Aaj ke slots:* ${todayList}\n` : ""}🗓️ *Kal ke slots:* ${tmrwList}\n\nBas apna pasand ka time likh kar bhej dein!`
        : `${prefix}please take care 🙏 It would be best to get checked by *${docName}*.\n\nWould you like me to book a slot?\n${todayList ? `🗓️ *Today:* ${todayList}\n` : ""}🗓️ *Tomorrow:* ${tmrwList}\n\nJust reply with your preferred time!`;
    } else if (isBookingIntent && !hasTime && !(wasAskedForTime && /\b\d{1,2}\b/.test(lower))) {
      intent = "ASK_PREFERRED_TIME";
      const todayList = freeToday.slice(0, 5).map((s) => s.label).join(", ");
      const tmrwList = freeTmrw.slice(0, 5).map((s) => s.label).join(", ");
      reply = hinglish
        ? `${prefix}Bilkul, main aapki appointment book kar deta hoon 😊\n\nBas ye bata dijiye ki aap *kis din* aur *kis time* aana pasand karenge?\n\n${todayList ? `🗓️ *Aaj ke free slots:* ${todayList}\n` : ""}🗓️ *Kal ke free slots:* ${tmrwList || "09:30 am se 07:30 pm"}\n\nBas time likh kar bhej dein (jaise *"Aaj shaam 6:30 pm"* ya *"Kal 11 am"*).`
        : `${prefix}I'd be happy to book your visit at *${clinic.name}* 😊\n\nCould you please tell me which day and time works best for you?\n\n${todayList ? `🗓️ *Today's free slots:* ${todayList}\n` : ""}🗓️ *Tomorrow:* ${tmrwList}\n\nJust reply with your preferred time (e.g. *"Today 6:30 PM"* or *"Tomorrow 11 AM"*).`;
    } else if (isBookingIntent && (hasTime || (wasAskedForTime && /\b\d{1,2}\b/.test(lower))) && config.autoBookAppointments) {
      intent = "BOOK_APPOINTMENT";

      const matchedService =
        clinic.services.find((s) =>
          s.name
            .toLowerCase()
            .split(/\s+/)
            .some((word) => word.length > 3 && lower.includes(word))
        ) || clinic.services[0];

      const matchedDoctor =
        clinic.doctors.find((d) =>
          d.name
            .toLowerCase()
            .replace(/^dr\.?\s*/i, "")
            .split(/\s+/)
            .some((part) => part.length > 2 && lower.includes(part))
        ) || clinic.doctors[0];

      const desiredTime = parseRequestedDateTime(input.messageBody);
      const exactFree = await isSlotAvailable({
        clinicId: clinic.id,
        doctorId: matchedDoctor?.id,
        scheduledAt: desiredTime,
        durationMin: matchedService?.durationMin ?? 20,
      });

      const { slot: finalSlot, wasShifted } = await findNearestAvailableSlot({
        clinicId: clinic.id,
        doctorId: matchedDoctor?.id,
        desiredDate: desiredTime,
        durationMin: matchedService?.durationMin ?? 20,
      });

      const pat = await ensurePatientRecord();
      const appt = await prisma.appointment.create({
        data: {
          clinicId: clinic.id,
          patientId: pat.id,
          doctorId: matchedDoctor?.id ?? null,
          serviceId: matchedService?.id ?? null,
          scheduledAt: finalSlot,
          durationMin: matchedService?.durationMin ?? 20,
          status: "SCHEDULED",
          source: "WHATSAPP_AI",
          reason: input.messageBody.slice(0, 140),
        },
      });
      bookedAppointmentId = appt.id;

      const feeText = matchedService
        ? formatCurrency(matchedService.price, clinic.currency)
        : matchedDoctor
        ? formatCurrency(matchedDoctor.consultationFee, clinic.currency)
        : "";

      const shiftNote =
        !exactFree && wasShifted
          ? hinglish
            ? `\nℹ️ *(Wo time pehle se booked tha, isliye paas ka free slot reserve kar diya hai)*`
            : `\nℹ️ *(Requested time was booked, so I reserved the nearest free slot for you)*`
          : "";

      const addrText = [clinic.address, clinic.city].filter(Boolean).join(", ");
      reply = hinglish
        ? `${prefix}Aapki appointment *${clinic.name}* me confirm ho gayi hai! ✅${shiftNote}\n\n📅 *Time:* ${formatDateTimeIST(finalSlot)}\n👨‍⚕️ *Doctor:* ${matchedDoctor?.name || "Available Specialist"}\n🩺 *Service:* ${matchedService?.name || "Consultation"}${feeText ? ` (${feeText})` : ""}${addrText ? `\n📍 *Address:* ${addrText}` : ""}\n\nAgar time change karna ho ya reception se baat karni ho to *"human"* likh kar bhej dein.`
        : `${prefix}your appointment at *${clinic.name}* is confirmed! ✅${shiftNote}\n\n📅 *When:* ${formatDateTimeIST(finalSlot)}\n👨‍⚕️ *${template.practitionerLabel}:* ${matchedDoctor?.name || "Available Specialist"}\n🩺 *Service:* ${matchedService?.name || "Consultation"}${feeText ? ` (${feeText})` : ""}${addrText ? `\n📍 *Address:* ${addrText}` : ""}\n\nReply "human" anytime to speak with our desk.`;
    } else if (isCheckSlotsIntent) {
      intent = "CHECK_SLOTS";
      const wantsEvening = /(shaam|sham|evening|night|raat)/i.test(lower);
      const wantsAfternoon = /(dopahar|afternoon)/i.test(lower);
      const filterByWindow = (list: typeof freeToday) => {
        if (!wantsEvening && !wantsAfternoon) return list;
        return list.filter((s) => {
          const h = new Date(new Date(s.iso).getTime() + IST_OFFSET_MS).getUTCHours();
          return wantsEvening ? h >= 16 : h >= 12 && h < 16;
        });
      };
      const todayList =
        filterByWindow(freeToday).slice(0, 6).map((s) => s.label).join(", ") ||
        (hinglish ? "Aaj is time me slots full hain" : "No matching slots left today");
      const tmrwList = filterByWindow(freeTmrw).slice(0, 5).map((s) => s.label).join(", ");
      reply = hinglish
        ? `${prefix}*${clinic.name}* me ye slots khaali hain:\n\n🗓️ *Aaj:* ${todayList}\n🗓️ *Kal:* ${tmrwList}\n\nJo time sahi lage wo likh dein (jaise *"Aaj 6:30 pm"*), main turant book kar dunga!`
        : `${prefix}here are our next available slots at *${clinic.name}*:\n\n🗓️ *Today:* ${todayList}\n🗓️ *Tomorrow:* ${tmrwList}\n\nReply with your preferred time (e.g. *"Book tomorrow 11 AM"*) to confirm instantly!`;
    } else if (isPricingIntent) {
      intent = "PRICING";
      const serviceLines = clinic.services
        .slice(0, 5)
        .map(
          (s) =>
            `• ${s.name}: *${formatCurrency(s.price, clinic.currency)}* (${s.durationMin} min)`
        )
        .join("\n");
      reply = hinglish
        ? `${prefix}*${clinic.name}* ki fees details:\n\n${serviceLines}\n\nKya main aapki appointment book kar du? Bas din aur time bata dein.`
        : `${prefix}here are our charges at *${clinic.name}*:\n\n${serviceLines}\n\nWould you like me to book a slot for today or tomorrow?`;
    } else if (isHoursIntent) {
      intent = "CHECK_HOURS";
      const addrText = [clinic.address, clinic.city].filter(Boolean).join(", ");
      reply = hinglish
        ? `${prefix}*${clinic.name}* ki timings aur address:\n\n🕒 *Mon–Sat:* ${hours.monSat || "9:30 AM - 8:00 PM"}\n🕒 *Sunday:* ${hours.sunday || "10:00 AM - 1:30 PM"}${addrText ? `\n📍 *Address:* ${addrText}` : ""}\n📞 *Phone:* ${clinic.phone}\n\nAap kab aana chahenge? Time bata dein, main slot book kar deta hoon.`
        : `${prefix}here are the details for *${clinic.name}*:\n\n🕒 *Mon–Sat:* ${hours.monSat || "9:30 AM - 8:00 PM"}\n🕒 *Sunday:* ${hours.sunday || "10:00 AM - 1:30 PM"}${addrText ? `\n📍 *Address:* ${addrText}` : ""}\n📞 *Phone:* ${clinic.phone}\n\nTell me a time (e.g. "Book 5 PM today") and I'll confirm your slot instantly!`;
    } else if (isGreeting) {
      intent = "GREETING";
      reply = hinglish
        ? `Namaste ${firstName} ji! *${clinic.name}* me aapka swagat hai 😊\nBataiye aaj main aapki kya madad kar sakta hoon? Aap appointment book kar sakte hain, fees ya clinic timing pooch sakte hain.`
        : config.welcomeMessage;
    } else {
      const faqHit = faqs.find((f) => {
        const words = f.q
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, "")
          .split(/\s+/)
          .filter((w) => w.length > 3);
        return words.some((w) => lower.includes(w));
      });

      if (faqHit) {
        intent = "FAQ_MATCH";
        reply = `${prefix}${faqHit.a}\n\n${hinglish ? "Kya aap appointment book karna chahenge? Bas apna preferred time bata dein." : "Would you like to book an appointment? Just reply with your preferred time."}`;
      } else {
        intent = "SMART_ASSIST";
        reply = hinglish
          ? `Ji ${firstName} ji, batayein main aapki kya madad kar sakta hoon? 😊 Agar aapko appointment book karni ho, doctor timing ya fees jaanni ho to pooch sakte hain — ya reception se baat karne ke liye *"human"* likhein.`
          : `Sure ${firstName}, how can I help you today? 😊 Feel free to ask about doctor timings, fees, or booking a visit — or type *"human"* to speak with our front desk.`;
      }
    }
  }

  await prisma.whatsAppMessage.create({
    data: {
      threadId: thread.id,
      sender: "AI_AGENT",
      body: reply,
      intent,
      metadataJson: bookedAppointmentId
        ? JSON.stringify({ bookedAppointmentId })
        : "{}",
    },
  });

  await prisma.whatsAppThread.update({
    where: { id: thread.id },
    data: { lastMessageAt: new Date() },
  });

  return {
    threadId: thread.id,
    reply,
    intent,
    bookedAppointmentId,
    handoffTriggered: false,
    aiProvider,
    aiError,
  };
}
