"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2, Tv } from "lucide-react";
import type { QsrOrder, QsrStore } from "./QsrTypes";

interface Props {
  store: QsrStore;
  orders: QsrOrder[];
}

export function QsrPickupBoard({ store, orders }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFs, setIsFs] = useState(false);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateClock();
    const t = setInterval(updateClock, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFs = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  const preparing = useMemo(
    () =>
      orders
        .filter((o) => o.kitchenStatus === "PREPARING")
        .sort((a, b) => a.tokenNumber - b.tokenNumber),
    [orders]
  );

  const ready = useMemo(
    () =>
      orders
        .filter((o) => o.kitchenStatus === "READY")
        .sort((a, b) => a.tokenNumber - b.tokenNumber),
    [orders]
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col justify-between rounded-3xl border border-[#2A2D3A] bg-[#0B0C12] p-6 shadow-2xl"
    >
      {/* TV Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2D3A] pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7C3AED]/20 text-[#7C3AED]">
            <Tv className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">{store.name}</h2>
            <p className="text-xs font-medium text-zinc-400">{store.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#2A2D3A] bg-[#141620] px-4 py-2 font-mono text-lg font-bold text-white">
            {clock}
          </div>
          <button
            type="button"
            onClick={toggleFs}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#141620] px-3.5 py-2.5 text-xs font-bold text-zinc-200 hover:border-white/30"
          >
            {isFs ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {isFs ? "Exit TV Fullscreen" : "TV Fullscreen"}
          </button>
        </div>
      </div>

      {/* 2-Column Token Split */}
      <div className="my-6 grid gap-6 md:grid-cols-2">
        {/* Preparing */}
        <div className="rounded-3xl border border-[#FF7A3D]/30 bg-[#141620] p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-xl font-black uppercase tracking-wider text-[#FF7A3D]">
              Now Preparing
            </h3>
            <span className="rounded-full bg-[#FF7A3D]/20 px-3 py-1 text-xs font-extrabold text-[#FF7A3D]">
              {preparing.length} Orders
            </span>
          </div>

          {preparing.length === 0 ? (
            <p className="py-16 text-center text-sm text-zinc-500">All orders caught up!</p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {preparing.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-white/10 bg-[#0B0C12] p-4 text-center"
                >
                  <p className="font-mono text-4xl font-black text-white">
                    {store.tokenPrefix}
                    {o.tokenNumber}
                  </p>
                  <p className="mt-1 truncate text-[11px] font-bold text-zinc-400">
                    {o.orderType === "TAKEAWAY" ? "Takeaway" : "Dine-In"} • {o.customerName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ready for Pickup */}
        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/5 p-6">
          <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
            <h3 className="text-xl font-black uppercase tracking-wider text-emerald-400">
              Ready for Pickup
            </h3>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300">
              {ready.length} Ready
            </span>
          </div>

          {ready.length === 0 ? (
            <p className="py-16 text-center text-sm text-zinc-500">
              No tokens waiting at counter.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {ready.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border-2 border-emerald-500 bg-emerald-600/20 p-4 text-center shadow-lg shadow-emerald-500/15"
                >
                  <p className="font-mono text-4xl font-black text-white">
                    {store.tokenPrefix}
                    {o.tokenNumber}
                  </p>
                  <p className="mt-1 truncate text-[11px] font-extrabold text-emerald-300">
                    COLLECT AT COUNTER
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] px-4 py-3 text-center text-xs font-medium text-zinc-400">
        Please keep your token receipt ready when collecting your order • {store.city}
      </div>
    </div>
  );
}
