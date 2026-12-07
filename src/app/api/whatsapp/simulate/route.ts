import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { processIncomingWhatsAppMessage } from "@/lib/whatsapp-ai";
import { getCurrentSession, requireClinicAccess } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clinicId, contactPhone, contactName, messageBody } = body;

    if (!clinicId || !contactPhone || !messageBody) {
      return NextResponse.json(
        { error: "clinicId, contactPhone, and messageBody are required" },
        { status: 400 }
      );
    }

    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const result = await processIncomingWhatsAppMessage({
      clinicId,
      contactPhone: String(contactPhone).trim(),
      contactName: String(contactName || "Patient").trim(),
      messageBody: String(messageBody).trim(),
    });

    const thread = await prisma.whatsAppThread.findUnique({
      where: { id: result.threadId },
      include: {
        patient: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ result, thread });
  } catch (error) {
    console.error("POST /api/whatsapp/simulate error:", error);
    return NextResponse.json(
      { error: "Failed to process WhatsApp message" },
      { status: 500 }
    );
  }
}

// Human staff reply or status toggle on an active WhatsApp thread
export async function PATCH(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { threadId, staffReply, status } = body;

    if (!threadId) {
      return NextResponse.json({ error: "threadId is required" }, { status: 400 });
    }

    const existingThread = await prisma.whatsAppThread.findUnique({
      where: { id: threadId },
      select: { clinicId: true },
    });
    if (!existingThread) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 });
    }
    if (
      session.role !== "AGENCY_ADMIN" &&
      session.clinicId !== existingThread.clinicId
    ) {
      return NextResponse.json(
        { error: "Forbidden: Cross-clinic access denied" },
        { status: 403 }
      );
    }

    if (staffReply && typeof staffReply === "string" && staffReply.trim()) {
      await prisma.whatsAppMessage.create({
        data: {
          threadId,
          sender: "HUMAN_STAFF",
          body: staffReply.trim(),
          intent: "HUMAN_REPLY",
        },
      });
    }

    const thread = await prisma.whatsAppThread.update({
      where: { id: threadId },
      data: {
        ...(status ? { status } : {}),
        lastMessageAt: new Date(),
        unreadCount: 0,
      },
      include: {
        patient: true,
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ thread });
  } catch (error) {
    console.error("PATCH /api/whatsapp/simulate error:", error);
    return NextResponse.json({ error: "Failed to update thread" }, { status: 500 });
  }
}
