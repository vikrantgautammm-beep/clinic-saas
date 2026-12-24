import type {
  InvoiceDocumentDTO,
  InvoiceLineItem,
  InvoiceProfileDTO,
} from "@/lib/invoice-fallback";

export type InvoiceProfile = InvoiceProfileDTO;
export type InvoiceDocument = InvoiceDocumentDTO;
export type { InvoiceLineItem };

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parseLineItems(itemsJson: string): InvoiceLineItem[] {
  try {
    const parsed = JSON.parse(itemsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function buildUpiPayUri(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  invoiceNumber: string;
}): string {
  const pa = params.upiId.trim();
  if (!pa) return "";
  const pn = encodeURIComponent(params.payeeName.trim() || "VIKRAFT");
  const am = Math.max(1, Number(params.amount.toFixed(2)));
  const tn = encodeURIComponent(`Invoice ${params.invoiceNumber}`);
  return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

export function getUpiQrImageUrl(upiUri: string): string {
  if (!upiUri) return "";
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=6&data=${encodeURIComponent(upiUri)}`;
}

export interface CreatorPreset {
  id: string;
  badge: string;
  label: string;
  docType: string;
  taxMode: string;
  clientName: string;
  notes: string;
  items: InvoiceLineItem[];
}

export const INVOICE_PRESETS: CreatorPreset[] = [
  {
    id: "reel-collab",
    badge: "🎬 Influencer",
    label: "Instagram Reel + Story Collab",
    docType: "TAX_INVOICE",
    taxMode: "NONE",
    clientName: "GlowUp Skincare India",
    notes: "50% Advance prior to shoot, 50% within 7 days of Reel going live. Includes 30-day organic usage rights.",
    items: [
      {
        id: "p-reel-1",
        description: "1x Instagram Sponsored Reel (30-45 sec) + Collab Tag",
        hsnSac: "998361",
        qty: 1,
        unit: "reel",
        rate: 25000,
        gstRate: 0,
      },
      {
        id: "p-reel-2",
        description: "2x Story Frames with Brand Link Sticker",
        hsnSac: "998361",
        qty: 2,
        unit: "story",
        rate: 4000,
        gstRate: 0,
      },
    ],
  },
  {
    id: "yt-integration",
    badge: "📺 YouTuber",
    label: "YouTube Dedicated Integration",
    docType: "TAX_INVOICE",
    taxMode: "CGST_SGST",
    clientName: "FinTech App Pvt Ltd",
    notes: "Includes 60-sec mid-roll integration + pinned description link. TDS u/s 194J applicable if applicable.",
    items: [
      {
        id: "p-yt-1",
        description: "60-Second YouTube Video Integration + Script Approval",
        hsnSac: "998361",
        qty: 1,
        unit: "video",
        rate: 45000,
        gstRate: 18,
      },
      {
        id: "p-yt-2",
        description: "YouTube Shorts Cross-Post + Pinned Comment",
        hsnSac: "998361",
        qty: 1,
        unit: "short",
        rate: 10000,
        gstRate: 18,
      },
    ],
  },
  {
    id: "ugc-pack",
    badge: "🎙️ UGC Creator",
    label: "UGC Ad Bundle + Whitelisting",
    docType: "QUOTATION",
    taxMode: "NONE",
    clientName: "D2C Coffee Brand",
    notes: "Raw 4K vertical footage delivered via Google Drive within 5 working days. 90-day paid ad rights included.",
    items: [
      {
        id: "p-ugc-1",
        description: "3x High-Converting UGC Ad Videos (3 Hooks each)",
        hsnSac: "998361",
        qty: 3,
        unit: "video",
        rate: 6000,
        gstRate: 0,
      },
      {
        id: "p-ugc-2",
        description: "Paid Media Whitelisting Rights (90 Days)",
        hsnSac: "998361",
        qty: 1,
        unit: "license",
        rate: 7000,
        gstRate: 0,
      },
    ],
  },
  {
    id: "agency-saas",
    badge: "💻 Business / Agency",
    label: "Website & SaaS Milestone",
    docType: "TAX_INVOICE",
    taxMode: "CGST_SGST",
    clientName: "Sharma Enterprises",
    notes: "Thank you for your business! Please quote invoice number during NEFT/UPI transfer.",
    items: [
      {
        id: "p-ag-1",
        description: "Custom Website + WhatsApp Automation Setup",
        hsnSac: "998314",
        qty: 1,
        unit: "project",
        rate: 25000,
        gstRate: 18,
      },
    ],
  },
];

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + " Hundred" : ""}${h && rem ? " " : ""}${rem ? twoDigits(rem) : ""}`;
}

export function numberToIndianWords(amount: number): string {
  const num = Math.round(Math.max(0, amount));
  if (num === 0) return "Rupees Zero Only";

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const rest = num % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));

  return `Rupees ${parts.join(" ")} Only`;
}

export function docTypeLabel(docType: string): string {
  switch (docType) {
    case "PROFORMA":
      return "PROFORMA INVOICE";
    case "QUOTATION":
      return "QUOTATION / ESTIMATE";
    case "RECEIPT":
      return "PAYMENT RECEIPT";
    default:
      return "TAX INVOICE";
  }
}

export function printA4Invoice(profile: InvoiceProfile, doc: {
  docType: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientGstin: string;
  clientPhone: string;
  clientEmail: string;
  clientAddress: string;
  placeOfSupply: string;
  taxMode: string;
  items: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  notes: string;
}) {
  if (typeof window === "undefined") return;
  const w = window.open("", "_blank", "width=900,height=1050");
  if (!w) return;

  const accent = profile.accentColor || "#7C3AED";
  const upiUri = buildUpiPayUri({
    upiId: profile.upiId,
    payeeName: profile.businessName,
    amount: doc.totalAmount,
    invoiceNumber: doc.invoiceNumber,
  });
  const qrUrl = getUpiQrImageUrl(upiUri);

  const rows = doc.items
    .map((it, idx) => {
      const base = it.qty * it.rate;
      const gst = doc.taxMode === "NONE" ? 0 : (base * it.gstRate) / 100;
      const lineTotal = base + gst;
      return `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">${idx + 1}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;font-weight:600;">${it.description}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">${it.hsnSac || "-"}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${it.qty} ${it.unit}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">₹${it.rate.toLocaleString("en-IN")}</td>
        ${doc.taxMode !== "NONE" ? `<td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${it.gstRate}%</td>` : ""}
        <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700;">₹${lineTotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
      </tr>`;
    })
    .join("");

  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${doc.invoiceNumber} - ${profile.businessName}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111827; margin: 0; padding: 24px; font-size: 12px; line-height: 1.5; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid ${accent}; padding-bottom: 16px; margin-bottom: 18px; }
    .badge { display: inline-block; background: ${accent}; color: #fff; padding: 4px 12px; border-radius: 6px; font-weight: 800; font-size: 11px; letter-spacing: 0.08em; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 18px; }
    .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th { background: #111827; color: #fff; padding: 9px 8px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    .totals { width: 300px; margin-left: auto; margin-top: 16px; }
    .totals td { padding: 5px 0; }
    .grand { font-size: 16px; font-weight: 900; color: ${accent}; border-top: 2px solid #111827; padding-top: 8px !important; }
    .footer { margin-top: 24px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px dashed #d1d5db; padding-top: 16px; gap: 16px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div style="font-size:20px;font-weight:900;color:#111827;">${profile.businessName}</div>
      <div style="color:#4b5563;">${profile.tagline}</div>
      <div style="margin-top:4px;color:#374151;">${profile.address}</div>
      <div style="color:#374151;">Ph: ${profile.phone} • ${profile.email}</div>
      ${doc.taxMode !== "NONE" && profile.gstin ? `<div style="font-weight:700;margin-top:2px;">GSTIN: ${profile.gstin}${profile.pan ? ` • PAN: ${profile.pan}` : ""}</div>` : profile.pan ? `<div style="font-weight:700;margin-top:2px;">PAN: ${profile.pan}</div>` : ""}
    </div>
    <div style="text-align:right;">
      <span class="badge">${doc.taxMode === "NONE" && doc.docType === "TAX_INVOICE" ? "INVOICE" : docTypeLabel(doc.docType)}</span>
      <div style="font-size:18px;font-weight:900;margin-top:8px;">${doc.invoiceNumber}</div>
      <div>Issue Date: <strong>${doc.issueDate}</strong></div>
      ${doc.dueDate ? `<div>Due Date: <strong>${doc.dueDate}</strong></div>` : ""}
      <div style="margin-top:4px;font-weight:800;color:${doc.status === "PAID" ? "#059669" : "#d97706"};">STATUS: ${doc.status}</div>
    </div>
  </div>

  <div class="grid2">
    <div class="box">
      <div style="font-size:10px;font-weight:800;color:#6b7280;text-transform:uppercase;">Billed To</div>
      <div style="font-size:14px;font-weight:800;margin-top:3px;">${doc.clientName}</div>
      ${doc.clientAddress ? `<div>${doc.clientAddress}</div>` : ""}
      ${doc.clientPhone ? `<div>Ph: ${doc.clientPhone}</div>` : ""}
      ${doc.clientEmail ? `<div>${doc.clientEmail}</div>` : ""}
      ${doc.clientGstin ? `<div style="font-weight:700;margin-top:2px;">Client GSTIN: ${doc.clientGstin}</div>` : ""}
    </div>
    <div class="box">
      <div style="font-size:10px;font-weight:800;color:#6b7280;text-transform:uppercase;">Tax &amp; Supply Details</div>
      <div style="margin-top:4px;">Place of Supply: <strong>${doc.placeOfSupply}</strong></div>
      <div>Tax Mode: <strong>${doc.taxMode === "CGST_SGST" ? "Intra-State (CGST + SGST)" : doc.taxMode === "IGST" ? "Inter-State (IGST)" : "Non-GST / Individual"}</strong></div>
      ${profile.upiId ? `<div style="margin-top:4px;">UPI ID: <strong>${profile.upiId}</strong></div>` : ""}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Item / Deliverable Description</th>
        <th style="text-align:center;">HSN/SAC</th>
        <th style="text-align:right;">Qty</th>
        <th style="text-align:right;">Rate</th>
        ${doc.taxMode !== "NONE" ? `<th style="text-align:right;">GST</th>` : ""}
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <table class="totals">
    <tr><td>Subtotal</td><td style="text-align:right;">₹${doc.subtotal.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>
    ${doc.discount > 0 ? `<tr><td>Discount</td><td style="text-align:right;">-₹${doc.discount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>` : ""}
    ${
      doc.taxMode === "CGST_SGST"
        ? `<tr><td>CGST</td><td style="text-align:right;">₹${(doc.taxAmount / 2).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>
           <tr><td>SGST</td><td style="text-align:right;">₹${(doc.taxAmount / 2).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>`
        : doc.taxMode === "IGST"
          ? `<tr><td>IGST</td><td style="text-align:right;">₹${doc.taxAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>`
          : ""
    }
    <tr><td class="grand">Grand Total</td><td class="grand" style="text-align:right;">₹${doc.totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td></tr>
  </table>

  <div style="margin-top:10px;font-size:11px;color:#374151;">
    <strong>Amount in Words:</strong> ${numberToIndianWords(doc.totalAmount)}
  </div>

  <div class="footer">
    <div style="display:flex;align-items:center;gap:14px;max-width:66%;">
      ${qrUrl && doc.status !== "PAID" ? `<div style="text-align:center;border:1px solid #e5e7eb;border-radius:8px;padding:6px;background:#fff;"><img src="${qrUrl}" width="84" height="84" alt="UPI QR" /><div style="font-size:9px;font-weight:800;margin-top:2px;">SCAN TO PAY</div></div>` : ""}
      <div>
        ${profile.bankName ? `<div><strong>Bank:</strong> ${profile.bankName} • A/C: ${profile.accountNumber} • IFSC: ${profile.ifscCode}</div>` : ""}
        ${doc.notes ? `<div style="margin-top:6px;color:#4b5563;"><strong>Notes:</strong> ${doc.notes}</div>` : ""}
      </div>
    </div>
    <div style="text-align:right;">
      <div style="font-weight:800;">For ${profile.businessName}</div>
      <div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:4px;font-size:11px;">Authorized Signatory</div>
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  w.document.close();
}
