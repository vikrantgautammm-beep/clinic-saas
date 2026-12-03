import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppMessage } from "@/lib/whatsapp-send";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    if (cronSecret) {
      const auth = request.headers.get("authorization");
      const urlSecret = new URL(request.url).searchParams.get("secret");
      if (auth !== `Bearer ${cronSecret}` && urlSecret !== cronSecret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const now = new Date();
    const windowEnd = new Date(now.getTime() + 20 * 60 * 1000);

    const upcoming = await prisma.appointment.findMany({
      where: {
        status: { in: ["SCHEDULED", "CONFIRMED", "CHECKED_IN"] },
        scheduledAt: {
          gte: now,
          lte: windowEnd,
        },
        clinic: {
          agentConfig: {
            is: {
              autoSendReminders: true,
            },
          },
        },
      },
      include: {
        patient: true,
        doctor: true,
        clinic: {
          include: {
            agentConfig: true,
          },
        },
      },
    });

    let sent = 0;
    const skipped: string[] = [];

    for (const appt of upcoming) {
      let meta: Record<string, unknown> = {};
      try {
        meta = JSON.parse(appt.vitalsJson || "{}");
      } catch {
        meta = {};
      }

      if (meta.reminderSentAt) {
        skipped.push(appt.id);
        continue;
      }

      if (!appt.patient?.phone) continue;

      const hasCloudCreds = Boolean(
        (appt.clinic.agentConfig?.whatsappAccessToken?.trim() ||
          process.env.WHATSAPP_ACCESS_TOKEN?.trim()) &&
          (appt.clinic.agentConfig?.phoneNumberId?.trim() ||
            process.env.WHATSAPP_PHONE_NUMBER_ID?.trim())
      );
      if (!hasCloudCreds) continue;

      const timeStr = new Date(appt.scheduledAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
      });

      const docLabel = appt.doctor?.name || "Doctor";
      const message = `Namaste ${appt.patient.name} ji! ${appt.clinic.name} me ${docLabel} ke saath aapka appointment lagbhag 15 minute me (${timeStr}) hai. Kripya ab ghar se nikal sakte hain.`;

      const outcome = await sendWhatsAppMessage({
        clinicId: appt.clinicId,
        toPhone: appt.patient.phone,
        toName: appt.patient.name,
        body: message,
        intent: "APPOINTMENT_REMINDER_15M",
      });

      if (outcome.sentVia === "CLOUD_API") {
        await prisma.appointment.update({
          where: { id: appt.id },
          data: {
            vitalsJson: JSON.stringify({
              ...meta,
              reminderSentAt: new Date().toISOString(),
            }),
          },
        });
        sent++;
      }
    }

    return NextResponse.json({
      ok: true,
      checked: upcoming.length,
      sent,
      skipped: skipped.length,
    });
  } catch (error) {
    console.error("GET /api/cron/reminders error:", error);
    return NextResponse.json(
      { error: "Failed to process appointment reminders" },
      { status: 500 }
    );
  }
}
