import { prisma } from "@/lib/prisma";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime } from "@/lib/utils";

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

  // Match time like "4 pm", "4:30 pm", "11:00", "16:30", "5pm"
  const timeMatch = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (timeMatch) {
    let hour = parseInt(timeMatch[1], 10);
    const minute = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
    const meridiem = timeMatch[3];

    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    if (!meridiem && hour >= 1 && hour <= 7) {
      // Clinic hours heuristic: 1-7 without am/pm usually means PM
      hour += 12;
    }

    if (hour >= 8 && hour <= 21 && minute >= 0 && minute < 60) {
      target.setHours(hour, minute, 0, 0);
      // If time already passed today and user didn't say tomorrow, push to next day
      if (target.getTime() < Date.now() && !lower.includes("today") && !lower.includes("aaj")) {
        target.setDate(target.getDate() + 1);
      }
      return target;
    }
  }

  // Default: next full hour within clinic hours (10 AM - 7 PM)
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

async function tryExternalLLMReply(params: {
  systemPrompt: string;
  clinicSummary: string;
  userMessage: string;
}): Promise<string | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.4,
          max_tokens: 260,
          messages: [
            {
              role: "system",
              content: `${params.systemPrompt}\n\nClinic Data:\n${params.clinicSummary}\nKeep reply concise and WhatsApp-friendly.`,
            },
            { role: "user", content: params.userMessage },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback to built-in engine
    }
  }

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${params.systemPrompt}\n\nClinic Data:\n${params.clinicSummary}\n\nPatient WhatsApp message: "${params.userMessage}"\nReply concisely for WhatsApp.`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback to built-in engine
    }
  }

  return null;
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

  // Upsert or locate thread
  let thread = await prisma.whatsAppThread.findFirst({
    where: {
      clinicId: clinic.id,
      contactPhone: input.contactPhone,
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
    });
  }

  // Save incoming patient message
  await prisma.whatsAppMessage.create({
    data: {
      threadId: thread.id,
      sender: "PATIENT",
      body: input.messageBody,
      intent: "INCOMING",
    },
  });

  // If thread is currently in human handoff, do not auto-reply with AI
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

  const triggeredHandoff = handoffWords.some((kw) => lower.includes(kw));
  if (triggeredHandoff) {
    const handoffReply = `${formatTonePrefix(config.tone, input.contactName)}I've flagged your message as urgent and alerted our ${clinic.name} front desk right away. A team member will call/message you momentarily. If this is a life-threatening emergency, please call ${clinic.phone} directly.`;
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

  const prefix = formatTonePrefix(config.tone, input.contactName);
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

  let reply = "";
  let intent = "GENERAL_QUERY";
  let bookedAppointmentId: string | undefined;

  const isBookingIntent =
    /\b(book|appointment|slot|schedule|visit|checkup|consult|reserve|fix|chahiye|milega|aana)\b/i.test(
      lower
    ) || /\b\d{1,2}(:\d{2})?\s*(am|pm)\b/i.test(lower);

  const isPricingIntent =
    /\b(price|fee|fees|cost|charge|charges|kitna|rate|rates|bill)\b/i.test(lower);

  const isHoursIntent =
    /\b(time|timing|timings|hours|open|close|address|location|where|kahan)\b/i.test(
      lower
    );

  const isGreeting = /^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))\b/i.test(
    lower.trim()
  );

  if (isBookingIntent && config.autoBookAppointments) {
    intent = "BOOK_APPOINTMENT";

    // Match service
    const matchedService =
      clinic.services.find((s) =>
        s.name
          .toLowerCase()
          .split(/\s+/)
          .some((word) => word.length > 3 && lower.includes(word))
      ) || clinic.services[0];

    // Match doctor
    const matchedDoctor =
      clinic.doctors.find((d) =>
        d.name
          .toLowerCase()
          .replace(/^dr\.?\s*/i, "")
          .split(/\s+/)
          .some((part) => part.length > 2 && lower.includes(part))
      ) || clinic.doctors[0];

    // Ensure patient record exists
    if (!patient) {
      patient = await prisma.patient.create({
        data: {
          clinicId: clinic.id,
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
        where: { id: thread.id },
        data: { patientId: patient.id },
      });
    }

    const scheduledAt = parseRequestedDateTime(input.messageBody);

    const appt = await prisma.appointment.create({
      data: {
        clinicId: clinic.id,
        patientId: patient.id,
        doctorId: matchedDoctor?.id ?? null,
        serviceId: matchedService?.id ?? null,
        scheduledAt,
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

    reply = `${prefix}your appointment at *${clinic.name}* is confirmed! ✅\n\n📅 *When:* ${formatDateTime(scheduledAt)}\n👨‍⚕️ *${template.practitionerLabel}:* ${matchedDoctor?.name || "Available Specialist"}\n🩺 *Service:* ${matchedService?.name || "Consultation"}${feeText ? ` (${feeText})` : ""}\n📍 *Address:* ${clinic.address}, ${clinic.city}\n\nReply "human" anytime if you want to speak with our desk.`;
  } else if (isPricingIntent) {
    intent = "PRICING";
    const serviceLines = clinic.services
      .slice(0, 5)
      .map((s) => `• ${s.name}: *${formatCurrency(s.price, clinic.currency)}* (${s.durationMin} min)`)
      .join("\n");
    reply = `${prefix}here are our consultation & service charges at *${clinic.name}*:\n\n${serviceLines}\n\nWould you like me to book a slot for today or tomorrow?`;
  } else if (isHoursIntent) {
    intent = "CHECK_HOURS";
    reply = `${prefix}here are the details for *${clinic.name}*:\n\n🕒 *Mon–Sat:* ${hours.monSat || "9:30 AM - 8:00 PM"}\n🕒 *Sunday:* ${hours.sunday || "10:00 AM - 1:30 PM"}\n📍 *Address:* ${clinic.address}, ${clinic.city}\n📞 *Phone:* ${clinic.phone}\n\nTell me a time (e.g. "Book 5 PM today") and I'll confirm your slot instantly!`;
  } else if (isGreeting) {
    intent = "GREETING";
    reply = config.welcomeMessage;
  } else {
    // Check FAQ match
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
      // Optional external LLM if API keys are set
      const clinicSummary = [
        `Clinic: ${clinic.name} (${template.label}), ${clinic.address}, ${clinic.city}`,
        `Doctors: ${clinic.doctors.map((d) => `${d.name} (${d.specialty}, ${formatCurrency(d.consultationFee, clinic.currency)})`).join("; ")}`,
        `Services: ${clinic.services.map((s) => `${s.name}: ${formatCurrency(s.price, clinic.currency)}`).join("; ")}`,
        `Hours: Mon-Sat ${hours.monSat || "9:30 AM - 8:00 PM"}, Sun ${hours.sunday || "Closed"}`,
      ].join("\n");

      const llmReply = await tryExternalLLMReply({
        systemPrompt: config.systemPrompt || template.defaultSystemPrompt,
        clinicSummary,
        userMessage: input.messageBody,
      });

      if (llmReply) {
        intent = "LLM_RESPONSE";
        reply = llmReply;
      } else {
        intent = "SMART_ASSIST";
        reply = `${prefix}thanks for reaching out to *${clinic.name}*! I can help you with:\n1️⃣ Booking an appointment (just say e.g. *"Book checkup today 5 PM"*)\n2️⃣ Service fees & ${template.practitionerLabel.toLowerCase()} availability\n3️⃣ Clinic timings & directions\n\nOr reply *"human"* to chat with our reception desk.`;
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
