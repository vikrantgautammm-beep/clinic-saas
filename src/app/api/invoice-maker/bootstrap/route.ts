import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_INVOICE_SLUG, ensureInvoiceMakerSeeded } from "@/lib/invoice-seed";
import { getInvoiceFallbackState } from "@/lib/invoice-fallback";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureInvoiceMakerSeeded();
    const profile = await prisma.invoiceMakerProfile.findUnique({
      where: { slug: DEFAULT_INVOICE_SLUG },
    });
    if (!profile) {
      return NextResponse.json({ error: "Invoice profile not found" }, { status: 404 });
    }
    const documents = await prisma.invoiceMakerDocument.findMany({
      where: { profileId: profile.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ profile, documents, mode: "supabase" });
  } catch {
    const fb = getInvoiceFallbackState();
    return NextResponse.json({
      profile: fb.profile,
      documents: fb.documents,
      mode: "memory",
    });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const strFields = [
    "businessName",
    "tagline",
    "gstin",
    "pan",
    "phone",
    "email",
    "address",
    "stateName",
    "bankName",
    "accountNumber",
    "ifscCode",
    "upiId",
    "invoicePrefix",
    "defaultNotes",
    "accentColor",
  ] as const;

  const updates: Record<string, string> = {};
  for (const key of strFields) {
    if (typeof body[key] === "string") {
      updates[key] = body[key].trim();
    }
  }

  try {
    await ensureInvoiceMakerSeeded();
    const profile = await prisma.invoiceMakerProfile.update({
      where: { slug: DEFAULT_INVOICE_SLUG },
      data: updates,
    });
    return NextResponse.json({ profile });
  } catch {
    const fb = getInvoiceFallbackState();
    Object.assign(fb.profile, updates);
    return NextResponse.json({ profile: fb.profile });
  }
}
