import { NextResponse } from "next/server";
import { getAvailableSlotsForDate } from "@/lib/slots";
import { requireClinicAccess } from "@/lib/auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;
    const { searchParams } = new URL(request.url);
    const dateStr =
      searchParams.get("date") || new Date().toISOString().slice(0, 10);
    const doctorId = searchParams.get("doctorId");
    const durationMin = Number(searchParams.get("durationMin") || "30");
    const tzParam = searchParams.get("tzOffset");
    const tzOffsetMin = tzParam !== null ? Number(tzParam) : -330;

    const slots = await getAvailableSlotsForDate({
      clinicId,
      dateStr,
      doctorId: doctorId || null,
      durationMin,
      tzOffsetMin,
    });

    return NextResponse.json({ slots, date: dateStr });
  } catch (error) {
    console.error("GET /api/clinics/[id]/slots error:", error);
    return NextResponse.json({ error: "Failed to load slots" }, { status: 500 });
  }
}
