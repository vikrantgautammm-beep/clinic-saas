import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  hashPassword,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { ensureDemoShowcaseClinic } from "@/lib/demo-showcase-seed";

async function ensurePrimaryAgencyAdmin() {
  const target = await prisma.user.findUnique({
    where: { email: "admin@vikraft.com" },
    select: { id: true },
  });
  if (target) return;

  const legacy = await prisma.user.findUnique({
    where: { email: "admin@clinicflow.ai" },
    select: { id: true },
  });

  if (legacy) {
    await prisma.user.update({
      where: { id: legacy.id },
      data: {
        email: "admin@vikraft.com",
        passwordHash: hashPassword("vg1234vg"),
      },
    });
    return;
  }

  await prisma.user.create({
    data: {
      email: "admin@vikraft.com",
      passwordHash: hashPassword("vg1234vg"),
      name: "Founder (Agency Admin)",
      role: "AGENCY_ADMIN",
    },
  });
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    if (normalizedEmail === "admin@vikraft.com" || normalizedEmail === "admin@clinicflow.ai") {
      await ensurePrimaryAgencyAdmin();
    }
    if (normalizedEmail === "demo@vikraft.in" || normalizedEmail === "staff.demo@vikraft.in") {
      await ensureDemoShowcaseClinic();
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        clinic: { select: { id: true, slug: true, name: true } },
      },
    });

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      clinicId: user.clinicId,
      doctorId: user.doctorId,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    });

    const redirectTo =
      user.role === "AGENCY_ADMIN"
        ? "/admin"
        : user.clinic?.slug
        ? `/c/${user.clinic.slug}`
        : "/";

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        clinicId: user.clinicId,
        doctorId: user.doctorId,
      },
      redirectTo,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
