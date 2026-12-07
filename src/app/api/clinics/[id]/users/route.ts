import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireClinicAccess } from "@/lib/auth";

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
    const { email, password, name, role = "DOCTOR", doctorId } = body;

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const allowedRoles = ["CLINIC_ADMIN", "DOCTOR", "RECEPTIONIST"];
    const safeRole = allowedRoles.includes(role) ? role : "DOCTOR";

    const user = await prisma.user.create({
      data: {
        email: String(email).trim().toLowerCase(),
        passwordHash: hashPassword(String(password)),
        name: String(name).trim(),
        role: safeRole,
        clinicId,
        doctorId: doctorId || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        doctorId: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/users error:", error);
    return NextResponse.json(
      { error: "Failed to create staff login (email may already exist)" },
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
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN"],
    });
    if (auth.error) return auth.error;

    const body = await request.json();
    if (!body.id || !body.newPassword) {
      return NextResponse.json(
        { error: "User id and newPassword are required" },
        { status: 400 }
      );
    }
    const existing = await prisma.user.findFirst({
      where: { id: body.id, clinicId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    await prisma.user.update({
      where: { id: body.id },
      data: { passwordHash: hashPassword(String(body.newPassword)) },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/users error:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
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
    const auth = await requireClinicAccess(clinicId, {
      allowRoles: ["AGENCY_ADMIN", "CLINIC_ADMIN"],
    });
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 });
    }
    const deleted = await prisma.user.deleteMany({
      where: { id: userId, clinicId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/users error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
