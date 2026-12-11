import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_QSR_SLUG, ensureQsrSeeded } from "@/lib/qsr-seed";
import { getQsrFallbackState } from "@/lib/qsr-fallback";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureQsrSeeded();
    const store = await prisma.qsrStore.findUnique({
      where: { slug: DEFAULT_QSR_SLUG },
    });
    if (!store) {
      return NextResponse.json({ error: "QSR store not found" }, { status: 404 });
    }
    const [menuItems, orders] = await Promise.all([
      prisma.qsrMenuItem.findMany({
        where: { storeId: store.id },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
      prisma.qsrOrder.findMany({
        where: { storeId: store.id },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    ]);
    return NextResponse.json({ store, menuItems, orders, mode: "supabase" });
  } catch {
    const fb = getQsrFallbackState();
    return NextResponse.json({
      store: fb.store,
      menuItems: fb.menuItems,
      orders: fb.orders,
      mode: "memory",
    });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const updates = {
    ...(typeof body.name === "string" && body.name.trim() ? { name: body.name.trim() } : {}),
    ...(typeof body.tagline === "string" ? { tagline: body.tagline.trim() } : {}),
    ...(typeof body.city === "string" ? { city: body.city.trim() } : {}),
    ...(typeof body.phone === "string" ? { phone: body.phone.trim() } : {}),
    ...(typeof body.gstin === "string" ? { gstin: body.gstin.trim() } : {}),
    ...(typeof body.fssai === "string" ? { fssai: body.fssai.trim() } : {}),
    ...(typeof body.tokenPrefix === "string" ? { tokenPrefix: body.tokenPrefix.trim() || "#" } : {}),
    ...(typeof body.accentColor === "string" ? { accentColor: body.accentColor.trim() } : {}),
    ...(typeof body.gstRate === "number" && body.gstRate >= 0 && body.gstRate <= 28
      ? { gstRate: body.gstRate }
      : {}),
  };

  try {
    await ensureQsrSeeded();
    const store = await prisma.qsrStore.update({
      where: { slug: DEFAULT_QSR_SLUG },
      data: updates,
    });
    return NextResponse.json({ store });
  } catch {
    const fb = getQsrFallbackState();
    Object.assign(fb.store, updates);
    return NextResponse.json({ store: fb.store });
  }
}
