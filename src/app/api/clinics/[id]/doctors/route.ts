import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireClinicAccess } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN"],
    });
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.name) {
      return NextResponse.json({ error: "Doctor name is required" }, { status: 400 });
    }

    const doctor = await prisma.doctor.create({
      data: {
        clinicId,
        name: body.name,
        specialty: body.specialty || "Specialist",
        qualification: body.qualification || "",
        consultationFee: Number(body.consultationFee ?? 500),
        phone: body.phone || "",
        color: body.color || "#0f766e",
      },
    });

    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/doctors error:", error);
    return NextResponse.json({ error: "Failed to add practitioner" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN"],
    });
    if (auth.error) return auth.error;

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: "Doctor id required" }, { status: 400 });
    }
    const existing = await prisma.doctor.findFirst({
      where: { id: body.id, clinicId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }
    const { id, ...rest } = body;
    const doctor = await prisma.doctor.update({
      where: { id },
      data: {
        ...(rest.name !== undefined ? { name: rest.name } : {}),
        ...(rest.specialty !== undefined ? { specialty: rest.specialty } : {}),
        ...(rest.qualification !== undefined ? { qualification: rest.qualification } : {}),
        ...(rest.consultationFee !== undefined
          ? { consultationFee: Number(rest.consultationFee) }
          : {}),
        ...(rest.isActive !== undefined ? { isActive: Boolean(rest.isActive) } : {}),
      },
    });
    return NextResponse.json({ doctor });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/doctors error:", error);
    return NextResponse.json({ error: "Failed to update practitioner" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN"],
    });
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");
    if (!doctorId) {
      return NextResponse.json({ error: "doctorId required" }, { status: 400 });
    }
    const deleted = await prisma.doctor.deleteMany({
      where: { id: doctorId, clinicId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/doctors error:", error);
    return NextResponse.json({ error: "Failed to delete practitioner" }, { status: 500 });
  }
}
