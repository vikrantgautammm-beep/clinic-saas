import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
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
        color: body.color || "#288e7a",
      },
    });

    return NextResponse.json({ doctor }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/doctors error:", error);
    return NextResponse.json({ error: "Failed to add practitioner" }, { status: 500 });
  }
}
