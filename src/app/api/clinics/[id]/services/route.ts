import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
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
