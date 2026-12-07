import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSlotAvailable } from "@/lib/slots";
import { requireClinicAccess } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.patientId || !body.scheduledAt) {
      return NextResponse.json(
        { error: "patientId and scheduledAt are required" },
        { status: 400 }
      );
    }

    const scheduledDate = new Date(body.scheduledAt);
    const durationMin = Number(body.durationMin ?? 20);

    if (!body.forceOverride) {
      const available = await isSlotAvailable({
        clinicId,
        doctorId: body.doctorId || null,
        scheduledAt: scheduledDate,
        durationMin,
      });

      if (!available) {
        return NextResponse.json(
          {
            error:
              "This time slot is already booked for the selected doctor. Pick another slot or enable Walk-In Override.",
          },
          { status: 409 }
        );
      }
    }

    const appointment = await prisma.appointment.create({
      data: {
        clinicId,
        patientId: body.patientId,
        doctorId: body.doctorId || null,
        serviceId: body.serviceId || null,
        scheduledAt: scheduledDate,
        durationMin,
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: "Appointment id required" }, { status: 400 });
    }

    const existing = await prisma.appointment.findFirst({
      where: { id: body.id, clinicId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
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

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const appointmentId = searchParams.get("appointmentId");
    if (!appointmentId) {
      return NextResponse.json({ error: "appointmentId required" }, { status: 400 });
    }
    const deleted = await prisma.appointment.deleteMany({
      where: { id: appointmentId, clinicId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/appointments error:", error);
    return NextResponse.json(
      { error: "Failed to delete appointment" },
      { status: 500 }
    );
  }
}
