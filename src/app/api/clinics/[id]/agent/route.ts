import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClinicAccess } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN", "DOCTOR"],
    });
    if (auth.error) return auth.error;

    const body = await request.json();

    const allowed = [
      "agentName",
      "isEnabled",
      "whatsappNumber",
      "phoneNumberId",
      "whatsappAccessToken",
      "geminiApiKey",
      "providerMode",
      "tone",
      "welcomeMessage",
      "systemPrompt",
      "faqJson",
      "autoBookAppointments",
      "autoSendReminders",
      "handoffKeywords",
      "awayMessage",
    ];

    const updateData: Record<string, unknown> = {};
    for (const k of allowed) {
      if (body[k] !== undefined) updateData[k] = body[k];
    }

    const agentConfig = await prisma.whatsAppAgentConfig.upsert({
      where: { clinicId },
      update: updateData,
      create: {
        clinicId,
        ...updateData,
      },
    });

    return NextResponse.json({ agentConfig });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/agent error:", error);
    return NextResponse.json(
      { error: "Failed to update WhatsApp agent config" },
      { status: 500 }
    );
  }
}
