import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const clinic = await prisma.clinic.findUnique({
      where: { id },
      include: {
        users: {
          select: { id: true, name: true, email: true, role: true, doctorId: true },
          orderBy: { createdAt: "asc" },
        },
        doctors: { orderBy: { createdAt: "asc" } },
        services: { orderBy: { price: "asc" } },
        agentConfig: true,
        patients: { orderBy: { createdAt: "desc" } },
        appointments: {
          orderBy: { scheduledAt: "asc" },
          include: {
            patient: true,
            doctor: true,
            service: true,
          },
        },
        invoices: {
          orderBy: { issuedAt: "desc" },
          include: {
            patient: true,
          },
        },
        threads: {
          orderBy: { lastMessageAt: "desc" },
          include: {
            patient: true,
            messages: { orderBy: { createdAt: "asc" } },
          },
        },
      },
    });

    if (!clinic) {
      return NextResponse.json({ error: "Clinic not found" }, { status: 404 });
    }

    return NextResponse.json({ clinic });
  } catch (error) {
    console.error("GET /api/clinics/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch clinic" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const allowedFields: Record<string, unknown> = {};
    const keys = [
      "name",
      "practiceType",
      "tagline",
      "phone",
      "email",
      "address",
      "city",
      "currency",
      "taxRate",
      "brandColor",
      "monthlyFee",
      "workingHoursJson",
      "setupStatus",
      "planTier",
    ];
    for (const k of keys) {
      if (body[k] !== undefined) allowedFields[k] = body[k];
    }

    const clinic = await prisma.clinic.update({
      where: { id },
      data: allowedFields,
    });

    return NextResponse.json({ clinic });
  } catch (error) {
    console.error("PATCH /api/clinics/[id] error:", error);
    return NextResponse.json({ error: "Failed to update clinic" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.clinic.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete clinic" }, { status: 500 });
  }
}
