import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_QSR_SLUG, ensureQsrSeeded } from "@/lib/qsr-seed";
import { getQsrFallbackState } from "@/lib/qsr-fallback";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "Burgers";
  const price = Number(body.price);
  if (!name || Number.isNaN(price) || price <= 0) {
    return NextResponse.json({ error: "Valid name and price required" }, { status: 400 });
  }

  const payload = {
    name,
    category,
    price,
    description: typeof body.description === "string" ? body.description.trim() : "",
    emoji: typeof body.emoji === "string" && body.emoji.trim() ? body.emoji.trim() : "🍔",
    isVeg: typeof body.isVeg === "boolean" ? body.isVeg : true,
    isAvailable: typeof body.isAvailable === "boolean" ? body.isAvailable : true,
    isUpsell: typeof body.isUpsell === "boolean" ? body.isUpsell : false,
    prepTimeMin:
      typeof body.prepTimeMin === "number" && body.prepTimeMin > 0
        ? Math.round(body.prepTimeMin)
        : 4,
    sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 99,
  };

  try {
    await ensureQsrSeeded();
    const store = await prisma.qsrStore.findUnique({ where: { slug: DEFAULT_QSR_SLUG } });
    if (!store) return NextResponse.json({ error: "Store not found" }, { status: 404 });

    const item = await prisma.qsrMenuItem.create({
      data: { ...payload, storeId: store.id },
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    const fb = getQsrFallbackState();
    const item = {
      id: `m-${Date.now()}`,
      storeId: fb.store.id,
      ...payload,
    };
    fb.menuItems.push(item);
    return NextResponse.json({ item }, { status: 201 });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Item id required" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim()) updates.name = body.name.trim();
  if (typeof body.category === "string") updates.category = body.category.trim();
  if (typeof body.price === "number" && body.price > 0) updates.price = body.price;
  if (typeof body.description === "string") updates.description = body.description.trim();
  if (typeof body.emoji === "string" && body.emoji.trim()) updates.emoji = body.emoji.trim();
  if (typeof body.isVeg === "boolean") updates.isVeg = body.isVeg;
  if (typeof body.isAvailable === "boolean") updates.isAvailable = body.isAvailable;
  if (typeof body.isUpsell === "boolean") updates.isUpsell = body.isUpsell;
  if (typeof body.prepTimeMin === "number" && body.prepTimeMin > 0) {
    updates.prepTimeMin = Math.round(body.prepTimeMin);
  }

  try {
    const item = await prisma.qsrMenuItem.update({
      where: { id },
      data: updates,
    });
    return NextResponse.json({ item });
  } catch {
    const fb = getQsrFallbackState();
    const target = fb.menuItems.find((m) => m.id === id);
    if (!target) return NextResponse.json({ error: "Item not found" }, { status: 404 });
    Object.assign(target, updates);
    return NextResponse.json({ item: target });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Item id required" }, { status: 400 });

  try {
    await prisma.qsrMenuItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    const fb = getQsrFallbackState();
    const idx = fb.menuItems.findIndex((m) => m.id === id);
    if (idx === -1) return NextResponse.json({ error: "Item not found" }, { status: 404 });
    fb.menuItems.splice(idx, 1);
    return NextResponse.json({ ok: true });
  }
}
