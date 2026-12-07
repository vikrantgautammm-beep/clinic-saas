import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateInvoiceNumber } from "@/lib/utils";
import { requireClinicAccess } from "@/lib/auth";

interface InvoiceItem {
  name: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const body = await request.json();

    if (!body.patientId || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "patientId and at least one line item are required" },
        { status: 400 }
      );
    }

    const items: InvoiceItem[] = body.items.map((item: Partial<InvoiceItem>) => {
      const qty = Math.max(1, Number(item.qty ?? 1));
      const unitPrice = Math.max(0, Number(item.unitPrice ?? 0));
      return {
        name: String(item.name || "Service"),
        qty,
        unitPrice,
        total: qty * unitPrice,
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.total, 0);
    const discount = Math.max(0, Number(body.discount ?? 0));
    const taxRate = Math.max(0, Number(body.taxRate ?? 0));
    const taxable = Math.max(0, subtotal - discount);
    const taxAmount = Math.round(((taxable * taxRate) / 100) * 100) / 100;
    const totalAmount = Math.round((taxable + taxAmount) * 100) / 100;
    const status = body.status === "PAID" ? "PAID" : "PENDING";

    const invoice = await prisma.invoice.create({
      data: {
        clinicId,
        patientId: body.patientId,
        appointmentId: body.appointmentId || null,
        invoiceNumber: generateInvoiceNumber("CF"),
        itemsJson: JSON.stringify(items),
        subtotal,
        discount,
        taxRate,
        taxAmount,
        totalAmount,
        status,
        paymentMethod: body.paymentMethod || "UPI",
        notes: body.notes || "",
        sentOnWhatsapp: Boolean(body.sentOnWhatsapp),
        paidAt: status === "PAID" ? new Date() : null,
      },
      include: {
        patient: true,
      },
    });

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error("POST /api/clinics/[id]/invoices error:", error);
    return NextResponse.json({ error: "Failed to create invoice" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ error: "Invoice id required" }, { status: 400 });
    }

    const existing = await prisma.invoice.findFirst({
      where: { id: body.id, clinicId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.status !== undefined) {
      data.status = body.status;
      data.paidAt = body.status === "PAID" ? new Date() : null;
    }
    if (body.paymentMethod !== undefined) data.paymentMethod = body.paymentMethod;
    if (body.sentOnWhatsapp !== undefined) data.sentOnWhatsapp = Boolean(body.sentOnWhatsapp);

    const invoice = await prisma.invoice.update({
      where: { id: body.id },
      data,
      include: { patient: true },
    });

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error("PATCH /api/clinics/[id]/invoices error:", error);
    return NextResponse.json({ error: "Failed to update invoice" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: clinicId } = await context.params;
    const auth = await requireClinicAccess(clinicId);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const invoiceId = searchParams.get("invoiceId");
    if (!invoiceId) {
      return NextResponse.json({ error: "invoiceId required" }, { status: 400 });
    }
    const deleted = await prisma.invoice.deleteMany({
      where: { id: invoiceId, clinicId },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/clinics/[id]/invoices error:", error);
    return NextResponse.json({ error: "Failed to delete invoice" }, { status: 500 });
  }
}
