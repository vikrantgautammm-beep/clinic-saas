export interface InvoiceLineItem {
  id: string;
  description: string;
  hsnSac: string;
  qty: number;
  unit: string;
  rate: number;
  gstRate: number;
}

export interface InvoiceProfileDTO {
  id: string;
  slug: string;
  businessName: string;
  tagline: string;
  gstin: string;
  pan: string;
  phone: string;
  email: string;
  address: string;
  stateName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  invoicePrefix: string;
  nextInvoiceNum: number;
  defaultNotes: string;
  accentColor: string;
}

export interface InvoiceDocumentDTO {
  id: string;
  profileId: string;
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
  itemsJson: string;
  subtotal: number;
  discount: number;
  taxAmount: number;
  totalAmount: number;
  status: string;
  template: string;
  notes: string;
  createdAt: string;
}

const g = globalThis as unknown as {
  __vikraftInvoiceFallback?: {
    profile: InvoiceProfileDTO;
    documents: InvoiceDocumentDTO[];
  };
};

export function getInvoiceFallbackState() {
  if (!g.__vikraftInvoiceFallback) {
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

    const profile: InvoiceProfileDTO = {
      id: "inv-profile-1",
      slug: "vikraft-invoice-demo",
      businessName: "VIKRAFT Digital Solutions",
      tagline: "Custom Software, Websites & AI Automation",
      gstin: "29AAACV1234F1Z5",
      pan: "AAACV1234F",
      phone: "+91 88189 80001",
      email: "billing@vikraft.in",
      address: "42, 100 Feet Road, Indiranagar, Bengaluru 560038",
      stateName: "Karnataka",
      bankName: "HDFC Bank",
      accountNumber: "50200048192011",
      ifscCode: "HDFC0000184",
      upiId: "vikraft@okhdfcbank",
      invoicePrefix: "VIK-",
      nextInvoiceNum: 104,
      defaultNotes: "Thank you for your business! Please quote invoice number during NEFT/UPI transfer.",
      accentColor: "#7C3AED",
    };

    const doc1Items: InvoiceLineItem[] = [
      {
        id: "li-1",
        description: "Clinic Management SaaS + WhatsApp AI Bot Setup",
        hsnSac: "998314",
        qty: 1,
        unit: "project",
        rate: 25000,
        gstRate: 18,
      },
      {
        id: "li-2",
        description: "Custom SEO Website & Domain Integration",
        hsnSac: "998313",
        qty: 1,
        unit: "project",
        rate: 10000,
        gstRate: 18,
      },
    ];

    const doc2Items: InvoiceLineItem[] = [
      {
        id: "li-3",
        description: "QSR Touch Kiosk + Kitchen KDS Software (Annual License)",
        hsnSac: "998314",
        qty: 2,
        unit: "kiosk",
        rate: 12000,
        gstRate: 18,
      },
    ];

    const documents: InvoiceDocumentDTO[] = [
      {
        id: "doc-103",
        profileId: profile.id,
        docType: "TAX_INVOICE",
        invoiceNumber: "VIK-103",
        issueDate: today,
        dueDate: due,
        clientName: "Aarogya Care Polyclinic",
        clientGstin: "29AABCA4412R1Z2",
        clientPhone: "+91 98110 44221",
        clientEmail: "care@aarogyaclinic.in",
        clientAddress: "MG Road, Indiranagar, Bengaluru",
        placeOfSupply: "Karnataka",
        taxMode: "CGST_SGST",
        itemsJson: JSON.stringify(doc1Items),
        subtotal: 35000,
        discount: 0,
        taxAmount: 6300,
        totalAmount: 41300,
        status: "PAID",
        template: "MODERN",
        notes: profile.defaultNotes,
        createdAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
      },
      {
        id: "doc-102",
        profileId: profile.id,
        docType: "TAX_INVOICE",
        invoiceNumber: "VIK-102",
        issueDate: today,
        dueDate: due,
        clientName: "BurgerCraft Express Pvt Ltd",
        clientGstin: "27AAFCB9921K1Z8",
        clientPhone: "+91 98200 11223",
        clientEmail: "accounts@burgercraft.in",
        clientAddress: "Bandra West, Mumbai, Maharashtra",
        placeOfSupply: "Maharashtra",
        taxMode: "IGST",
        itemsJson: JSON.stringify(doc2Items),
        subtotal: 24000,
        discount: 1000,
        taxAmount: 4140,
        totalAmount: 27140,
        status: "UNPAID",
        template: "CLASSIC",
        notes: profile.defaultNotes,
        createdAt: new Date(Date.now() - 86400_000).toISOString(),
      },
    ];

    g.__vikraftInvoiceFallback = { profile, documents };
  }
  return g.__vikraftInvoiceFallback;
}
