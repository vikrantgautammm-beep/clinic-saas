"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FilePlus2,
  FileSpreadsheet,
  RefreshCw,
  Settings,
} from "lucide-react";
import { InvoiceBuilder } from "./InvoiceBuilder";
import { InvoiceHistory } from "./InvoiceHistory";
import { InvoiceSettings } from "./InvoiceSettings";
import type { InvoiceDocument, InvoiceProfile } from "./InvoiceTypes";

export function InvoiceWorkspace({ initialPreset }: { initialPreset?: string }) {
  const [tab, setTab] = useState<"CREATE" | "HISTORY" | "SETTINGS">("CREATE");
  const [profile, setProfile] = useState<InvoiceProfile | null>(null);
  const [documents, setDocuments] = useState<InvoiceDocument[]>([]);
  const [draft, setDraft] = useState<InvoiceDocument | null>(null);
  const [mode, setMode] = useState("supabase");
  const [loading, setLoading] = useState(true);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch("/api/invoice-maker/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.documents)) setDocuments(data.documents);
      if (data.mode) setMode(data.mode);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  return (
    <div className="min-h-screen bg-[#0B0C12] text-white">
      <header className="sticky top-0 z-40 border-b border-[#2A2D3A] bg-[#0B0C12]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/invoice-maker"
              className="rounded-xl border border-[#2A2D3A] bg-[#141620] p-2 text-zinc-400 hover:text-white"
              title="Back to Invoice Maker Overview"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight text-white">
                  {profile?.businessName || "VIKRAFT Invoice Maker"}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                  ● {mode === "supabase" ? "Supabase Live" : "Demo Live"}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">GST Tax Invoices, Quotations &amp; PDF Export</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "CREATE", label: "Create Invoice", icon: FilePlus2 },
                { id: "HISTORY", label: `Saved Invoices (${documents.length})`, icon: FileSpreadsheet },
                { id: "SETTINGS", label: "Business & GST", icon: Settings },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  tab === id
                    ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/25"
                    : "bg-[#141620] text-zinc-300 hover:bg-[#1C1F2E] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={fetchBootstrap}
            className="rounded-xl border border-[#2A2D3A] bg-[#141620] p-2 text-zinc-300 hover:text-white"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {loading || !profile ? (
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-12 text-center text-sm text-zinc-400">
            Loading VIKRAFT Invoice Maker...
          </div>
        ) : (
          <>
            {tab === "CREATE" && (
              <InvoiceBuilder
                key={draft?.id || initialPreset || "new"}
                profile={profile}
                initialDraft={draft}
                initialPreset={initialPreset}
                onSaved={(doc) => {
                  setDocuments((prev) => [doc, ...prev]);
                  setProfile((prev) =>
                    prev ? { ...prev, nextInvoiceNum: prev.nextInvoiceNum + 1 } : prev
                  );
                }}
              />
            )}
            {tab === "HISTORY" && (
              <InvoiceHistory
                profile={profile}
                documents={documents}
                onRefresh={fetchBootstrap}
                onLoadDraft={(doc) => {
                  setDraft(doc);
                  setTab("CREATE");
                }}
              />
            )}
            {tab === "SETTINGS" && (
              <InvoiceSettings profile={profile} onRefresh={fetchBootstrap} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
