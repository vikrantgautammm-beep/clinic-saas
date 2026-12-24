"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Copy,
  MessageCircle,
  Plus,
  Printer,
  QrCode,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  buildUpiPayUri,
  docTypeLabel,
  formatInr,
  getUpiQrImageUrl,
  INVOICE_PRESETS,
  numberToIndianWords,
  printA4Invoice,
  type CreatorPreset,
  type InvoiceDocument,
  type InvoiceLineItem,
  type InvoiceProfile,
} from "./InvoiceTypes";

interface Props {
  profile: InvoiceProfile;
  initialDraft?: InvoiceDocument | null;
  initialPreset?: string;
  onSaved: (doc: InvoiceDocument) => void;
}

export function InvoiceBuilder({ profile, initialDraft, initialPreset, onSaved }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);

  const defaultPreset =
    !initialDraft && initialPreset === "influencer" ? INVOICE_PRESETS[0] : null;

  const [docType, setDocType] = useState(
    initialDraft?.docType || defaultPreset?.docType || "TAX_INVOICE"
  );
  const [template, setTemplate] = useState(initialDraft?.template || "MODERN");
  const [taxMode, setTaxMode] = useState(
    initialDraft?.taxMode || defaultPreset?.taxMode || "CGST_SGST"
  );
  const [status, setStatus] = useState(initialDraft?.status || "UNPAID");
  const [invoiceNumber, setInvoiceNumber] = useState(
    `${profile.invoicePrefix}${profile.nextInvoiceNum}`
  );
  const [issueDate, setIssueDate] = useState(initialDraft?.issueDate || today);
  const [dueDate, setDueDate] = useState(initialDraft?.dueDate || nextWeek);

  const [clientName, setClientName] = useState(
    initialDraft?.clientName || defaultPreset?.clientName || "Sharma Enterprises"
  );
  const [clientGstin, setClientGstin] = useState(
    initialDraft?.clientGstin || (defaultPreset ? "" : "29AABCS1234R1Z5")
  );
  const [clientPhone, setClientPhone] = useState(initialDraft?.clientPhone || "+91 98110 22334");
  const [clientEmail, setClientEmail] = useState(initialDraft?.clientEmail || "");
  const [clientAddress, setClientAddress] = useState(
    initialDraft?.clientAddress || "Koramangala, Bengaluru"
  );
  const [placeOfSupply, setPlaceOfSupply] = useState(
    initialDraft?.placeOfSupply || profile.stateName || "Karnataka"
  );
  const [discount, setDiscount] = useState(String(initialDraft?.discount || 0));
  const [notes, setNotes] = useState(
    initialDraft?.notes || defaultPreset?.notes || profile.defaultNotes
  );

  const [items, setItems] = useState<InvoiceLineItem[]>(() => {
    if (initialDraft?.itemsJson) {
      try {
        const parsed = JSON.parse(initialDraft.itemsJson);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // fallback below
      }
    }
    if (defaultPreset) return defaultPreset.items;
    return [
      {
        id: "li-1",
        description: "Website & SaaS Development",
        hsnSac: "998314",
        qty: 1,
        unit: "project",
        rate: 15000,
        gstRate: 18,
      },
    ];
  });

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const totals = useMemo(() => {
    const subtotal = items.reduce((s, it) => s + Math.max(0, it.qty) * Math.max(0, it.rate), 0);
    const disc = Math.min(subtotal, Math.max(0, Number(discount) || 0));
    const ratio = subtotal > 0 ? (subtotal - disc) / subtotal : 1;
    let taxAmount = 0;
    if (taxMode !== "NONE") {
      for (const it of items) {
        taxAmount += Math.max(0, it.qty) * Math.max(0, it.rate) * ratio * (it.gstRate / 100);
      }
    }
    taxAmount = Math.round(taxAmount * 100) / 100;
    const totalAmount = Math.round((subtotal - disc + taxAmount) * 100) / 100;
    return { subtotal, discount: disc, taxAmount, totalAmount };
  }, [items, discount, taxMode]);

  const upiUri = useMemo(
    () =>
      buildUpiPayUri({
        upiId: profile.upiId,
        payeeName: profile.businessName,
        amount: totals.totalAmount,
        invoiceNumber,
      }),
    [profile.upiId, profile.businessName, totals.totalAmount, invoiceNumber]
  );
  const qrUrl = useMemo(() => getUpiQrImageUrl(upiUri), [upiUri]);

  const applyPreset = (preset: CreatorPreset) => {
    setDocType(preset.docType);
    setTaxMode(preset.taxMode);
    setClientName(preset.clientName);
    setClientGstin(preset.taxMode === "NONE" ? "" : clientGstin);
    setNotes(preset.notes);
    setItems(preset.items.map((it) => ({ ...it, id: `${it.id}-${Date.now()}` })));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}`,
        description: "",
        hsnSac: taxMode === "NONE" ? "998361" : "998314",
        qty: 1,
        unit: "pcs",
        rate: 1000,
        gstRate: taxMode === "NONE" ? 0 : 18,
      },
    ]);
  };

  const updateItem = (id: string, patch: Partial<InvoiceLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const handleSave = async () => {
    if (!clientName.trim() || items.length === 0 || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/invoice-maker/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docType,
          template,
          taxMode,
          status,
          invoiceNumber,
          issueDate,
          dueDate,
          clientName,
          clientGstin,
          clientPhone,
          clientEmail,
          clientAddress,
          placeOfSupply,
          discount: totals.discount,
          notes,
          items,
        }),
      });
      const data = await res.json();
      if (res.ok && data.document) {
        onSaved(data.document);
        setInvoiceNumber(`${profile.invoicePrefix}${data.nextInvoiceNum || profile.nextInvoiceNum + 1}`);
        setSavedBanner(`Saved ${data.document.invoiceNumber} to Cloud!`);
        setTimeout(() => setSavedBanner(""), 3500);
      }
    } finally {
      setSaving(false);
    }
  };

  const copyPaymentLink = async () => {
    if (!upiUri) return;
    await navigator.clipboard.writeText(upiUri).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const shareWhatsApp = () => {
    const cleanPhone = clientPhone.replace(/\D/g, "");
    const msg = `Hi ${clientName},\n\nHere is your ${docTypeLabel(docType)} *${invoiceNumber}* from *${profile.businessName}*.\n\n• Amount: *${formatInr(totals.totalAmount)}*\n• Due Date: ${dueDate || issueDate}\n• Status: ${status}${profile.upiId ? `\n• Pay via UPI ID: ${profile.upiId}` : ""}\n\nThank you!`;
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handlePrint = () => {
    printA4Invoice(profile, {
      docType,
      invoiceNumber,
      issueDate,
      dueDate,
      clientName,
      clientGstin,
      clientPhone,
      clientEmail,
      clientAddress,
      placeOfSupply,
      taxMode,
      items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      status,
      notes,
    });
  };

  return (
    <div className="space-y-4">
      {/* 1-Click Creator & Business Presets Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-3.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-violet-300">
          <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
          Quick Fill Presets:
        </span>
        <div className="flex flex-wrap gap-2">
          {INVOICE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-[#7C3AED] hover:text-white"
            >
              {p.badge} • {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Invoice Editor */}
        <div className="space-y-4 rounded-3xl border border-[#2A2D3A] bg-[#141620] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A2D3A] pb-3">
            <h2 className="text-base font-black text-white">Invoice Details</h2>
            {savedBanner && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {savedBanner}
              </span>
            )}
          </div>

          {/* Top Selectors */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              >
                <option value="TAX_INVOICE">Tax Invoice / Brand Bill</option>
                <option value="PROFORMA">Proforma (Advance)</option>
                <option value="QUOTATION">Quotation / Rate Card</option>
                <option value="RECEIPT">Payment Receipt</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Tax / Creator Mode</label>
              <select
                value={taxMode}
                onChange={(e) => setTaxMode(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              >
                <option value="NONE">No GST (Creator / Individual)</option>
                <option value="CGST_SGST">CGST + SGST (Intra-State)</option>
                <option value="IGST">IGST (Inter-State)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Template Style</label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              >
                <option value="MODERN">Modern VIKRAFT</option>
                <option value="CLASSIC">Classic Corporate</option>
                <option value="MINIMAL">Minimal Clean</option>
              </select>
            </div>
          </div>

          {/* Invoice Number + Dates + Status */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Invoice #</label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 font-mono text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Issue Date</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs font-bold text-white"
              >
                <option value="UNPAID">UNPAID</option>
                <option value="PAID">PAID</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>
          </div>

          {/* Client / Brand Details */}
          <div className="rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4">
            <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-400">
              Billed To (Brand / Agency / Client)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Brand or Client Name *"
                className="rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={clientGstin}
                onChange={(e) => setClientGstin(e.target.value)}
                placeholder="Client GSTIN (optional)"
                className="rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs text-white"
              />
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Brand POC WhatsApp / Phone"
                className="rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={placeOfSupply}
                onChange={(e) => setPlaceOfSupply(e.target.value)}
                placeholder="Place of Supply (State)"
                className="rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                placeholder="Client Billing Address"
                className="sm:col-span-2 rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-zinc-400">
                Deliverables / Line Items ({items.length})
              </p>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#6D28D9]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </button>
            </div>

            <div className="space-y-2">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="grid gap-2 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    value={it.description}
                    onChange={(e) => updateItem(it.id, { description: e.target.value })}
                    placeholder="Deliverable or service description"
                    className="sm:col-span-4 rounded-lg border border-[#2A2D3A] bg-[#141620] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={it.hsnSac}
                    onChange={(e) => updateItem(it.id, { hsnSac: e.target.value })}
                    placeholder="HSN/SAC"
                    className="sm:col-span-2 rounded-lg border border-[#2A2D3A] bg-[#141620] px-2 py-1.5 text-xs text-white"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={it.qty}
                    onChange={(e) => updateItem(it.id, { qty: Number(e.target.value) || 0 })}
                    placeholder="Qty"
                    className="sm:col-span-1 rounded-lg border border-[#2A2D3A] bg-[#141620] px-2 py-1.5 text-xs text-white"
                  />
                  <input
                    type="number"
                    min="0"
                    value={it.rate}
                    onChange={(e) => updateItem(it.id, { rate: Number(e.target.value) || 0 })}
                    placeholder="Rate"
                    className="sm:col-span-2 rounded-lg border border-[#2A2D3A] bg-[#141620] px-2.5 py-1.5 text-xs text-white"
                  />
                  <select
                    value={it.gstRate}
                    disabled={taxMode === "NONE"}
                    onChange={(e) => updateItem(it.id, { gstRate: Number(e.target.value) })}
                    className="sm:col-span-2 rounded-lg border border-[#2A2D3A] bg-[#141620] px-2 py-1.5 text-xs text-white disabled:opacity-40"
                  >
                    {[0, 5, 12, 18, 28].map((r) => (
                      <option key={r} value={r}>
                        {r}% GST
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeItem(it.id)}
                    className="sm:col-span-1 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-white/5 hover:text-rose-400"
                    title="Remove row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Discount, Quick TDS/Advance Chips & Notes */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setNotes(
                    "50% Advance prior to shoot, 50% upon final deliverable upload. Includes 30-day organic usage rights."
                  )
                }
                className="rounded-lg border border-[#2A2D3A] bg-[#0B0C12] px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:border-[#FF7A3D]"
              >
                + 50% Advance Deal Terms
              </button>
              <button
                type="button"
                onClick={() =>
                  setNotes((prev) =>
                    prev.includes("194J")
                      ? prev
                      : `${prev} TDS @ 10% u/s 194J applicable if total exceeds ₹30,000.`
                  )
                }
                className="rounded-lg border border-[#2A2D3A] bg-[#0B0C12] px-2.5 py-1 text-[11px] font-bold text-zinc-300 hover:border-[#7C3AED]"
              >
                + Add 10% TDS (194J) Note
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs font-bold text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold text-zinc-400">
                  Notes / Collab &amp; Payment Terms
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              disabled={saving || !clientName.trim()}
              onClick={handleSave}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Invoice"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#6D28D9]"
            >
              <Printer className="h-4 w-4" />
              PDF / Print
            </button>
            {upiUri && (
              <button
                type="button"
                onClick={copyPaymentLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#1C1F2E] px-4 py-3 text-xs font-bold text-white hover:border-[#FF7A3D]"
              >
                <Copy className="h-3.5 w-3.5 text-[#FF7A3D]" />
                {copiedUpi ? "UPI Copied!" : "UPI Pay Link"}
              </button>
            )}
            <button
              type="button"
              onClick={shareWhatsApp}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#1C1F2E] px-4 py-3 text-xs font-bold text-white hover:border-emerald-500/50"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              WhatsApp
            </button>
          </div>
        </div>

        {/* Right: Live A4 WYSIWYG Preview */}
        <div className="rounded-3xl border border-[#2A2D3A] bg-white p-6 text-zinc-900 shadow-2xl">
          {/* Header */}
          <div
            className="flex flex-wrap items-start justify-between gap-4 border-b-4 pb-4"
            style={{
              borderColor:
                template === "CLASSIC"
                  ? "#111827"
                  : template === "MINIMAL"
                    ? "#d4d4d8"
                    : profile.accentColor || "#7C3AED",
            }}
          >
            <div>
              <h3 className="text-lg font-black text-zinc-900">{profile.businessName}</h3>
              <p className="text-[11px] text-zinc-500">{profile.tagline}</p>
              <p className="mt-1 text-[11px] text-zinc-600">{profile.address}</p>
              <p className="text-[11px] text-zinc-600">
                {profile.phone} • {profile.email}
              </p>
              {taxMode !== "NONE" && profile.gstin ? (
                <p className="mt-0.5 text-[11px] font-bold text-zinc-800">
                  GSTIN: {profile.gstin} {profile.pan ? `• PAN: ${profile.pan}` : ""}
                </p>
              ) : (
                profile.pan && (
                  <p className="mt-0.5 text-[11px] font-bold text-zinc-800">PAN: {profile.pan}</p>
                )
              )}
            </div>

            <div className="text-right">
              <span
                className="inline-block rounded-md px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white"
                style={{
                  backgroundColor:
                    template === "CLASSIC" ? "#111827" : profile.accentColor || "#7C3AED",
                }}
              >
                {taxMode === "NONE" && docType === "TAX_INVOICE"
                  ? "CREATOR INVOICE"
                  : docTypeLabel(docType)}
              </span>
              <p className="mt-1.5 font-mono text-base font-black text-zinc-900">{invoiceNumber}</p>
              <p className="text-[11px] text-zinc-600">Date: {issueDate}</p>
              <p className="text-[11px] text-zinc-600">Due: {dueDate || "-"}</p>
              <span
                className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-extrabold ${
                  status === "PAID"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {status}
              </span>
            </div>
          </div>

          {/* Billed To */}
          <div className="mt-4 grid gap-3 rounded-xl bg-zinc-50 p-3.5 text-xs sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase text-zinc-400">Billed To</p>
              <p className="font-extrabold text-zinc-900">{clientName || "Client / Brand Name"}</p>
              {clientAddress && <p className="text-[11px] text-zinc-600">{clientAddress}</p>}
              {clientGstin && (
                <p className="mt-0.5 text-[11px] font-bold text-zinc-700">GSTIN: {clientGstin}</p>
              )}
            </div>
            <div className="sm:text-right">
              <p className="text-[10px] font-bold uppercase text-zinc-400">Supply &amp; Tax</p>
              <p className="text-[11px] text-zinc-700">Place of Supply: {placeOfSupply}</p>
              <p className="text-[11px] text-zinc-700">
                Mode:{" "}
                {taxMode === "CGST_SGST"
                  ? "CGST + SGST"
                  : taxMode === "IGST"
                    ? "IGST"
                    : "Non-GST (PAN Only)"}
              </p>
              {profile.upiId && (
                <p className="mt-0.5 text-[11px] font-bold text-zinc-800">UPI: {profile.upiId}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-zinc-900 text-[10px] uppercase text-white">
                  <th className="rounded-l-lg px-2.5 py-2">Deliverable</th>
                  <th className="px-2 py-2 text-center">HSN/SAC</th>
                  <th className="px-2 py-2 text-right">Qty</th>
                  <th className="px-2 py-2 text-right">Rate</th>
                  {taxMode !== "NONE" && <th className="px-2 py-2 text-right">GST</th>}
                  <th className="rounded-r-lg px-2.5 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {items.map((it) => {
                  const base = it.qty * it.rate;
                  const gst = taxMode === "NONE" ? 0 : (base * it.gstRate) / 100;
                  return (
                    <tr key={it.id}>
                      <td className="px-2.5 py-2 font-semibold text-zinc-800">
                        {it.description || "Deliverable"}
                      </td>
                      <td className="px-2 py-2 text-center text-zinc-500">{it.hsnSac || "-"}</td>
                      <td className="px-2 py-2 text-right text-zinc-700">
                        {it.qty} {it.unit}
                      </td>
                      <td className="px-2 py-2 text-right text-zinc-700">{formatInr(it.rate)}</td>
                      {taxMode !== "NONE" && (
                        <td className="px-2 py-2 text-right text-zinc-500">{it.gstRate}%</td>
                      )}
                      <td className="px-2.5 py-2 text-right font-bold text-zinc-900">
                        {formatInr(base + gst)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-4 ml-auto max-w-[260px] space-y-1 text-xs">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatInr(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatInr(totals.discount)}</span>
              </div>
            )}
            {taxMode === "CGST_SGST" && (
              <>
                <div className="flex justify-between text-zinc-600">
                  <span>CGST</span>
                  <span>{formatInr(totals.taxAmount / 2)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>SGST</span>
                  <span>{formatInr(totals.taxAmount / 2)}</span>
                </div>
              </>
            )}
            {taxMode === "IGST" && (
              <div className="flex justify-between text-zinc-600">
                <span>IGST</span>
                <span>{formatInr(totals.taxAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t-2 border-zinc-900 pt-2 text-base font-black text-zinc-900">
              <span>Grand Total</span>
              <span>{formatInr(totals.totalAmount)}</span>
            </div>
          </div>

          <p className="mt-3 rounded-lg bg-zinc-50 px-3 py-2 text-[11px] font-semibold text-zinc-700">
            In Words: {numberToIndianWords(totals.totalAmount)}
          </p>

          {/* Footer with Live UPI QR */}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-zinc-300 pt-4 text-[11px] text-zinc-600">
            <div className="flex items-center gap-3">
              {qrUrl && status !== "PAID" && (
                <div className="shrink-0 rounded-xl border border-zinc-200 bg-white p-1.5 text-center shadow-sm">
                  <img
                    src={qrUrl}
                    alt="Scan to Pay via UPI"
                    width={72}
                    height={72}
                    className="h-[72px] w-[72px] rounded"
                  />
                  <span className="mt-0.5 flex items-center justify-center gap-0.5 text-[9px] font-extrabold text-zinc-800">
                    <QrCode className="h-2.5 w-2.5" />
                    SCAN TO PAY
                  </span>
                </div>
              )}
              <div className="max-w-[230px]">
                {profile.bankName && (
                  <p>
                    <strong>Bank:</strong> {profile.bankName} • A/C {profile.accountNumber} • IFSC{" "}
                    {profile.ifscCode}
                  </p>
                )}
                {notes && <p className="mt-1 text-zinc-500">{notes}</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-zinc-800">For {profile.businessName}</p>
              <p className="mt-6 border-t border-zinc-400 pt-1 text-[10px]">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
