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
}

function parseRequestedDateTime(text: string): Date {
  const lower = text.toLowerCase();
  const target = new Date();

  if (lower.includes("tomorrow") || lower.includes("kal")) {
    target.setDate(target.getDate() + 1);
  } else if (lower.includes("day after") || lower.includes("parso")) {
    target.setDate(target.getDate() + 2);
  }

  const timeMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const meridiem = timeMatch[3];

    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    if (!meridiem && hour >= 1 && hour <= 7) {
      hour += 12;
    }

    if (hour >= 8 && hour <= 21 && minute >= 0 && minute < 60) {
      target.setHours(hour, minute, 0, 0);
      if (
        target.getTime() < Date.now() &&
        !lower.includes("today") &&
        !lower.includes("aaj")
      ) {
        target.setDate(target.getDate() + 1);
      }
      return target;
    }
  }

  const fallback = new Date(target);
  fallback.setMinutes(0, 0, 0);
  fallback.setHours(fallback.getHours() + 1);
  if (fallback.getHours() < 10) fallback.setHours(10, 0, 0, 0);
  if (fallback.getHours() > 19) {
    fallback.setDate(fallback.getDate() + 1);
    fallback.setHours(10, 30, 0, 0);
  }
  return fallback;
}

function formatTonePrefix(tone: string, contactName: string): string {
  const first = contactName.split(" ")[0] || "there";
  if (tone === "FRIENDLY_HINGLISH") return `Namaste ${first} ji! `;
  if (tone === "CONCISE") return "";
  return `Hello ${first}, `;
}

interface GeminiStructuredResponse {
  intent: string;
  reply: string;
  shouldBook?: boolean;
  slotISO?: string;
  doctorName?: string;
  serviceName?: string;
}

async function tryGeminiStructuredReply(params: {
  apiKey: string;
  systemPrompt: string;
  tone: string;
  clinicSummary: string;
  freeSlotsSummary: string;
  history: string;
  userMessage: string;
}): Promise<GeminiStructuredResponse | null> {
  if (!params.apiKey) return null;

  const prompt = `
${params.systemPrompt}
Tone: ${params.tone}.

Clinic Knowledge:
${params.clinicSummary}

Real-Time Available Free Slots:
${params.freeSlotsSummary}

Recent Conversation:
${params.history}

New WhatsApp message from patient: "${params.userMessage}"

Respond ONLY with valid JSON matching this schema:
{
  "intent": "BOOK_APPOINTMENT" | "CHECK_SLOTS" | "PRICING" | "CHECK_HOURS" | "FAQ_MATCH" | "GENERAL_QUERY",
  "reply": "Concise, helpful WhatsApp message",
  "shouldBook": boolean (true ONLY if patient clearly asked to book/confirm a specific visit or slot),
  "slotISO": "ISO-8601 timestamp chosen from Real-Time Available Free Slots if shouldBook is true, else empty string",
  "doctorName": "exact doctor name if chosen or empty string",
  "serviceName": "exact service name if chosen or empty string"
}
`.trim();

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${params.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 350,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GeminiStructuredResponse;
    if (parsed && parsed.reply) return parsed;
    return null;
  } catch {
    return null;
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
      messages: { orderBy: { createdAt: "desc" }, take: 6 },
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

  // Fetch real free slots for today & tomorrow
  const todayIsoDate = new Date().toISOString().slice(0, 10);
  const tmrwDate = new Date();
  tmrwDate.setDate(tmrwDate.getDate() + 1);
  const tmrwIsoDate = tmrwDate.toISOString().slice(0, 10);

  const [todaySlots, tmrwSlots] = await Promise.all([
    getAvailableSlotsForDate({ clinicId: clinic.id, dateStr: todayIsoDate }),
    getAvailableSlotsForDate({ clinicId: clinic.id, dateStr: tmrwIsoDate }),
  ]);

  const freeToday = todaySlots.filter((s) => s.available).slice(0, 6);
  const freeTmrw = tmrwSlots.filter((s) => s.available).slice(0, 6);

  const geminiKey =
    config.geminiApiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";

  let reply = "";
  let intent = "GENERAL_QUERY";
  let bookedAppointmentId: string | undefined;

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

  // 1. Try Gemini 2.0 Flash if API key is configured
  if (geminiKey) {
    const clinicSummary = [
      `Clinic: ${clinic.name} (${template.label}), ${clinic.address}, ${clinic.city}, Phone: ${clinic.phone}`,
      `Doctors: ${clinic.doctors.map((d) => `${d.name} (${d.specialty}, ${formatCurrency(d.consultationFee, clinic.currency)})`).join("; ")}`,
      `Services: ${clinic.services.map((s) => `${s.name}: ${formatCurrency(s.price, clinic.currency)} (${s.durationMin}m)`).join("; ")}`,
      `Hours: Mon-Sat ${hours.monSat || "9:30 AM - 8:00 PM"}, Sun ${hours.sunday || "Closed"}`,
      `FAQs: ${faqs.map((f) => `Q: ${f.q} A: ${f.a}`).join(" | ")}`,
    ].join("\n");

    const freeSlotsSummary = [
      `Today (${todayIsoDate}): ${freeToday.map((s) => `${s.label} [${s.iso}]`).join(", ") || "No slots left today"}`,
      `Tomorrow (${tmrwIsoDate}): ${freeTmrw.map((s) => `${s.label} [${s.iso}]`).join(", ")}`,
    ].join("\n");

    const historyText = [...(thread.messages || [])]
      .reverse()
      .map((m) => `${m.sender}: ${m.body}`)
      .join("\n");

    const gem = await tryGeminiStructuredReply({
      apiKey: geminiKey,
      systemPrompt: config.systemPrompt || template.defaultSystemPrompt,
      tone: config.tone,
      clinicSummary,
      freeSlotsSummary,
      history: historyText,
      userMessage: input.messageBody,
    });

    if (gem) {
      intent = gem.intent || "GEMINI_AI";
      reply = gem.reply;

      if (gem.shouldBook && config.autoBookAppointments) {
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

        const desired = gem.slotISO
          ? new Date(gem.slotISO)
          : parseRequestedDateTime(input.messageBody);
        const safeDate = isNaN(desired.getTime())
          ? parseRequestedDateTime(input.messageBody)
          : desired;

        const { slot: finalSlot, wasShifted } = await findNearestAvailableSlot({
          clinicId: clinic.id,
          doctorId: matchedDoctor?.id,
          desiredDate: safeDate,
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
        if (wasShifted) {
          reply += `\n\n📅 *Confirmed Slot:* ${formatDateTime(finalSlot)} with ${matchedDoctor?.name || template.practitionerLabel}`;
        }
      }
    }
  }

  // 2. Deterministic Smart Engine (runs if Gemini wasn't configured or failed)
  if (!reply) {
    const prefix = formatTonePrefix(config.tone, input.contactName);
    const isBookingIntent =
      /\b(book|appointment|slot|schedule|visit|checkup|consult|reserve|fix|chahiye|milega|aana)\b/i.test(
        lower
      ) || /\b\d{1,2}(:\d{2})?\s*(am|pm)\b/i.test(lower);

    const isCheckSlotsIntent =
      /\b(available|free|slots|availability|kab|khaali)\b/i.test(lower) &&
      !isBookingIntent;

    const isPricingIntent =
      /\b(price|fee|fees|cost|charge|charges|kitna|rate|rates|bill)\b/i.test(lower);

    const isHoursIntent =
      /\b(time|timing|timings|hours|open|close|address|location|where|kahan)\b/i.test(
        lower
      );

    const isGreeting =
      /^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))\b/i.test(
        lower.trim()
      );

    if (isBookingIntent && config.autoBookAppointments) {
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
          ? `\nℹ️ *(Requested time was booked, so I reserved the nearest free slot for you)*`
          : "";

      reply = `${prefix}your appointment at *${clinic.name}* is confirmed! ✅${shiftNote}\n\n📅 *When:* ${formatDateTime(finalSlot)}\n👨‍⚕️ *${template.practitionerLabel}:* ${matchedDoctor?.name || "Available Specialist"}\n🩺 *Service:* ${matchedService?.name || "Consultation"}${feeText ? ` (${feeText})` : ""}\n📍 *Address:* ${clinic.address}, ${clinic.city}\n\nReply "human" anytime to speak with our desk.`;
    } else if (isCheckSlotsIntent) {
      intent = "CHECK_SLOTS";
      const todayList = freeToday.map((s) => s.label).join(", ") || "Full today";
      const tmrwList = freeTmrw.slice(0, 4).map((s) => s.label).join(", ");
      reply = `${prefix}here are our next available slots at *${clinic.name}*:\n\n🗓️ *Today:* ${todayList}\n🗓️ *Tomorrow:* ${tmrwList}\n\nReply with your preferred time (e.g. *"Book tomorrow 11 AM"*) to confirm instantly!`;
    } else if (isPricingIntent) {
      intent = "PRICING";
      const serviceLines = clinic.services
        .slice(0, 5)
        .map(
          (s) =>
            `• ${s.name}: *${formatCurrency(s.price, clinic.currency)}* (${s.durationMin} min)`
        )
        .join("\n");
      reply = `${prefix}here are our charges at *${clinic.name}*:\n\n${serviceLines}\n\nWould you like me to book a slot for today or tomorrow?`;
    } else if (isHoursIntent) {
      intent = "CHECK_HOURS";
      reply = `${prefix}here are the details for *${clinic.name}*:\n\n🕒 *Mon–Sat:* ${hours.monSat || "9:30 AM - 8:00 PM"}\n🕒 *Sunday:* ${hours.sunday || "10:00 AM - 1:30 PM"}\n📍 *Address:* ${clinic.address}, ${clinic.city}\n📞 *Phone:* ${clinic.phone}\n\nTell me a time (e.g. "Book 5 PM today") and I'll confirm your slot instantly!`;
    } else if (isGreeting) {
      intent = "GREETING";
      reply = config.welcomeMessage;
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
        reply = `${prefix}${faqHit.a}\n\nWould you like to book an appointment? Just reply with your preferred time.`;
      } else {
        intent = "SMART_ASSIST";
        reply = `${prefix}thanks for reaching out to *${clinic.name}*! I can help you with:\n1️⃣ Booking a slot (e.g. *"Book checkup today 5 PM"*)\n2️⃣ Checking free slots (*"Available slots"*)\n3️⃣ Fees, timings & directions\n\nOr reply *"human"* to chat with our reception desk.`;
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
  };
}
