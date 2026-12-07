import { prisma } from "@/lib/prisma";

export const CENTRAL_BOT_DIGITS =
  process.env.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER?.replace(/[^\d]/g, "") ||
  "917828376509";

export const CENTRAL_BOT_DISPLAY = "+91 78283 76509";

export function getClinicBookingLink(slug: string): string {
  return `https://wa.me/${CENTRAL_BOT_DIGITS}?text=${encodeURIComponent(`Book ${slug}`)}`;
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export type ClinicResolution =
  | {
      matched: true;
      clinicId: string;
      clinicName: string;
      clinicSlug: string;
      matchedBy: "DEDICATED_PHONE_ID" | "MESSAGE_CLINIC" | "RECENT_THREAD";
    }
  | {
      matched: false;
      directoryReply: string;
    };

export async function resolveClinicForIncomingMessage(params: {
  messageBody: string;
  contactPhone: string;
  phoneNumberId?: string;
}): Promise<ClinicResolution> {
  const envPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  const incomingPhoneId = params.phoneNumberId?.trim() || "";

  // 1. Dedicated Pro Clinic Phone Number ID (only if different from shared central bot ID)
  if (incomingPhoneId && incomingPhoneId !== envPhoneId) {
    const dedicated = await prisma.whatsAppAgentConfig.findFirst({
      where: { phoneNumberId: incomingPhoneId },
      include: { clinic: { select: { id: true, name: true, slug: true } } },
    });
    if (dedicated?.clinic) {
      return {
        matched: true,
        clinicId: dedicated.clinic.id,
        clinicName: dedicated.clinic.name,
        clinicSlug: dedicated.clinic.slug,
        matchedBy: "DEDICATED_PHONE_ID",
      };
    }
  }

  // Load active/trial clinics for Central Bot routing
  const clinics = await prisma.clinic.findMany({
    where: { setupStatus: { in: ["ACTIVE", "TRIAL"] } },
    select: { id: true, name: true, slug: true, city: true },
    orderBy: { createdAt: "asc" },
  });

  const bodyLower = params.messageBody.trim().toLowerCase();

  // 2a. Explicit "Book <slug>" / "@<slug>" / exact slug match in message
  for (const c of clinics) {
    const slugLower = c.slug.toLowerCase();
    const slugClean = slugLower.replace(/-/g, " ");
    if (
      bodyLower.includes(`book ${slugLower}`) ||
      bodyLower.includes(`book ${slugClean}`) ||
      bodyLower.includes(`@${slugLower}`) ||
      bodyLower === slugLower
    ) {
      return {
        matched: true,
        clinicId: c.id,
        clinicName: c.name,
        clinicSlug: c.slug,
        matchedBy: "MESSAGE_CLINIC",
      };
    }
  }

  // 2b. Fuzzy clinic name match (e.g. "Dhwani", "Aarogya", "PearlSmile", "Vikraft Demo")
  for (const c of clinics) {
    const nameLower = c.name.toLowerCase();
    const significantWords = nameLower
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !["clinic", "polyclinic", "dental", "studio", "care", "hospital", "medical"].includes(w));

    if (
      bodyLower.includes(nameLower) ||
      significantWords.some((w) => bodyLower.includes(w))
    ) {
      return {
        matched: true,
        clinicId: c.id,
        clinicName: c.name,
        clinicSlug: c.slug,
        matchedBy: "MESSAGE_CLINIC",
      };
    }
  }

  // 3. Recent WhatsAppThread memory by last 10 phone digits
  const tail10 = normalizePhoneDigits(params.contactPhone);
  if (tail10.length >= 10) {
    const recentThread = await prisma.whatsAppThread.findFirst({
      where: {
        contactPhone: { endsWith: tail10 },
      },
      orderBy: { lastMessageAt: "desc" },
      include: { clinic: { select: { id: true, name: true, slug: true } } },
    });

    if (recentThread?.clinic) {
      return {
        matched: true,
        clinicId: recentThread.clinic.id,
        clinicName: recentThread.clinic.name,
        clinicSlug: recentThread.clinic.slug,
        matchedBy: "RECENT_THREAD",
      };
    }
  }

  // 4. Fallback: send clean Hinglish Clinic Directory so patient can pick a clinic
  const listLines = clinics
    .slice(0, 8)
    .map((c, idx) => `${idx + 1}. *${c.name}*${c.city ? ` (${c.city})` : ""} — reply: \`Book ${c.slug}\``)
    .join("\n");

  const directoryReply =
    clinics.length > 0
      ? `Namaste! *VIKRAFT Clinic Assistant* me aapka swagat hai.\n\nAap kis clinic me appointment book karna chahte hain? Neeche se clinic ka naam ya code reply karein:\n\n${listLines}`
      : "Namaste! VIKRAFT Clinic Assistant me aapka swagat hai. Abhi koi clinic active nahi hai.";

  return {
    matched: false,
    directoryReply,
  };
}
