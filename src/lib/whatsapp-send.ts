import { prisma } from "@/lib/prisma";

export async function sendWhatsAppMessage(params: {
  clinicId: string;
  toPhone: string;
  toName?: string;
  body: string;
  intent?: string;
}): Promise<{
  sentVia: "CLOUD_API" | "WA_ME_LINK";
  waMeUrl: string;
  cloudError?: string;
}> {
  const config = await prisma.whatsAppAgentConfig.findUnique({
    where: { clinicId: params.clinicId },
  });

  const cleanDigits = params.toPhone.replace(/[^\d]/g, "");
  const waMeUrl = `https://wa.me/${cleanDigits}?text=${encodeURIComponent(params.body)}`;

  const accessToken =
    config?.whatsappAccessToken?.trim() ||
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() ||
    "";
  const phoneNumberId =
    config?.phoneNumberId?.trim() ||
    process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ||
    "";

  // Log message to thread history
  let thread = await prisma.whatsAppThread.findFirst({
    where: { clinicId: params.clinicId, contactPhone: params.toPhone },
  });

  if (!thread) {
    const patient = await prisma.patient.findFirst({
      where: { clinicId: params.clinicId, phone: params.toPhone },
    });
    thread = await prisma.whatsAppThread.create({
      data: {
        clinicId: params.clinicId,
        patientId: patient?.id ?? null,
        contactPhone: params.toPhone,
        contactName: params.toName || patient?.name || params.toPhone,
        status: "AI_ACTIVE",
      },
    });
  }

  await prisma.whatsAppMessage.create({
    data: {
      threadId: thread.id,
      sender: "HUMAN_STAFF",
      body: params.body,
      intent: params.intent || "OUTBOUND_NOTIFICATION",
    },
  });

  await prisma.whatsAppThread.update({
    where: { id: thread.id },
    data: { lastMessageAt: new Date() },
  });

  if (accessToken && phoneNumberId && cleanDigits.length >= 10) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanDigits,
            type: "text",
            text: { body: params.body },
          }),
        }
      );

      if (res.ok) {
        return { sentVia: "CLOUD_API", waMeUrl };
      }
      const errBody = await res.text();
      return {
        sentVia: "WA_ME_LINK",
        waMeUrl,
        cloudError: `Meta API ${res.status}: ${errBody.slice(0, 140)}`,
      };
    } catch (err) {
      return {
        sentVia: "WA_ME_LINK",
        waMeUrl,
        cloudError: err instanceof Error ? err.message : "Meta API request failed",
      };
    }
  }

  return { sentVia: "WA_ME_LINK", waMeUrl };
}
