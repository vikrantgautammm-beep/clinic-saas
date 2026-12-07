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

    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { error: "Service name and price are required" },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        clinicId,
        name: body.name,
        category: body.category || "Consultation",
        durationMin: Number(body.durationMin ?? 20),
        price: Number(body.price),
        description: body.description || "",
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/services error:", error);
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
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
      return NextResponse.json({ error: "Service id required" }, { status: 400 });
    }
    const existing = await prisma.service.findFirst({
      where: { id: body.id, clinicId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    const service = await prisma.service.update({
      where: { id: body.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.durationMin !== undefined
          ? { durationMin: Number(body.durationMin) }
          : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });
    return NextResponse.json({ service });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/services error:", error);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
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
    const serviceId = searchParams.get("serviceId");
    if (!serviceId) {
      return NextResponse.json({ error: "serviceId required" }, { status: 400 });
    }
    const deleted = await prisma.service.deleteMany({
      where: { id: serviceId, clinicId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/services error:", error);
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
