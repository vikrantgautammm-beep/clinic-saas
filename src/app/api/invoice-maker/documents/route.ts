import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_INVOICE_SLUG, ensureInvoiceMakerSeeded } from "@/lib/invoice-seed";
import { getInvoiceFallbackState, type InvoiceLineItem } from "@/lib/invoice-fallback";

export const dynamic = "force-dynamic";

function computeTotals(items: InvoiceLineItem[], discount: number, taxMode: string) {
  const subtotal = items.reduce((s, it) => s + Math.max(0, it.qty) * Math.max(0, it.rate), 0);
  const safeDiscount = Math.min(subtotal, Math.max(0, discount));
  const discountRatio = subtotal > 0 ? (subtotal - safeDiscount) / subtotal : 1;

  let taxAmount = 0;
  if (taxMode !== "NONE") {
    for (const it of items) {
      const lineBase = Math.max(0, it.qty) * Math.max(0, it.rate) * discountRatio;
      taxAmount += lineBase * (Math.max(0, it.gstRate) / 100);
    }
  }
  taxAmount = Math.round(taxAmount * 100) / 100;
  const totalAmount = Math.round((subtotal - safeDiscount + taxAmount) * 100) / 100;
  return { subtotal, discount: safeDiscount, taxAmount, totalAmount };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const clientName = typeof body.clientName === "string" ? body.clientName.trim() : "";
  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!clientName || rawItems.length === 0) {
    return NextResponse.json({ error: "Client name and at least 1 line item required" }, { status: 400 });
  }

  const items: InvoiceLineItem[] = rawItems.map((it: Record<string, unknown>, idx: number) => ({
    id: String(it.id || `item-${idx + 1}`),
    description: String(it.description || "Item"),
    hsnSac: String(it.hsnSac || ""),
    qty: Math.max(0.01, Number(it.qty) || 1),
    unit: String(it.unit || "pcs"),
    rate: Math.max(0, Number(it.rate) || 0),
    gstRate: Math.max(0, Number(it.gstRate) ?? 18),
  }));

  const taxMode = ["CGST_SGST", "IGST", "NONE"].includes(String(body.taxMode))
    ? String(body.taxMode)
    : "CGST_SGST";
  const docType = ["TAX_INVOICE", "PROFORMA", "QUOTATION", "RECEIPT"].includes(String(body.docType))
    ? String(body.docType)
    : "TAX_INVOICE";
  const template = ["MODERN", "CLASSIC", "MINIMAL"].includes(String(body.template))
    ? String(body.template)
    : "MODERN";
  const status = ["PAID", "UNPAID", "DRAFT"].includes(String(body.status))
    ? String(body.status)
    : "UNPAID";

  const totals = computeTotals(items, Number(body.discount) || 0, taxMode);
  const issueDate =
    typeof body.issueDate === "string" && body.issueDate
      ? body.issueDate
      : new Date().toISOString().slice(0, 10);
  const dueDate =
    typeof body.dueDate === "string"
      ? body.dueDate
      : new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

  try {
    await ensureInvoiceMakerSeeded();
    const result = await prisma.$transaction(async (tx) => {
      const profile = await tx.invoiceMakerProfile.findUnique({
        where: { slug: DEFAULT_INVOICE_SLUG },
      });
      if (!profile) throw new Error("Profile not found");

      const num = profile.nextInvoiceNum;
      const customNum =
        typeof body.invoiceNumber === "string" && body.invoiceNumber.trim()
          ? body.invoiceNumber.trim()
          : `${profile.invoicePrefix}${num}`;

      await tx.invoiceMakerProfile.update({
        where: { id: profile.id },
        data: { nextInvoiceNum: num + 1 },
      });

      const doc = await tx.invoiceMakerDocument.create({
        data: {
          profileId: profile.id,
          docType,
          invoiceNumber: customNum,
          issueDate,
          dueDate,
          clientName,
          clientGstin: String(body.clientGstin || "").trim(),
          clientPhone: String(body.clientPhone || "").trim(),
          clientEmail: String(body.clientEmail || "").trim(),
          clientAddress: String(body.clientAddress || "").trim(),
          placeOfSupply: String(body.placeOfSupply || profile.stateName).trim(),
          taxMode,
          itemsJson: JSON.stringify(items),
          subtotal: totals.subtotal,
          discount: totals.discount,
          taxAmount: totals.taxAmount,
          totalAmount: totals.totalAmount,
          status,
          template,
          notes: String(body.notes ?? profile.defaultNotes).trim(),
        },
      });
      return { document: doc, nextInvoiceNum: num + 1 };
    });

    return NextResponse.json(result, { status: 201 });
  } catch {
    const fb = getInvoiceFallbackState();
    const num = fb.profile.nextInvoiceNum;
    fb.profile.nextInvoiceNum += 1;
    const invoiceNumber =
      typeof body.invoiceNumber === "string" && body.invoiceNumber.trim()
        ? body.invoiceNumber.trim()
        : `${fb.profile.invoicePrefix}${num}`;

    const doc = {
      id: `doc-${Date.now()}`,
      profileId: fb.profile.id,
      docType,
      invoiceNumber,
      issueDate,
      dueDate,
      clientName,
      clientGstin: String(body.clientGstin || "").trim(),
      clientPhone: String(body.clientPhone || "").trim(),
      clientEmail: String(body.clientEmail || "").trim(),
      clientAddress: String(body.clientAddress || "").trim(),
      placeOfSupply: String(body.placeOfSupply || fb.profile.stateName).trim(),
      taxMode,
      itemsJson: JSON.stringify(items),
      subtotal: totals.subtotal,
      discount: totals.discount,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      status,
      template,
      notes: String(body.notes ?? fb.profile.defaultNotes).trim(),
      createdAt: new Date().toISOString(),
    };
    fb.documents.unshift(doc);
    return NextResponse.json({ document: doc, nextInvoiceNum: fb.profile.nextInvoiceNum }, { status: 201 });
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Document id required" }, { status: 400 });

  const updates: Record<string, unknown> = {};
  if (typeof body.status === "string" && ["PAID", "UNPAID", "DRAFT"].includes(body.status)) {
    updates.status = body.status;
  }

  try {
    const document = await prisma.invoiceMakerDocument.update({
      where: { id },
      data: updates,
    });
    return NextResponse.json({ document });
  } catch {
    const fb = getInvoiceFallbackState();
    const target = fb.documents.find((d) => d.id === id);
    if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });
    Object.assign(target, updates);
    return NextResponse.json({ document: target });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Document id required" }, { status: 400 });

  try {
    await prisma.invoiceMakerDocument.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    const fb = getInvoiceFallbackState();
    const idx = fb.documents.findIndex((d) => d.id === id);
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 });
    fb.documents.splice(idx, 1);
    return NextResponse.json({ ok: true });
  }
}
