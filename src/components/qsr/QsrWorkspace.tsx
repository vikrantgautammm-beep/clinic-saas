"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Calculator,
  ChefHat,
  ExternalLink,
  KeyRound,
  MonitorSmartphone,
  RefreshCw,
  Tv,
  Zap,
} from "lucide-react";
import { QsrTouchKiosk } from "./QsrTouchKiosk";
import { QsrPosCounter } from "./QsrPosCounter";
import { QsrKitchenKds } from "./QsrKitchenKds";
import { QsrPickupBoard } from "./QsrPickupBoard";
import { QsrManagerAdmin } from "./QsrManagerAdmin";
import type { QsrMenuItem, QsrOrder, QsrStore, QsrView } from "./QsrTypes";

interface Props {
  initialView?: QsrView;
  autoDemo?: boolean;
}

function playOrderChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    // Ignore autoplay restrictions
  }
}

export function QsrWorkspace({ initialView = "kiosk", autoDemo = false }: Props) {
  const [unlocked, setUnlocked] = useState(autoDemo);
  const [view, setView] = useState<QsrView>(initialView);
  const [store, setStore] = useState<QsrStore | null>(null);
  const [menuItems, setMenuItems] = useState<QsrMenuItem[]>([]);
  const [orders, setOrders] = useState<QsrOrder[]>([]);
  const [mode, setMode] = useState<string>("supabase");
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevPreparingCountRef = useRef<number | null>(null);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch("/api/qsr/bootstrap", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.store) setStore(data.store);
      if (Array.isArray(data.menuItems)) setMenuItems(data.menuItems);
      if (Array.isArray(data.orders)) {
        const nextOrders = data.orders as QsrOrder[];
        const prepCount = nextOrders.filter((o) => o.kitchenStatus === "PREPARING").length;
        if (
          prevPreparingCountRef.current !== null &&
          prepCount > prevPreparingCountRef.current &&
          soundEnabled
        ) {
          playOrderChime();
        }
        prevPreparingCountRef.current = prepCount;
        setOrders(nextOrders);
      }
      if (data.mode) setMode(data.mode);
    } finally {
      setLoading(false);
    }
  }, [soundEnabled]);

  useEffect(() => {
    fetchBootstrap();
    const timer = setInterval(fetchBootstrap, 4000);
    return () => clearInterval(timer);
  }, [fetchBootstrap]);

  const handleOrderCreated = (order: QsrOrder) => {
    setOrders((prev) => [order, ...prev]);
    setStore((prev) => (prev ? { ...prev, nextTokenNumber: order.tokenNumber + 1 } : prev));
    if (soundEnabled) playOrderChime();
  };

  const handleStatusChange = async (orderId: string, kitchenStatus: string) => {
    const res = await fetch("/api/qsr/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, kitchenStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
    }
  };

  const navTabs: { id: QsrView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "kiosk", label: "Touch Kiosk", icon: MonitorSmartphone },
    { id: "pos", label: "Cashier POS", icon: Calculator },
    { id: "kds", label: "Kitchen KDS", icon: ChefHat },
    { id: "tv", label: "Pickup TV Board", icon: Tv },
    { id: "admin", label: "Manager Admin", icon: BarChart3 },
  ];

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0C12] px-4 py-12 text-white">
        <div className="w-full max-w-2xl rounded-3xl border border-[#2A2D3A] bg-[#141620] p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-3.5 py-1 text-xs font-extrabold text-[#FF7A3D]">
              <Zap className="h-3.5 w-3.5" />
              VIKRAFT QSR OS • Full Demo Software
            </span>
            <Link
              href="/qsr"
              className="inline-flex items-center gap-1 text-xs font-bold text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Overview
            </Link>
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            VIKRAFT Burger House — Live Outlet Portal
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Launch the complete 5-screen QSR Software with live database sync: Touch Kiosk,
            Cashier POS, Kitchen Display (KDS), Pickup TV Board, and Manager Admin.
          </p>

          <div className="mt-6 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              1-Click Demo Credentials
            </p>
            <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-[#141620] px-3 py-2">
                <span className="text-zinc-400">Outlet: </span>
                <strong className="text-white">{store?.name || "VIKRAFT Burger House"}</strong>
              </div>
              <div className="rounded-xl bg-[#141620] px-3 py-2">
                <span className="text-zinc-400">Demo PIN: </span>
                <strong className="font-mono text-emerald-400">AUTO-UNLOCKED</strong>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setView("kiosk");
                setUnlocked(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF7A3D] px-6 py-4 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/25 hover:bg-[#ff6a26]"
            >
              <KeyRound className="h-4 w-4" />
              1-Click Demo Login (Launch App)
            </button>
            <button
              type="button"
              onClick={() => {
                setView("admin");
                setUnlocked(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#2A2D3A] bg-[#1C1F2E] px-6 py-4 text-sm font-extrabold text-white hover:border-[#7C3AED]"
            >
              <BarChart3 className="h-4 w-4 text-[#7C3AED]" />
              Open Manager Admin
            </button>
          </div>

          <div className="mt-6 border-t border-[#2A2D3A] pt-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Or Jump Straight to a Dedicated Device Screen:
            </p>
            <div className="flex flex-wrap gap-2">
              {navTabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    setUnlocked(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs font-bold text-zinc-300 hover:border-white/30 hover:text-white"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FF7A3D]" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C12] text-white">
      {/* Sticky App Header */}
      <header className="sticky top-0 z-40 border-b border-[#2A2D3A] bg-[#0B0C12]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/qsr"
              className="rounded-xl border border-[#2A2D3A] bg-[#141620] p-2 text-zinc-400 hover:text-white"
              title="Back to VIKRAFT QSR page"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight text-white">
                  {store?.name || "VIKRAFT Burger House"}
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-400">
                  ● {mode === "supabase" ? "Supabase Live" : "Demo Live"}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">{store?.city || "Indiranagar, Bengaluru"}</p>
            </div>
          </div>

          {/* Screen Switcher */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {navTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                  view === id
                    ? "bg-[#FF7A3D] text-white shadow-md shadow-[#FF7A3D]/25"
                    : "bg-[#141620] text-zinc-300 hover:bg-[#1C1F2E] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <a
              href={`/qsr-app?view=${view}&demo=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-[#2A2D3A] bg-[#141620] px-3 py-2 text-xs font-bold text-zinc-300 hover:border-white/30 hover:text-white"
              title="Open this screen in a new tab/monitor"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Pop Out
            </a>
            <button
              type="button"
              onClick={fetchBootstrap}
              className="rounded-xl border border-[#2A2D3A] bg-[#141620] p-2 text-zinc-300 hover:text-white"
              title="Sync now"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {loading || !store ? (
          <div className="rounded-3xl border border-[#2A2D3A] bg-[#141620] p-12 text-center text-sm text-zinc-400">
            Loading VIKRAFT QSR OS...
          </div>
        ) : (
          <>
            {view === "kiosk" && (
              <QsrTouchKiosk
                store={store}
                menuItems={menuItems}
                onOrderCreated={handleOrderCreated}
              />
            )}
            {view === "pos" && (
              <QsrPosCounter
                store={store}
                menuItems={menuItems}
                onOrderCreated={handleOrderCreated}
              />
            )}
            {view === "kds" && (
              <QsrKitchenKds
                store={store}
                orders={orders}
                onStatusChange={handleStatusChange}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
              />
            )}
            {view === "tv" && <QsrPickupBoard store={store} orders={orders} />}
            {view === "admin" && (
              <QsrManagerAdmin
                store={store}
                menuItems={menuItems}
                orders={orders}
                onRefresh={fetchBootstrap}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
