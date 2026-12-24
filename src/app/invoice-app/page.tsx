import React from "react";
import { InvoiceWorkspace } from "@/components/invoice/InvoiceWorkspace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT Invoice Maker — Creator & Business GST Billing + UPI QR",
  description:
    "Create Influencer Brand Collab Invoices, GST Tax Invoices, and Quotations with live A4 preview, scannable UPI QR, WhatsApp sharing, and cloud history.",
  alternates: { canonical: "/invoice-app" },
};

export default async function InvoiceAppPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const params = await searchParams;
  return <InvoiceWorkspace initialPreset={params.preset} />;
}
