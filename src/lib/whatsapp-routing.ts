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

  // Load active/trial clinics for Central Bot routing
  const clinics = await prisma.clinic.findMany({
    where: { setupStatus: { in: ["ACTIVE", "TRIAL"] } },
    select: { id: true, name: true, slug: true, city: true },
    orderBy: { createdAt: "asc" },
  });

  const bodyLower = params.messageBody.trim().toLowerCase();

  // 1a. Explicit "Book <slug>" / "@<slug>" / exact slug match in message (ALWAYS takes priority)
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

  // 1b. Fuzzy clinic name match (e.g. "Dhwani", "Aarogya", "PearlSmile", "Vikraft Demo")
  for (const c of clinics) {
    const nameLower = c.name.toLowerCase();
    const significantWords = nameLower
      .split(/\s+/)
      .filter(
        (w) =>
          w.length >= 4 &&
          ![
            "clinic",
            "polyclinic",
            "dental",
            "studio",
            "care",
            "hospital",
            "medical",
            "vikraft",
          ].includes(w)
      );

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

  // 1c. Numbered clinic selection (e.g. "2", "2nd", "2nd clinic", "2nd wala", "option 2", "second")
  const ordinalWords: Record<string, number> = {
    first: 1,
    pehla: 1,
    pehle: 1,
    second: 2,
    dusra: 2,
    doosra: 2,
    third: 3,
    teesra: 3,
    fourth: 4,
    chautha: 4,
    fifth: 5,
  };
  let selectedIndex: number | null = null;
  const numMatch = bodyLower.match(
    /^(?:(?:option|clinic|number|no\.?)\s*)?([1-8])(?:st|nd|rd|th)?(?:\s*(?:wala|wale|clinic|option))?$/i
  );
  if (numMatch) {
    selectedIndex = Number(numMatch[1]) - 1;
  } else {
    for (const [word, num] of Object.entries(ordinalWords)) {
      if (
        bodyLower === word ||
        bodyLower === `${word} clinic` ||
        bodyLower === `${word} wala` ||
        bodyLower === `${word} wale`
      ) {
        selectedIndex = num - 1;
        break;
      }
    }
  }
  if (selectedIndex !== null && selectedIndex >= 0 && selectedIndex < clinics.length) {
    const picked = clinics[selectedIndex];
    return {
      matched: true,
      clinicId: picked.id,
      clinicName: picked.name,
      clinicSlug: picked.slug,
      matchedBy: "MESSAGE_CLINIC",
    };
  }

  // 1d. Detect explicit "other clinic / switch clinic / clinic list" intent (Hinglish + English)
  const switchClinicPatterns = [
    "dusre",
    "doosre",
    "dusra",
    "doosra",
    "alag clinic",
    "aur clinic",
    "kisi aur",
    "koi aur",
    "other clinic",
    "another clinic",
    "different clinic",
    "change clinic",
    "switch clinic",
    "clinic change",
    "clinic switch",
    "clinic list",
    "clinics list",
    "all clinics",
    "sabhi clinic",
    "konsa clinic",
    "kaunsa clinic",
    "kaunse clinic",
    "second clinic",
    "2nd clinic",
    "new clinic",
  ];
  const mentionsClinicWord = /\bclinics?\b/i.test(bodyLower);
  const asksAboutCurrentClinicInfo =
    /\b(timing|timings|time|kab|open|close|band|khul|address|kaha|kidhar|location|map|fee|fees|charge|charges|paisa|paise|kitni|kitna)\b/i.test(
      bodyLower
    );
  const asksWhichOrListClinics =
    /\b(kaun|kon|konsa|konsi|konse|kaunsa|kaunsi|kaunse|kitne|kitni|bata|batao|btao|btado|dikha|dikhao|list|all|sab|sabhi|saare|sare|dusre|doosre|dusra|doosra|other|another|different|change|switch|alag|aur|available|options|choose|select|which|what|name|naam|directory)\b/i.test(
      bodyLower
    );

  const wantsClinicDirectory =
    bodyLower === "clinic" ||
    bodyLower === "clinics" ||
    bodyLower === "menu" ||
    switchClinicPatterns.some((p) => bodyLower.includes(p)) ||
    (mentionsClinicWord && asksWhichOrListClinics && !asksAboutCurrentClinicInfo);

  const buildDirectoryReply = () => {
    const listLines = clinics
      .slice(0, 8)
      .map((c, idx) => `${idx + 1}. *${c.name}*${c.city ? ` (${c.city})` : ""} — reply \`${idx + 1}\` ya \`Book ${c.slug}\``)
      .join("\n");

    return clinics.length > 0
      ? `Namaste! *VIKRAFT Clinic Assistant* me aapka swagat hai.\n\nAap kis clinic me appointment book karna chahte hain? Bas number (e.g. \`1\` ya \`2\`) ya clinic ka naam reply karein:\n\n${listLines}`
      : "Namaste! VIKRAFT Clinic Assistant me aapka swagat hai. Abhi koi clinic active nahi hai.";
  };

  if (wantsClinicDirectory) {
    return {
      matched: false,
      directoryReply: buildDirectoryReply(),
    };
  }

  // 2. Recent WhatsAppThread memory by last 10 phone digits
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

  // 3. Dedicated Pro Clinic Phone Number ID (only if different from shared central bot ID AND unique to 1 clinic AND not multiple clinics sharing central bot)
  if (incomingPhoneId && incomingPhoneId !== envPhoneId && clinics.length <= 1) {
    const dedicatedMatches = await prisma.whatsAppAgentConfig.findMany({
      where: { phoneNumberId: incomingPhoneId },
      include: { clinic: { select: { id: true, name: true, slug: true } } },
      take: 2,
    });
    if (dedicatedMatches.length === 1 && dedicatedMatches[0]?.clinic) {
      return {
        matched: true,
        clinicId: dedicatedMatches[0].clinic.id,
        clinicName: dedicatedMatches[0].clinic.name,
        clinicSlug: dedicatedMatches[0].clinic.slug,
        matchedBy: "DEDICATED_PHONE_ID",
      };
    }
  }

  // 4. Fallback for brand-new user with no clinic specified: send clean Hinglish Clinic Directory
  return {
    matched: false,
    directoryReply: buildDirectoryReply(),
  };
}

export interface SharedWhatsAppCredentials {
  whatsappNumber: string;
  phoneNumberId: string;
  whatsappAccessToken: string;
  geminiApiKey: string;
  providerMode: string;
  sourceClinicName?: string;
}

/**
 * Reads the master WhatsApp & AI credentials from Dhwani clinic first (or any configured clinic / env fallback).
 */
export async function getSharedMasterWhatsAppConfig(): Promise<SharedWhatsAppCredentials | null> {
  const configs = await prisma.whatsAppAgentConfig.findMany({
    include: { clinic: { select: { name: true, slug: true } } },
  });

  // Prefer Dhwani clinic if it has credentials filled
  const dhwani = configs.find(
    (c) =>
      (c.clinic.slug.toLowerCase().includes("dhwani") ||
        c.clinic.name.toLowerCase().includes("dhwani")) &&
      (c.phoneNumberId.trim() || c.whatsappAccessToken.trim() || c.geminiApiKey.trim())
  );

  // Otherwise pick the first clinic that has Meta Cloud API credentials filled
  const fallbackClinic = configs.find(
    (c) => c.phoneNumberId.trim() && c.whatsappAccessToken.trim()
  );

  const source = dhwani || fallbackClinic;

  const phoneNumberId =
    source?.phoneNumberId.trim() || process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() || "";
  const whatsappAccessToken =
    source?.whatsappAccessToken.trim() || process.env.WHATSAPP_ACCESS_TOKEN?.trim() || "";
  const geminiApiKey =
    source?.geminiApiKey.trim() || process.env.GEMINI_API_KEY?.trim() || "";
  const whatsappNumber =
    source?.whatsappNumber.trim() || CENTRAL_BOT_DISPLAY;
  const providerMode =
    phoneNumberId && whatsappAccessToken
      ? "META_CLOUD_API"
      : source?.providerMode || "SIMULATOR";

  if (!phoneNumberId && !whatsappAccessToken && !geminiApiKey) {
    return null;
  }

  return {
    whatsappNumber,
    phoneNumberId,
    whatsappAccessToken,
    geminiApiKey,
    providerMode,
    sourceClinicName: source?.clinic.name,
  };
}

/**
 * Auto-fills WhatsApp Number, Meta Phone Number ID, Cloud API Token & Gemini AI Key
 * from the master (Dhwani) config into all other clinics.
 */
export async function syncSharedWhatsAppConfigToAllClinics(opts?: {
  onlyMissing?: boolean;
}): Promise<{ updated: number; sourceClinicName?: string }> {
  const master = await getSharedMasterWhatsAppConfig();
  if (!master) return { updated: 0 };

  const allConfigs = await prisma.whatsAppAgentConfig.findMany();
  let updated = 0;

  for (const cfg of allConfigs) {
    const needsPhoneId = !cfg.phoneNumberId.trim() && Boolean(master.phoneNumberId);
    const needsToken = !cfg.whatsappAccessToken.trim() && Boolean(master.whatsappAccessToken);
    const needsGemini = !cfg.geminiApiKey.trim() && Boolean(master.geminiApiKey);
    const needsMode = cfg.providerMode !== master.providerMode && master.providerMode === "META_CLOUD_API";

    if (opts?.onlyMissing && !needsPhoneId && !needsToken && !needsGemini && !needsMode) {
      continue;
    }

    await prisma.whatsAppAgentConfig.update({
      where: { id: cfg.id },
      data: {
        whatsappNumber: master.whatsappNumber || cfg.whatsappNumber,
        phoneNumberId: master.phoneNumberId || cfg.phoneNumberId,
        whatsappAccessToken: master.whatsappAccessToken || cfg.whatsappAccessToken,
        geminiApiKey: master.geminiApiKey || cfg.geminiApiKey,
        providerMode: master.providerMode || cfg.providerMode,
      },
    });
    updated++;
  }

  return { updated, sourceClinicName: master.sourceClinicName };
}
