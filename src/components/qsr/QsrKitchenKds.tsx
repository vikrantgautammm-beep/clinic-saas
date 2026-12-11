"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  RotateCcw,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import {
  parseOrderItems,
  type QsrOrder,
  type QsrStore,
} from "./QsrTypes";

interface Props {
  store: QsrStore;
  orders: QsrOrder[];
  onStatusChange: (orderId: string, status: string) => Promise<void>;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function QsrKitchenKds({
  store,
  orders,
  onStatusChange,
  soundEnabled,
  onToggleSound,
}: Props) {
  const [filter, setFilter] = useState<"ACTIVE" | "PREPARING" | "READY" | "SERVED">("ACTIVE");
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const preparing = orders.filter((o) => o.kitchenStatus === "PREPARING").length;
    const ready = orders.filter((o) => o.kitchenStatus === "READY").length;
    const served = orders.filter((o) => o.kitchenStatus === "SERVED").length;
    return { preparing, ready, served, active: preparing + ready };
  }, [orders]);

  const visibleOrders = useMemo(() => {
    const list = orders.filter((o) => {
      if (filter === "ACTIVE") return o.kitchenStatus === "PREPARING" || o.kitchenStatus === "READY";
      return o.kitchenStatus === filter;
    });
    return [...list].sort((a, b) => a.tokenNumber - b.tokenNumber);
  }, [orders, filter]);

  const handleAction = async (id: string, status: string) => {
    setBusyId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* KDS Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF7A3D]/20 text-[#FF7A3D]">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-black text-white">Kitchen Display System (KDS)</h2>
            <p className="text-xs text-zinc-400">
              {counts.preparing} Preparing • {counts.ready} Ready for Pickup • {counts.served} Served
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "ACTIVE", label: `All Active (${counts.active})` },
              { id: "PREPARING", label: `Preparing (${counts.preparing})` },
              { id: "READY", label: `Ready (${counts.ready})` },
              { id: "SERVED", label: `Served (${counts.served})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                filter === tab.id
                  ? "bg-[#7C3AED] text-white"
                  : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
              soundEnabled
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-[#2A2D3A] bg-[#1C1F2E] text-zinc-400"
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? "Chime On" : "Muted"}
          </button>
        </div>
      </div>

      {/* KOT Cards Grid */}
      {visibleOrders.length === 0 ? (
        <div className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-12 text-center text-sm text-zinc-400">
          No tickets in <span className="font-bold text-white">{filter}</span> queue right now.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleOrders.map((order) => {
            const items = parseOrderItems(order.itemsJson);
            const minsAgo = Math.max(
              0,
              Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000)
            );
            const isDelayed = order.kitchenStatus === "PREPARING" && minsAgo >= 6;
            const isReady = order.kitchenStatus === "READY";

            return (
              <div
                key={order.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isReady
                    ? "border-emerald-500/60 bg-emerald-500/10"
                    : isDelayed
                      ? "border-rose-500/60 bg-rose-500/10"
                      : "border-[#FF7A3D]/40 bg-[#141620]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <span className="font-mono text-2xl font-black text-white">
                        {store.tokenPrefix}
                        {order.tokenNumber}
                      </span>
                      <p className="text-[11px] font-bold text-zinc-400">
                        {order.orderType === "TAKEAWAY" ? "TAKEAWAY" : "DINE-IN"} • {order.channel}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          isReady
                            ? "bg-emerald-500 text-white"
                            : isDelayed
                              ? "bg-rose-500 text-white"
                              : "bg-[#FF7A3D] text-white"
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {minsAgo}m
                      </span>
                      <p className="mt-1 text-[11px] text-zinc-400">{order.customerName}</p>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-2">
                    {items.map((it, idx) => (
                      <li key={idx} className="flex items-start justify-between gap-2 text-xs">
                        <span className="font-bold text-white">
                          <span className="mr-1.5 inline-block rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#FF7A3D]">
                            {it.qty}×
                          </span>
                          {it.name}
                        </span>
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            it.isVeg ? "bg-emerald-400" : "bg-rose-400"
                          }`}
                        />
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  {order.kitchenStatus === "PREPARING" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleAction(order.id, "READY")}
                        className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                        Mark Ready
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleAction(order.id, "CANCELLED")}
                        className="rounded-xl border border-rose-500/40 px-2.5 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/15"
                        title="Cancel Order"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {order.kitchenStatus === "READY" && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleAction(order.id, "SERVED")}
                        className="flex-1 rounded-xl bg-[#7C3AED] py-2.5 text-xs font-extrabold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                      >
                        Handed Over (Served)
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleAction(order.id, "PREPARING")}
                        className="rounded-xl border border-[#2A2D3A] px-2.5 py-2.5 text-xs font-bold text-zinc-300 hover:bg-white/5"
                        title="Recall to Preparing"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {order.kitchenStatus === "SERVED" && (
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => handleAction(order.id, "READY")}
                      className="w-full rounded-xl border border-[#2A2D3A] py-2 text-xs font-bold text-zinc-300 hover:bg-white/5"
                    >
                      <RotateCcw className="mr-1 inline h-3.5 w-3.5" />
                      Recall to Ready
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
