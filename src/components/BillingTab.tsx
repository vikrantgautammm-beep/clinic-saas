"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Plus,
  Printer,
  Send,
  Trash2,
  X,
} from "lucide-react";
import type { ClinicDetail, Invoice, InvoiceItem } from "@/types/clinic";
import { getPracticeTemplate } from "@/lib/practice-templates";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface BillingTabProps {
  clinic: ClinicDetail;
  hideRevenue?: boolean;
  prefillAppointmentId: string | null;
  onClearPrefill: () => void;
  onRefresh: () => Promise<void>;
}

export function BillingTab({
  clinic,
  hideRevenue = false,
  prefillAppointmentId,
  onClearPrefill,
  onRefresh,
}: BillingTabProps) {
  const template = getPracticeTemplate(clinic.practiceType);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [patientId, setPatientId] = useState(clinic.patients[0]?.id || "");
  const [patientQuery, setPatientQuery] = useState("");
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [items, setItems] = useState<Array<{ name: string; qty: number; unitPrice: number }>>([
    {
      name: clinic.services[0]?.name || "Consultation",
      qty: 1,
      unitPrice: clinic.services[0]?.price || 500,
    },
  ]);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(clinic.taxRate || 0);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [status, setStatus] = useState<"PAID" | "PENDING">("PAID");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (prefillAppointmentId) {
      const appt = clinic.appointments.find((a) => a.id === prefillAppointmentId);
      if (appt) {
        setPatientId(appt.patientId);
        setAppointmentId(appt.id);
        setItems([
          {
            name: appt.service?.name || "Consultation",
            qty: 1,
            unitPrice: appt.service?.price ?? appt.doctor?.consultationFee ?? 500,
          },
        ]);
        setShowCreateModal(true);
      }
      onClearPrefill();
    }
  }, [prefillAppointmentId, clinic.appointments, onClearPrefill]);

  const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = Math.round(((taxable * taxRate) / 100) * 100) / 100;
  const totalAmount = Math.round((taxable + taxAmount) * 100) / 100;

  const paidTotal = clinic.invoices
    .filter((i) => i.status === "PAID")
    .reduce((s, i) => s + i.totalAmount, 0);
  const pendingTotal = clinic.invoices
    .filter((i) => i.status === "PENDING")
    .reduce((s, i) => s + i.totalAmount, 0);

  const selectedPatient = clinic.patients.find((p) => p.id === patientId);

  function parseItems(jsonStr: string): InvoiceItem[] {
    try {
      return JSON.parse(jsonStr || "[]");
    } catch {
      return [];
    }
  }

  function showToastMsg(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (!patientId || items.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/clinics/${clinic.id}/invoices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          appointmentId,
          items,
          discount,
          taxRate,
          paymentMethod,
          status,
          notes,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setShowCreateModal(false);
        setAppointmentId(null);
        setDiscount(0);
        setNotes("");
        await onRefresh();
        if (data.invoice) setPreviewInvoice(data.invoice);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkPaid(inv: Invoice) {
    await fetch(`/api/clinics/${clinic.id}/invoices`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: inv.id, status: "PAID" }),
    });
    await onRefresh();
  }

  async function handleSendWhatsApp(inv: Invoice) {
    const lineList = parseItems(inv.itemsJson)
      .map((i) => `• ${i.name} × ${i.qty}: ${formatCurrency(i.total, clinic.currency)}`)
      .join("\n");
    const msg = `*${clinic.name} — Invoice ${inv.invoiceNumber}*\nHello ${inv.patient.name},\n\n${lineList}\n\n*Total:* ${formatCurrency(inv.totalAmount, clinic.currency)} (${inv.status} · ${inv.paymentMethod})\nThank you for visiting ${clinic.name}!`;

    const res = await fetch("/api/whatsapp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clinicId: clinic.id,
        toPhone: inv.patient.phone,
        toName: inv.patient.name,
        body: msg,
        intent: "INVOICE_RECEIPT",
        invoiceId: inv.id,
      }),
    });
    const data = await res.json();
    await onRefresh();
    if (data.sentVia === "CLOUD_API") {
      showToastMsg(`Receipt ${inv.invoiceNumber} sent via Meta WhatsApp API!`);
    } else if (data.waMeUrl) {
      window.open(data.waMeUrl, "_blank");
      showToastMsg(`Opened WhatsApp with receipt ${inv.invoiceNumber}`);
    }
  }

  async function handleDeleteInvoice(id: string) {
    if (!confirm("Delete this invoice permanently?")) return;
    await fetch(`/api/clinics/${clinic.id}/invoices?invoiceId=${id}`, {
      method: "DELETE",
    });
    await onRefresh();
  }

  function handlePrintInvoice(inv: Invoice, includeRx = true) {
    const items = parseItems(inv.itemsJson);
    const locationLine = [clinic.address, clinic.city].filter(Boolean).join(", ");
    const contactLine = [clinic.phone, clinic.email].filter(Boolean).join(" · ");

    const matchedAppt =
      (inv.appointmentId
        ? clinic.appointments.find((a) => a.id === inv.appointmentId)
        : undefined) ||
      clinic.appointments.find((a) => a.patientId === inv.patientId);
    const doctor = matchedAppt?.doctor || clinic.doctors[0] || null;
    let vitalsList: string[] = [];
    if (matchedAppt?.vitalsJson) {
      try {
        const v = JSON.parse(matchedAppt.vitalsJson);
        vitalsList = [
          v.bp ? `BP: ${v.bp}` : "",
          v.temp ? `Temp: ${v.temp}` : "",
          v.spo2 ? `SpO2: ${v.spo2}` : "",
          v.weight ? `Weight: ${v.weight}` : "",
        ].filter(Boolean);
      } catch {
        vitalsList = [];
      }
    }
    const rxNotes = matchedAppt?.clinicalNotes?.trim() || "";
    const rxText = matchedAppt?.prescription?.trim() || "";

    const rowsHtml = items
      .map(
        (item, idx) => `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;color:#64748b;">${idx + 1}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${item.name}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;">${item.qty}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatCurrency(item.unitPrice, clinic.currency)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">${formatCurrency(item.total, clinic.currency)}</td>
        </tr>`
      )
      .join("");

    const rxSectionHtml = includeRx
      ? `
      <div style="border:1px solid #cbd5e1;border-radius:6px;padding:12px 14px;margin-bottom:16px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;border-bottom:1px dashed #cbd5e1;padding-bottom:6px;">
          <span style="font-size:15px;font-weight:800;color:#0369a1;">℞ Prescription &amp; Clinical Notes</span>
          ${doctor ? `<span style="font-size:11px;font-weight:700;color:#334155;">${doctor.name}${doctor.qualification ? ` (${doctor.qualification})` : ""}</span>` : ""}
        </div>
        ${vitalsList.length > 0 ? `<div style="font-size:11px;font-weight:600;color:#334155;margin-bottom:8px;background:#f8fafc;padding:5px 8px;border-radius:4px;">${vitalsList.join(" · ")}</div>` : ""}
        ${rxNotes ? `<div style="font-size:12px;color:#1e293b;margin-bottom:8px;white-space:pre-wrap;"><strong>Findings:</strong> ${rxNotes}</div>` : ""}
        ${
          rxText
            ? `<div style="font-size:12.5px;line-height:1.65;color:#0f172a;white-space:pre-wrap;border-left:3px solid #0284c7;padding-left:10px;">${rxText}</div>`
            : `<div style="min-height:110px;border-left:2px solid #cbd5e1;padding-left:10px;background:repeating-linear-gradient(transparent,transparent 25px,#e2e8f0 26px);"></div>`
        }
      </div>`
      : "";

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${inv.invoiceNumber} - ${clinic.name}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    html, body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
      width: 100%;
      font-size: 12px;
      line-height: 1.45;
    }
    .page {
      width: 100%;
      max-width: 190mm;
      min-height: 274mm;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid;
    }
    @media print {
      html, body { width: 190mm; height: 276mm; overflow: hidden; }
      .page { height: 276mm; max-height: 276mm; overflow: hidden; }
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .clinic-name { font-size: 20px; font-weight: 800; margin: 0 0 2px 0; color: #0f172a; }
    .muted { color: #475569; font-size: 11px; margin: 1px 0; }
    .inv-meta { text-align: right; }
    .inv-label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; }
    .inv-no { font-size: 15px; font-weight: 800; font-family: monospace; margin: 2px 0; }
    .bill-box {
      display: flex;
      justify-content: space-between;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      margin-bottom: 12px;
      background: #f8fafc;
    }
    .box-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; margin-bottom: 2px; }
    .patient-name { font-size: 14px; font-weight: 700; color: #0f172a; }
    .status-paid { font-size: 13px; font-weight: 800; color: #047857; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; table-layout: fixed; word-break: break-word; }
    th {
      background: #f1f5f9;
      color: #334155;
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 6px 8px;
      border-top: 1px solid #cbd5e1;
      border-bottom: 1px solid #cbd5e1;
      text-align: left;
    }
    td { padding: 6px 8px; font-size: 12px; }
    th.num { text-align: right; }
    .totals-wrap { display: flex; justify-content: flex-end; margin-bottom: 12px; }
    .totals { width: 250px; }
    .tot-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 12px; color: #475569; }
    .tot-grand {
      display: flex;
      justify-content: space-between;
      padding: 8px 0 0 0;
      margin-top: 4px;
      border-top: 2px solid #0f172a;
      font-size: 15px;
      font-weight: 800;
      color: #0f172a;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-top: 1px solid #cbd5e1;
      padding-top: 10px;
      margin-top: 14px;
      font-size: 11px;
      color: #64748b;
    }
    .sig { border-top: 1px solid #64748b; width: 175px; text-align: center; padding-top: 4px; font-weight: 600; color: #334155; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="page">
    <div>
    <div class="header">
      <div>
        <h1 class="clinic-name">${clinic.name}</h1>
        ${locationLine ? `<div class="muted">${locationLine}</div>` : ""}
        ${contactLine ? `<div class="muted">${contactLine}</div>` : ""}
      </div>
      <div class="inv-meta">
        <div class="inv-label">Tax Invoice / Receipt</div>
        <div class="inv-no">${inv.invoiceNumber}</div>
        <div class="muted">Date: ${formatDateTime(inv.issuedAt)}</div>
      </div>
    </div>

    <div class="bill-box">
      <div>
        <div class="box-label">Billed To</div>
        <div class="patient-name">${inv.patient.name}</div>
        ${inv.patient.ownerName ? `<div class="muted">Owner: ${inv.patient.ownerName}</div>` : ""}
        <div class="muted">${inv.patient.phone}</div>
      </div>
      <div style="text-align:right;">
        <div class="box-label">Payment Status</div>
        <div class="status-paid">${inv.status} (${inv.paymentMethod})</div>
      </div>
    </div>

    ${rxSectionHtml}

    <table>
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th>Description</th>
          <th class="num" style="width:60px;">Qty</th>
          <th class="num" style="width:100px;">Rate</th>
          <th class="num" style="width:110px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals-wrap">
      <div class="totals">
        <div class="tot-row"><span>Subtotal</span><strong>${formatCurrency(inv.subtotal, clinic.currency)}</strong></div>
        ${inv.discount > 0 ? `<div class="tot-row" style="color:#047857;"><span>Discount</span><span>-${formatCurrency(inv.discount, clinic.currency)}</span></div>` : ""}
        ${inv.taxAmount > 0 ? `<div class="tot-row"><span>Tax (${inv.taxRate}%)</span><span>${formatCurrency(inv.taxAmount, clinic.currency)}</span></div>` : ""}
        <div class="tot-grand"><span>Grand Total</span><span>${formatCurrency(inv.totalAmount, clinic.currency)}</span></div>
      </div>
    </div>
    </div>

    <div class="footer">
      <div>
        <div style="font-weight:700;color:#334155;">Thank you for visiting ${clinic.name}.</div>
        <div>This is a computer-generated ${includeRx ? "prescription &amp; invoice" : "invoice"}.</div>
      </div>
      <div class="sig">${includeRx && doctor ? doctor.name : "Authorized Signatory"}</div>
    </div>
  </div>
</body>
</html>`;

    const printWin = window.open("", "_blank", "width=840,height=1050");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(html);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => {
        printWin.print();
      }, 250);
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-9999px";
    iframe.style.top = "0";
    iframe.style.width = "650px";
    iframe.style.height = "1000px";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1500);
    }, 250);
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          ✓ {toast}
        </div>
      )}

      {hideRevenue ? (
        <div className="glass-card-light flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Front Desk Billing Counter
            </div>
            <p className="text-xs text-slate-500">
              Generate patient bills, collect payments, and print A4 receipts
            </p>
          </div>
          <button
            onClick={() => {
              if (!patientId && clinic.patients[0]) setPatientId(clinic.patients[0].id);
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-600/20"
          >
            <Plus className="h-4 w-4" />
            Generate New Bill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="glass-card-light rounded-3xl p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Collected Revenue
            </div>
            <div className="font-display mt-1.5 text-3xl font-semibold tabular-nums text-emerald-700">
              {formatCurrency(paidTotal, clinic.currency)}
            </div>
          </div>
          <div className="glass-card-light rounded-3xl p-5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Pending Dues
            </div>
            <div className="font-display mt-1.5 text-3xl font-semibold tabular-nums text-amber-600">
              {formatCurrency(pendingTotal, clinic.currency)}
            </div>
          </div>
          <div className="glass-card-light flex items-center justify-end rounded-3xl p-5">
            <button
              onClick={() => {
                if (!patientId && clinic.patients[0]) setPatientId(clinic.patients[0].id);
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-600/20"
            >
              <Plus className="h-4 w-4" />
              Generate New Bill
            </button>
          </div>
        </div>
      )}

      {/* Invoices Table */}
      <div className="glass-card-light overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">{template.patientLabel}</th>
                <th className="px-5 py-3.5">Issued</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Mode</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clinic.invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-xs text-slate-500">
                    No invoices generated yet.
                  </td>
                </tr>
              ) : (
                clinic.invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-sky-50/40">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-sky-700">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{inv.patient.name}</div>
                      <div className="text-xs text-slate-500">{inv.patient.phone}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(inv.issuedAt)}
                    </td>
                    <td className="px-5 py-3.5 font-extrabold tabular-nums text-slate-900">
                      {formatCurrency(inv.totalAmount, clinic.currency)}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">
                      {inv.paymentMethod}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          inv.status === "PAID"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {inv.status !== "PAID" && (
                          <button
                            onClick={() => handleMarkPaid(inv)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Paid
                          </button>
                        )}
                        <button
                          onClick={() => setPreviewInvoice(inv)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                        <button
                          onClick={() => handleDeleteInvoice(inv.id)}
                          title="Delete Invoice"
                          className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Split-Screen Live Invoice Builder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  Live Bill & Receipt Builder
                </h3>
                <p className="text-xs text-slate-500">
                  Add services or medicines on the left — receipt updates live on the right
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleCreateInvoice}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      {template.patientLabel} (Search Name / Phone)
                    </label>
                    <input
                      type="text"
                      value={patientQuery}
                      onChange={(e) => {
                        const q = e.target.value;
                        setPatientQuery(q);
                        const match = clinic.patients.find(
                          (p) =>
                            p.name.toLowerCase().includes(q.trim().toLowerCase()) ||
                            p.phone.includes(q.trim())
                        );
                        if (match) setPatientId(match.id);
                      }}
                      placeholder="Type name or phone..."
                      className="glass-input-light mb-1.5 w-full rounded-xl px-3 py-1.5 text-xs"
                    />
                    <select
                      value={patientId}
                      onChange={(e) => setPatientId(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                      required
                    >
                      {clinic.patients
                        .filter((p) => {
                          const q = patientQuery.trim().toLowerCase();
                          if (!q) return true;
                          return (
                            p.name.toLowerCase().includes(q) ||
                            p.phone.includes(q) ||
                            (p.ownerName || "").toLowerCase().includes(q)
                          );
                        })
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.ownerName ? `(${p.ownerName})` : ""} · {p.phone}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Quick Add Clinic Service
                    </label>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const srv = clinic.services.find((s) => s.id === e.target.value);
                        if (srv) {
                          setItems((prev) => [
                            ...prev,
                            { name: srv.name, qty: 1, unitPrice: srv.price },
                          ]);
                        }
                        e.target.value = "";
                      }}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="">+ Add from catalog...</option>
                      {clinic.services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({formatCurrency(s.price, clinic.currency)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Line Items</span>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((prev) => [
                          ...prev,
                          { name: "Pharmacy / Lab Charge", qty: 1, unitPrice: 0 },
                        ])
                      }
                      className="text-sky-700 hover:underline"
                    >
                      + Custom Item
                    </button>
                  </div>

                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        value={item.name}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx].name = e.target.value;
                          setItems(next);
                        }}
                        className="glass-input-light col-span-6 rounded-xl px-2.5 py-1.5 text-xs"
                        required
                      />
                      <input
                        type="number"
                        min={1}
                        value={item.qty}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx].qty = Number(e.target.value) || 1;
                          setItems(next);
                        }}
                        className="glass-input-light col-span-2 rounded-xl px-2 py-1.5 text-xs tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        value={item.unitPrice}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx].unitPrice = Number(e.target.value) || 0;
                          setItems(next);
                        }}
                        className="glass-input-light col-span-3 rounded-xl px-2 py-1.5 text-xs tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        className="col-span-1 flex items-center justify-center text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Discount
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      GST (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.5"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Payment
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <option value="UPI">UPI</option>
                      <option value="CASH">Cash</option>
                      <option value="CARD">Card</option>
                      <option value="ONLINE">Online</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value === "PAID" ? "PAID" : "PENDING")
                      }
                      className="glass-input-light w-full rounded-xl px-3 py-2 text-xs font-semibold"
                    >
                      <option value="PAID">Paid</option>
                      <option value="PENDING">Pending</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="space-y-4">
                  <div className="border-b border-dashed border-slate-300 pb-3">
                    <div className="font-display text-base font-semibold text-slate-900">
                      {clinic.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {clinic.address}, {clinic.city}
                    </div>
                  </div>

                  <div className="flex justify-between text-xs">
                    <div>
                      <span className="text-slate-500">Billed To:</span>{" "}
                      <strong className="text-slate-900">
                        {selectedPatient?.name || "—"}
                      </strong>
                    </div>
                    <span className="font-mono font-bold text-emerald-700">
                      {status}
                    </span>
                  </div>

                  <div className="space-y-1.5 border-y border-dashed border-slate-300 py-3 text-xs">
                    {items.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-slate-700">
                          {it.name} × {it.qty}
                        </span>
                        <span className="font-mono font-semibold text-slate-900">
                          {formatCurrency(it.qty * it.unitPrice, clinic.currency)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 text-right text-xs">
                    <div className="text-slate-500">
                      Subtotal: {formatCurrency(subtotal, clinic.currency)}
                    </div>
                    {discount > 0 && (
                      <div className="text-emerald-700">
                        Discount: -{formatCurrency(discount, clinic.currency)}
                      </div>
                    )}
                    {taxAmount > 0 && (
                      <div className="text-slate-500">
                        Tax ({taxRate}%): {formatCurrency(taxAmount, clinic.currency)}
                      </div>
                    )}
                    <div className="font-display pt-1 text-xl font-semibold tabular-nums text-sky-700">
                      Total: {formatCurrency(totalAmount, clinic.currency)}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white"
                  >
                    {saving ? "Generating..." : "Issue Invoice"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {previewInvoice && (
        <div className="print-full-page fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm">
          <div className="print-sheet w-full max-w-2xl rounded-3xl bg-white p-8 text-slate-900 shadow-2xl">
            <div className="no-print mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold uppercase text-slate-400">
                Print-Ready Clinic Invoice (Full Page A4)
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handlePrintInvoice(previewInvoice, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Bill + Rx (1 Page)
                </button>
                <button
                  onClick={() => handlePrintInvoice(previewInvoice, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Bill Only
                </button>
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start justify-between border-b-2 border-slate-800 pb-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {clinic.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    {[clinic.address, clinic.city].filter(Boolean).join(", ")}
                  </p>
                  <p className="text-xs text-slate-600">
                    {[clinic.phone, clinic.email].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Tax Invoice / Receipt
                  </div>
                  <div className="font-mono text-base font-bold text-slate-900">
                    {previewInvoice.invoiceNumber}
                  </div>
                  <div className="text-xs text-slate-600">
                    Date: {formatDateTime(previewInvoice.issuedAt)}
                  </div>
                </div>
              </div>

              <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs print:rounded-none print:bg-transparent">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Billed To
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900">
                    {previewInvoice.patient.name}
                  </div>
                  {previewInvoice.patient.ownerName && (
                    <div className="text-slate-600">
                      Owner: {previewInvoice.patient.ownerName}
                    </div>
                  )}
                  <div className="text-slate-600">{previewInvoice.patient.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Payment Status
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-700">
                    {previewInvoice.status} ({previewInvoice.paymentMethod})
                  </div>
                </div>
              </div>

              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-y border-slate-300 bg-slate-100 text-slate-700 print:bg-slate-100">
                    <th className="px-3 py-2.5 text-left font-bold">#</th>
                    <th className="px-3 py-2.5 text-left font-bold">Description</th>
                    <th className="px-3 py-2.5 text-right font-bold">Qty</th>
                    <th className="px-3 py-2.5 text-right font-bold">Rate</th>
                    <th className="px-3 py-2.5 text-right font-bold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 border-b border-slate-300">
                  {parseItems(previewInvoice.itemsJson).map((item, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2.5 text-slate-500 tabular-nums">{i + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-slate-900">{item.name}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{item.qty}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {formatCurrency(item.unitPrice, clinic.currency)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-bold tabular-nums">
                        {formatCurrency(item.total, clinic.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-full max-w-xs space-y-1.5 border-t border-slate-200 pt-3 text-right text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <strong className="tabular-nums text-slate-900">
                      {formatCurrency(previewInvoice.subtotal, clinic.currency)}
                    </strong>
                  </div>
                  {previewInvoice.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span className="tabular-nums">
                        -{formatCurrency(previewInvoice.discount, clinic.currency)}
                      </span>
                    </div>
                  )}
                  {previewInvoice.taxAmount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Tax ({previewInvoice.taxRate}%)</span>
                      <span className="tabular-nums text-slate-900">
                        {formatCurrency(previewInvoice.taxAmount, clinic.currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-800 pt-2 text-base font-extrabold tabular-nums text-slate-900">
                    <span>Grand Total</span>
                    <span>
                      {formatCurrency(previewInvoice.totalAmount, clinic.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden print-only border-t border-slate-200 pt-8 text-xs text-slate-500">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-semibold text-slate-700">Thank you for visiting {clinic.name}.</p>
                    <p>This is a computer-generated invoice.</p>
                  </div>
                  <div className="text-right">
                    <div className="mt-8 w-44 border-t border-slate-400 pt-1 font-semibold text-slate-700">
                      Authorized Signatory
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
