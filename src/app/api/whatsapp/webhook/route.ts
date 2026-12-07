import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processIncomingWhatsAppMessage } from "@/lib/whatsapp-ai";
import {
  getSharedMasterWhatsAppConfig,
  resolveClinicForIncomingMessage,
} from "@/lib/whatsapp-routing";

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

    const resolution = await resolveClinicForIncomingMessage({
      messageBody,
      contactPhone,
      phoneNumberId,
    });

    if (!resolution.matched) {
      const sharedMaster =
        !process.env.WHATSAPP_ACCESS_TOKEN?.trim() ||
        !process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
          ? await getSharedMasterWhatsAppConfig().catch(() => null)
          : null;
      const accessToken =
        process.env.WHATSAPP_ACCESS_TOKEN?.trim() ||
        sharedMaster?.whatsappAccessToken;
      const outboundPhoneId =
        phoneNumberId ||
        process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ||
        sharedMaster?.phoneNumberId;

      let directorySendStatus: { ok: boolean; status: number; detail?: string } | null = null;
      if (accessToken && outboundPhoneId) {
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
              text: { body: resolution.directoryReply },
            }),
          }
        );
        directorySendStatus = metaRes.ok
          ? { ok: true, status: metaRes.status }
          : {
              ok: false,
              status: metaRes.status,
              detail: await metaRes.text().catch(() => "Meta API error"),
            };
      }

      return NextResponse.json({
        status: "clinic_directory_sent",
        directorySendStatus,
      });
    }

    const agentConfig = await prisma.whatsAppAgentConfig.findUnique({
      where: { clinicId: resolution.clinicId },
    });

    const isPureClinicSelection =
      resolution.matchedBy === "MESSAGE_CLINIC" &&
      (/^(?:(?:option|clinic|number|no\.?)\s*)?[1-8](?:st|nd|rd|th)?(?:\s*(?:wala|wale|clinic|option))?$/i.test(
        messageBody.trim()
      ) ||
        /^(?:book\s+)?[@a-z0-9-]+$/i.test(messageBody.trim()));

    const aiMessageBody = isPureClinicSelection
      ? `Hi, I selected ${resolution.clinicName}. Please greet me warmly for ${resolution.clinicName} and ask how you can help (appointment slot, doctor fee, or timings).`
      : messageBody;

    const result = await processIncomingWhatsAppMessage({
      clinicId: resolution.clinicId,
      contactPhone,
      contactName,
      messageBody: aiMessageBody,
    });

    const accessToken =
      agentConfig?.whatsappAccessToken?.trim() ||
      process.env.WHATSAPP_ACCESS_TOKEN?.trim();
    const outboundPhoneId =
      phoneNumberId ||
      agentConfig?.phoneNumberId?.trim() ||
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
