import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { syncSharedWhatsAppConfigToAllClinics } from "@/lib/whatsapp-routing";

export async function POST() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "AGENCY_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await syncSharedWhatsAppConfigToAllClinics({ onlyMissing: false });
    return NextResponse.json({
      ok: true,
      updated: result.updated,
      sourceClinicName: result.sourceClinicName || "Env / Default",
    });
  } catch (error) {
    console.error("POST /api/admin/sync-whatsapp-config error:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
