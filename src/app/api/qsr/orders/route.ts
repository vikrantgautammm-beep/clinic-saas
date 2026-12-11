import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_QSR_SLUG, ensureQsrSeeded } from "@/lib/qsr-seed";
import { getQsrFallbackState, type QsrOrderItemDTO } from "@/lib/qsr-fallback";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureQsrSeeded();
    const store = await prisma.qsrStore.findUnique({ where: { slug: DEFAULT_QSR_SLUG } });
    if (!store) return NextResponse.json({ orders: [] });
    const orders = await prisma.qsrOrder.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ orders, nextTokenNumber: store.nextTokenNumber });
  } catch {
    const fb = getQsrFallbackState();
    return NextResponse.json({ orders: fb.orders, nextTokenNumber: fb.store.nextTokenNumber });
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0) {
    return NextResponse.json({ error: "Order must contain at least 1 item" }, { status: 400 });
  }

  const items: QsrOrderItemDTO[] = rawItems.map((it: Record<string, unknown>) => ({
    name: String(it.name || "Item"),
    qty: Math.max(1, Math.round(Number(it.qty) || 1)),
    price: Math.max(0, Number(it.price) || 0),
    isVeg: Boolean(it.isVeg ?? true),
  }));

  const channel = body.channel === "POS" ? "POS" : "KIOSK";
  const orderType = body.orderType === "TAKEAWAY" ? "TAKEAWAY" : "DINE_IN";
  const paymentMethod = ["UPI", "CASH", "CARD"].includes(String(body.paymentMethod))
    ? String(body.paymentMethod)
    : "UPI";
  const customerName =
    typeof body.customerName === "string" && body.customerName.trim()
      ? body.customerName.trim()
      : "Guest";
  const customerPhone =
    typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
  const discount = Math.max(0, Number(body.discount) || 0);

  try {
    await ensureQsrSeeded();
    const result = await prisma.$transaction(async (tx) => {
      const store = await tx.qsrStore.findUnique({ where: { slug: DEFAULT_QSR_SLUG } });
      if (!store) throw new Error("Store not found");

      const tokenNumber = store.nextTokenNumber;
      await tx.qsrStore.update({
        where: { id: store.id },
        data: { nextTokenNumber: tokenNumber + 1 },
      });

      const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
      const taxable = Math.max(0, subtotal - discount);
      const gstAmount = Math.round(taxable * (store.gstRate / 100) * 100) / 100;
      const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;
      const orderNumber = `QSR-${tokenNumber}-${Math.floor(100 + Math.random() * 900)}`;

      const order = await tx.qsrOrder.create({
        data: {
          storeId: store.id,
          tokenNumber,
          orderNumber,
          channel,
          orderType,
          customerName,
          customerPhone,
          itemsJson: JSON.stringify(items),
          subtotal,
          discount,
          gstAmount,
          totalAmount,
          paymentMethod,
          paymentStatus: "PAID",
          kitchenStatus: "PREPARING",
        },
      });

      return { order, nextTokenNumber: tokenNumber + 1 };
    });

    return NextResponse.json(result, { status: 201 });
  } catch {
    const fb = getQsrFallbackState();
    const tokenNumber = fb.store.nextTokenNumber;
    fb.store.nextTokenNumber += 1;

    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const taxable = Math.max(0, subtotal - discount);
    const gstAmount = Math.round(taxable * (fb.store.gstRate / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;

    const order = {
      id: `o-${Date.now()}`,
      storeId: fb.store.id,
      tokenNumber,
      orderNumber: `QSR-${tokenNumber}-${Math.floor(100 + Math.random() * 900)}`,
      channel,
      orderType,
      customerName,
      customerPhone,
      itemsJson: JSON.stringify(items),
      subtotal,
      discount,
      gstAmount,
      totalAmount,
      paymentMethod,
      paymentStatus: "PAID",
      kitchenStatus: "PREPARING",
      createdAt: new Date().toISOString(),
      readyAt: null,
      servedAt: null,
    };
    fb.orders.unshift(order);
    return NextResponse.json({ order, nextTokenNumber: fb.store.nextTokenNumber }, { status: 201 });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  const kitchenStatus = String(body.kitchenStatus || "");
  if (!id || !["PREPARING", "READY", "SERVED", "CANCELLED"].includes(kitchenStatus)) {
    return NextResponse.json({ error: "Valid order id and kitchenStatus required" }, { status: 400 });
  }

  const now = new Date();
  const data: Record<string, unknown> = { kitchenStatus };
  if (kitchenStatus === "READY") data.readyAt = now;
  if (kitchenStatus === "SERVED") data.servedAt = now;

  try {
    const order = await prisma.qsrOrder.update({
      where: { id },
      data,
    });
    return NextResponse.json({ order });
  } catch {
    const fb = getQsrFallbackState();
    const target = fb.orders.find((o) => o.id === id);
    if (!target) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    target.kitchenStatus = kitchenStatus;
    if (kitchenStatus === "READY") target.readyAt = now.toISOString();
    if (kitchenStatus === "SERVED") target.servedAt = now.toISOString();
    return NextResponse.json({ order: target });
  }
}
