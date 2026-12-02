import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth";
import { sendWhatsAppMessage } from "@/lib/whatsapp-send";

export async function POST(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { clinicId, toPhone, toName, body, intent, invoiceId } =
      await request.json();

    if (!clinicId || !toPhone || !body) {
      return NextResponse.json(
        { error: "clinicId, toPhone, and body are required" },
        { status: 400 }
      );
    }

    if (session.role !== "AGENCY_ADMIN" && session.clinicId !== clinicId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const outcome = await sendWhatsAppMessage({
      clinicId,
      toPhone,
      toName,
      body,
      intent,
    });

    if (invoiceId) {
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { sentOnWhatsapp: true },
      });
    }

    return NextResponse.json(outcome);
  } catch (error) {
    console.error("POST /api/whatsapp/send error:", error);
    return NextResponse.json(
      { error: "Failed to send WhatsApp message" },
      { status: 500 }
    );
  }
}
