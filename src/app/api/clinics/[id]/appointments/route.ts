import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const body = await request.json();

    if (!body.patientId || !body.scheduledAt) {
      return NextResponse.json(
        { error: "patientId and scheduledAt are required" },
        { status: 400 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        clinicId,
        patientId: body.patientId,
        doctorId: body.doctorId || null,
        serviceId: body.serviceId || null,
        scheduledAt: new Date(body.scheduledAt),
        durationMin: Number(body.durationMin ?? 20),
        status: body.status || "SCHEDULED",
        source: body.source || "WALK_IN",
        reason: body.reason || "",
      },
      include: {
        patient: true,
        doctor: true,
        service: true,
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/appointments error:", error);
    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: "Appointment id required" }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    for (const k of [
      "status",
      "clinicalNotes",
      "prescription",
      "vitalsJson",
      "doctorId",
      "serviceId",
      "reason",
    ]) {
      if (body[k] !== undefined) data[k] = body[k];
    }
    if (body.scheduledAt) data.scheduledAt = new Date(body.scheduledAt);

    const appointment = await prisma.appointment.update({
      where: { id: body.id },
      data,
      include: {
        patient: true,
        doctor: true,
        service: true,
      },
    });

    return NextResponse.json({ appointment });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/appointments error:", error);
    return NextResponse.json(
      { error: "Failed to update appointment" },
      { status: 500 }
    );
  }
}
