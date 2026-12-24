import React from "react";
import { InvoiceWorkspace } from "@/components/invoice/InvoiceWorkspace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIKRAFT Invoice Maker — Live GST Billing, Quotations & PDF Export",
  description:
    "Create GST Tax Invoices, Proforma Invoices, and Quotations with live A4 preview, CGST/SGST/IGST auto-split, WhatsApp sharing, and cloud history.",
  alternates: { canonical: "/invoice-app" },
};

export default function InvoiceAppPage() {
  return <InvoiceWorkspace />;
}
