import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const body = await request.json();
    const { email, password, name, role = "DOCTOR", doctorId } = body;

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        email: String(email).trim().toLowerCase(),
        passwordHash: hashPassword(String(password)),
        name: String(name).trim(),
        role,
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
