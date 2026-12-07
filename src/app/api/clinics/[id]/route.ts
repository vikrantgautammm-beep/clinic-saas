import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAgencyAdmin, requireClinicAccess } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const auth = await requireClinicAccess(id);
    if (auth.error) return auth.error;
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

    if (auth.session.role === "RECEPTIONIST" && clinic.agentConfig) {
      clinic.agentConfig.whatsappAccessToken = "";
      clinic.agentConfig.geminiApiKey = "";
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
    const auth = await requireClinicAccess(id, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN", "DOCTOR"],
    });
    if (auth.error) return auth.error;

    const body = await request.json();

    const allowedFields: Record<string, unknown> = {};
    const clinicEditableKeys = [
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
      "workingHoursJson",
    ];
    const agencyOnlyKeys = ["monthlyFee", "setupStatus", "planTier"];
    const keys =
      auth.session.role === "AGENCY_ADMIN"
        ? [...clinicEditableKeys, ...agencyOnlyKeys]
        : clinicEditableKeys;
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
    const auth = await requireAgencyAdmin();
    if (auth.error) return auth.error;

    const { id } = await context.params;
    await prisma.clinic.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete clinic" }, { status: 500 });
  }
}
