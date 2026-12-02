import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const body = await request.json();

    if (!body.name || !body.phone) {
      return NextResponse.json(
        { error: "Name and phone are required" },
        { status: 400 }
      );
    }

    const patient = await prisma.patient.create({
      data: {
        clinicId,
        name: body.name,
        phone: body.phone,
        email: body.email || "",
        age: body.age || "",
        gender: body.gender || "",
        bloodGroup: body.bloodGroup || "",
        allergies: body.allergies || "",
        ownerName: body.ownerName || "",
        species: body.species || "",
        breed: body.breed || "",
        notes: body.notes || "",
      },
    });

    return NextResponse.json({ patient }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/patients error:", error);
    return NextResponse.json({ error: "Failed to create patient" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: "Patient id required" }, { status: 400 });
    }
    const { id, ...rest } = body;
    const patient = await prisma.patient.update({
      where: { id },
      data: rest,
    });
    return NextResponse.json({ patient });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/patients error:", error);
    return NextResponse.json({ error: "Failed to update patient" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get("patientId");
    if (!patientId) {
      return NextResponse.json({ error: "patientId required" }, { status: 400 });
    }
    await prisma.patient.delete({ where: { id: patientId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/patients error:", error);
    return NextResponse.json({ error: "Failed to delete patient" }, { status: 500 });
  }
}
