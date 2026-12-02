import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processIncomingWhatsAppMessage } from "@/lib/whatsapp-ai";

// Meta WhatsApp Cloud API webhook verification
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expected = process.env.WHATSAPP_VERIFY_TOKEN || "clinicflow_verify_2026";
  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Webhook verification failed" }, { status: 403 });
}

// Meta WhatsApp Cloud API incoming message handler
export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const phoneNumberId = change?.metadata?.phone_number_id;
    const msg = change?.messages?.[0];

    if (!msg || msg.type !== "text") {
      return NextResponse.json({ status: "ignored" });
    }

    const contactPhone = msg.from;
    const contactName = change?.contacts?.[0]?.profile?.name || contactPhone;
    const messageBody = msg.text?.body || "";

    const agentConfig = phoneNumberId
      ? await prisma.whatsAppAgentConfig.findFirst({
          where: { phoneNumberId },
        })
      : await prisma.whatsAppAgentConfig.findFirst();

    if (!agentConfig) {
      return NextResponse.json({ status: "no_clinic_matched" });
    }

    const result = await processIncomingWhatsAppMessage({
      clinicId: agentConfig.clinicId,
      contactPhone,
      contactName,
      messageBody,
    });

    const accessToken =
      agentConfig.whatsappAccessToken?.trim() ||
      process.env.WHATSAPP_ACCESS_TOKEN?.trim();
    const outboundPhoneId =
      phoneNumberId ||
      agentConfig.phoneNumberId?.trim() ||
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

    if (accessToken && outboundPhoneId && result.reply) {
      await fetch(`https://graph.facebook.com/v21.0/${outboundPhoneId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: contactPhone,
          type: "text",
          text: { body: result.reply },
        }),
      });
    }

    return NextResponse.json({ status: "processed", result });
  } catch (error) {
    console.error("POST /api/whatsapp/webhook error:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
