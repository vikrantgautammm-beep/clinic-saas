import crypto from "crypto";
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

// Meta WhatsApp Cloud API incoming message handler (1 dedicated number per clinic)
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
    if (appSecret) {
      const sigHeader = request.headers.get("x-hub-signature-256") || "";
      const expected =
        "sha256=" +
        crypto.createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex");
      const valid =
        sigHeader.length === expected.length &&
        crypto.timingSafeEqual(Buffer.from(sigHeader), Buffer.from(expected));
      if (!valid) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0]?.value ?? payload?.value;
    const rawPhoneNumberId = change?.metadata?.phone_number_id;
    const phoneNumberId =
      typeof rawPhoneNumberId === "string" ? rawPhoneNumberId.trim() : undefined;
    const msg = change?.messages?.[0];

    if (!msg) {
      return NextResponse.json({ status: "ignored_no_message" });
    }

    const contactPhone = msg.from;
    const contactName = change?.contacts?.[0]?.profile?.name || contactPhone;
    const messageBody =
      msg.type === "text"
        ? msg.text?.body || ""
        : msg.type === "button"
          ? msg.button?.text || ""
          : msg.type === "interactive"
            ? msg.interactive?.button_reply?.title ||
              msg.interactive?.list_reply?.title ||
              ""
            : "";

    if (!messageBody.trim()) {
      return NextResponse.json({ status: "ignored_non_text", type: msg.type });
    }

    const agentConfig = phoneNumberId
      ? await prisma.whatsAppAgentConfig.findFirst({
          where: { phoneNumberId },
        })
      : await prisma.whatsAppAgentConfig.findFirst();

    if (!agentConfig) {
      return NextResponse.json({
        status: "no_clinic_matched",
        receivedPhoneNumberId: phoneNumberId || null,
      });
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

    let metaSendStatus: { ok: boolean; status: number; detail?: string } | null = null;
    if (accessToken && outboundPhoneId && result.reply) {
      const metaRes = await fetch(
        `https://graph.facebook.com/v21.0/${outboundPhoneId}/messages`,
        {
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
        }
      );

      if (!metaRes.ok) {
        const errText = await metaRes.text().catch(() => "Unknown Meta API error");
        metaSendStatus = { ok: false, status: metaRes.status, detail: errText };
        console.error("Meta Graph API send failed:", metaRes.status, errText);
        await prisma.whatsAppMessage.create({
          data: {
            threadId: result.threadId,
            sender: "STAFF",
            body: `⚠️ Meta API delivery failed (${metaRes.status}): ${errText.slice(0, 260)}`,
            intent: "META_API_ERROR",
          },
        });
      } else {
        metaSendStatus = { ok: true, status: metaRes.status };
      }
    }

    return NextResponse.json({ status: "processed", result, metaSendStatus });
  } catch (error) {
    console.error("POST /api/whatsapp/webhook error:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
