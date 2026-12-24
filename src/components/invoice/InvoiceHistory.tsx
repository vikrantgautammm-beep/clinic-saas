"use client";

import React, { useMemo, useState } from "react";
import {
  Copy,
  Link2,
  MessageCircle,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import {
  buildUpiPayUri,
  docTypeLabel,
  formatInr,
  parseLineItems,
  printA4Invoice,
  type InvoiceDocument,
  type InvoiceProfile,
} from "./InvoiceTypes";

interface Props {
  profile: InvoiceProfile;
  documents: InvoiceDocument[];
  onRefresh: () => Promise<void>;
  onLoadDraft: (doc: InvoiceDocument) => void;
}

export function InvoiceHistory({ profile, documents, onRefresh, onLoadDraft }: Props) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PAID" | "UNPAID" | "DRAFT">("ALL");

  const stats = useMemo(() => {
    const total = documents.reduce((s, d) => s + d.totalAmount, 0);
    const paid = documents
      .filter((d) => d.status === "PAID")
      .reduce((s, d) => s + d.totalAmount, 0);
    const unpaid = documents
      .filter((d) => d.status === "UNPAID")
      .reduce((s, d) => s + d.totalAmount, 0);
    return { total, paid, unpaid, count: documents.length };
  }, [documents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (statusFilter !== "ALL" && d.status !== statusFilter) return false;
      if (
        q &&
        !d.invoiceNumber.toLowerCase().includes(q) &&
        !d.clientName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [documents, search, statusFilter]);

  const toggleStatus = async (doc: InvoiceDocument) => {
    const nextStatus = doc.status === "PAID" ? "UNPAID" : "PAID";
    await fetch("/api/invoice-maker/documents", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: doc.id, status: nextStatus }),
    });
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/invoice-maker/documents?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await onRefresh();
  };

  const sendWa = (doc: InvoiceDocument) => {
    const cleanPhone = doc.clientPhone.replace(/\D/g, "");
    const msg = `Namaste ${doc.clientName},\n\nInvoice *${doc.invoiceNumber}* (${docTypeLabel(doc.docType)}) from *${profile.businessName}*:\n• Total: *${formatInr(doc.totalAmount)}*\n• Status: ${doc.status}\n• Due: ${doc.dueDate || doc.issueDate}${profile.upiId ? `\n• UPI: ${profile.upiId}` : ""}`;
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
          <p className="text-xs font-bold text-zinc-400">Total Billed</p>
          <p className="mt-1 text-2xl font-black text-white">{formatInr(stats.total)}</p>
        </div>
        <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
          <p className="text-xs font-bold text-zinc-400">Collected (Paid)</p>
          <p className="mt-1 text-2xl font-black text-emerald-400">{formatInr(stats.paid)}</p>
        </div>
        <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
          <p className="text-xs font-bold text-zinc-400">Pending Dues</p>
          <p className="mt-1 text-2xl font-black text-[#FF7A3D]">{formatInr(stats.unpaid)}</p>
        </div>
        <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
          <p className="text-xs font-bold text-zinc-400">Saved Documents</p>
          <p className="mt-1 text-2xl font-black text-white">{stats.count}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice # or client name..."
            className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] py-2 pl-9 pr-3 text-xs text-white focus:border-[#7C3AED] focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {(["ALL", "PAID", "UNPAID", "DRAFT"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-xl px-3 py-2 text-xs font-bold ${
                statusFilter === s
                  ? "bg-[#7C3AED] text-white"
                  : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#2A2D3A] bg-[#141620] p-5">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#2A2D3A] text-zinc-400">
              <th className="py-2">Invoice #</th>
              <th className="py-2">Type</th>
              <th className="py-2">Client</th>
              <th className="py-2">Date</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Amount</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A2D3A]/60">
            {filtered.map((d) => (
              <tr key={d.id} className="text-zinc-200">
                <td className="py-3 font-mono font-black text-white">{d.invoiceNumber}</td>
                <td className="py-3 text-zinc-400">{docTypeLabel(d.docType)}</td>
                <td className="py-3 font-semibold">{d.clientName}</td>
                <td className="py-3 text-zinc-400">{d.issueDate}</td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(d)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      d.status === "PAID"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                    title="Click to toggle Paid / Unpaid"
                  >
                    {d.status}
                  </button>
                </td>
                <td className="py-3 text-right font-black text-white">
                  {formatInr(d.totalAmount)}
                </td>
                <td className="py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLoadDraft(d)}
                      className="rounded-lg bg-[#1C1F2E] p-1.5 text-zinc-300 hover:text-white"
                      title="Duplicate into Editor"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        printA4Invoice(profile, {
                          ...d,
                          items: parseLineItems(d.itemsJson),
                        })
                      }
                      className="rounded-lg bg-[#1C1F2E] p-1.5 text-zinc-300 hover:text-white"
                      title="Print / PDF"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const uri = buildUpiPayUri({
                          upiId: profile.upiId,
                          payeeName: profile.businessName,
                          amount: d.totalAmount,
                          invoiceNumber: d.invoiceNumber,
                        });
                        if (uri) navigator.clipboard.writeText(uri).catch(() => {});
                      }}
                      className="rounded-lg bg-[#1C1F2E] p-1.5 text-[#FF7A3D] hover:bg-[#FF7A3D]/15"
                      title="Copy UPI Payment Link"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendWa(d)}
                      className="rounded-lg bg-[#1C1F2E] p-1.5 text-emerald-400 hover:bg-emerald-500/20"
                      title="Share on WhatsApp"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(d.id)}
                      className="rounded-lg bg-[#1C1F2E] p-1.5 text-zinc-500 hover:text-rose-400"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
