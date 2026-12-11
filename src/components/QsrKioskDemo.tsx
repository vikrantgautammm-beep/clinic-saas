"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChefHat,
  Flame,
  Monitor,
  Plus,
  Minus,
  QrCode,
  ShoppingBag,
  Sparkles,
  TabletSmartphone,
  Tv,
  Utensils,
} from "lucide-react";

type ScreenTab = "kiosk" | "kds" | "tv";
type DietFilter = "ALL" | "VEG" | "NON_VEG";
type Category = "All" | "Burgers" | "Combos" | "Sides" | "Drinks";

interface MenuItem {
  id: string;
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  veg: boolean;
  bestseller?: boolean;
  desc: string;
}

interface QsrOrder {
  token: number;
  mode: "Dine-In" | "Takeaway";
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: "PREPARING" | "READY";
  time: string;
}

const MENU: MenuItem[] = [
  {
    id: "m1",
    name: "Crispy Herb Burger",
    category: "Burgers",
    price: 149,
    veg: true,
    bestseller: true,
    desc: "Crunchy herb patty, melted cheddar & chipotle mayo",
  },
  {
    id: "m2",
    name: "Smoky Peri-Peri Chicken Burger",
    category: "Burgers",
    price: 199,
    veg: false,
    bestseller: true,
    desc: "Flame-grilled fillet, peri-peri glaze & lettuce",
  },
  {
    id: "m3",
    name: "King Crunch Meal Combo",
    category: "Combos",
    price: 299,
    veg: true,
    bestseller: true,
    desc: "Crispy Herb Burger + Medium Fries + Chilled Cola",
  },
  {
    id: "m4",
    name: "Fiery Bucket (6 Pc Wings + Dip)",
    category: "Combos",
    price: 349,
    veg: false,
    desc: "Crispy hot wings with smoky garlic & peri-peri dips",
  },
  {
    id: "m5",
    name: "Loaded Peri-Peri Fries",
    category: "Sides",
    price: 119,
    veg: true,
    desc: "Golden fries tossed in peri-peri spice + cheese drizzle",
  },
  {
    id: "m6",
    name: "Belgian Choco Shake",
    category: "Drinks",
    price: 129,
    veg: true,
    desc: "Thick dark chocolate shake topped with cocoa",
  },
];

const INITIAL_ORDERS: QsrOrder[] = [
  {
    token: 104,
    mode: "Takeaway",
    items: [{ name: "King Crunch Meal Combo", qty: 1, price: 299 }],
    total: 299,
    status: "READY",
    time: "1 min ago",
  },
  {
    token: 105,
    mode: "Dine-In",
    items: [
      { name: "Smoky Peri-Peri Chicken Burger", qty: 2, price: 199 },
      { name: "Loaded Peri-Peri Fries", qty: 1, price: 119 },
    ],
    total: 517,
    status: "READY",
    time: "Just now",
  },
  {
    token: 106,
    mode: "Dine-In",
    items: [{ name: "Fiery Bucket (6 Pc Wings + Dip)", qty: 1, price: 349 }],
    total: 349,
    status: "PREPARING",
    time: "2 mins ago",
  },
  {
    token: 107,
    mode: "Takeaway",
    items: [
      { name: "Crispy Herb Burger", qty: 2, price: 149 },
      { name: "Belgian Choco Shake", qty: 2, price: 129 },
    ],
    total: 556,
    status: "PREPARING",
    time: "1 min ago",
  },
];

export function QsrKioskDemo() {
  const [activeScreen, setActiveScreen] = useState<ScreenTab>("kiosk");
  const [orderMode, setOrderMode] = useState<"Dine-In" | "Takeaway">("Dine-In");
  const [dietFilter, setDietFilter] = useState<DietFilter>("ALL");
  const [category, setCategory] = useState<Category>("All");
  const [cart, setCart] = useState<Record<string, number>>({ m1: 1 });
  const [orders, setOrders] = useState<QsrOrder[]>(INITIAL_ORDERS);
  const [nextToken, setNextToken] = useState(108);
  const [lastPlacedToken, setLastPlacedToken] = useState<number | null>(null);
  const [upsellAdded, setUpsellAdded] = useState(false);

  const visibleMenu = MENU.filter((item) => {
    if (dietFilter === "VEG" && !item.veg) return false;
    if (dietFilter === "NON_VEG" && item.veg) return false;
    if (category !== "All" && item.category !== category) return false;
    return true;
  });

  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = MENU.find((m) => m.id === id)!;
      return { ...item, qty };
    });

  const subtotal =
    cartEntries.reduce((acc, item) => acc + item.price * item.qty, 0) +
    (upsellAdded ? 89 : 0);
  const gst = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + gst;

  function adjustQty(id: string, delta: number) {
    setLastPlacedToken(null);
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  }

  function handlePlaceOrder() {
    if (cartEntries.length === 0) return;
    const token = nextToken;
    const orderItems = cartEntries.map((c) => ({
      name: c.name,
      qty: c.qty,
      price: c.price,
    }));
    if (upsellAdded) {
      orderItems.push({ name: "Combo Upgrade (Fries + Coke)", qty: 1, price: 89 });
    }

    const newOrder: QsrOrder = {
      token,
      mode: orderMode,
      items: orderItems,
      total: grandTotal,
      status: "PREPARING",
      time: "Just placed",
    };

    setOrders((prev) => [newOrder, ...prev]);
    setNextToken((t) => t + 1);
    setLastPlacedToken(token);
    setCart({});
    setUpsellAdded(false);
  }

  function toggleOrderReady(token: number) {
    setOrders((prev) =>
      prev.map((o) =>
        o.token === token
          ? { ...o, status: o.status === "PREPARING" ? "READY" : "PREPARING" }
          : o
      )
    );
  }

  const preparingOrders = orders.filter((o) => o.status === "PREPARING");
  const readyOrders = orders.filter((o) => o.status === "READY");

  return (
    <section id="qsr-demo" className="mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-20">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7A3D]">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive Live Sample
          </span>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Try All 3 Connected QSR Screens Live
          </h2>
          <p className="max-w-2xl text-sm text-[#9CA3AF] sm:text-base">
            Place an order on the Touch Kiosk, mark it Ready in the Kitchen (KDS), and watch the
            Token Number flip live on the Pickup TV!
          </p>
        </div>

        {/* 3-Screen Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveScreen("kiosk")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeScreen === "kiosk"
                ? "bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
            }`}
          >
            <TabletSmartphone className="h-4 w-4" />
            1. Touch Kiosk
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen("kds")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeScreen === "kds"
                ? "bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
            }`}
          >
            <ChefHat className="h-4 w-4" />
            2. Kitchen KDS ({preparingOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen("tv")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
              activeScreen === "tv"
                ? "bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/30"
                : "border border-[#2A2D3A] bg-[#171821] text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Tv className="h-4 w-4" />
            3. Pickup TV ({readyOrders.length} Ready)
          </button>
        </div>
      </div>

      {/* SCREEN 1: SELF-ORDERING TOUCH KIOSK */}
      {activeScreen === "kiosk" && (
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#2A2D3A] bg-[#171821] p-4 sm:p-7 lg:grid-cols-12">
          {/* Left: Kiosk Menu */}
          <div className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2D3A] pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF7A3D] text-white">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-white">
                    BURGER CRAFT KIOSK #01
                  </div>
                  <div className="text-[11px] text-[#9CA3AF]">
                    Tap items to customize &amp; pay via UPI
                  </div>
                </div>
              </div>

              {/* Dine-in / Takeaway */}
              <div className="inline-flex rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-1">
                {(["Dine-In", "Takeaway"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setOrderMode(m)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      orderMode === m ? "bg-[#7C3AED] text-white" : "text-[#9CA3AF]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Category + Veg Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(["All", "Burgers", "Combos", "Sides", "Drinks"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      category === cat
                        ? "bg-[#FF7A3D] text-white"
                        : "border border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: "ALL", label: "All" },
                    { id: "VEG", label: "Veg Only" },
                    { id: "NON_VEG", label: "Non-Veg" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDietFilter(d.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      dietFilter === d.id
                        ? "border-[#7C3AED] bg-[#7C3AED]/20 text-white"
                        : "border-[#2A2D3A] bg-[#0B0C12] text-[#9CA3AF]"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Food Grid */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {visibleMenu.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      qty > 0
                        ? "border-[#7C3AED] bg-[#0B0C12]"
                        : "border-[#2A2D3A] bg-[#0B0C12]/80 hover:border-[#7C3AED]/50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
                            item.veg ? "border-emerald-500" : "border-rose-500"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              item.veg ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                          />
                        </span>
                        {item.bestseller && (
                          <span className="rounded-full bg-[#FF7A3D]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#FF7A3D]">
                            Bestseller
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 text-base font-bold text-white">{item.name}</h4>
                      <p className="mt-0.5 text-xs text-[#9CA3AF]">{item.desc}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-mono text-base font-extrabold text-white">
                        ₹{item.price}
                      </span>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => adjustQty(item.id, 1)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#6D28D9]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-2 rounded-xl border border-[#7C3AED] bg-[#171821] px-2 py-1">
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, -1)}
                            className="p-0.5 text-white hover:text-[#FF7A3D]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-mono text-xs font-bold text-white">{qty}</span>
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, 1)}
                            className="p-0.5 text-white hover:text-[#FF7A3D]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Kiosk Cart, Smart Combo Upsell & Token Generator */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-5 lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <ShoppingBag className="h-4 w-4 text-[#FF7A3D]" />
                  Your Order ({orderMode})
                </div>
                <span className="font-mono text-xs font-bold text-[#9CA3AF]">
                  Next Token #{nextToken}
                </span>
              </div>

              {lastPlacedToken !== null && (
                <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                    Order Sent to Kitchen!
                  </div>
                  <div className="font-mono text-3xl font-extrabold text-white">
                    TOKEN #{lastPlacedToken}
                  </div>
                  <div className="flex justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveScreen("kds")}
                      className="rounded-lg bg-[#7C3AED] px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      Open Kitchen KDS →
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveScreen("tv")}
                      className="rounded-lg border border-[#2A2D3A] bg-[#171821] px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                      View Pickup TV
                    </button>
                  </div>
                </div>
              )}

              {cartEntries.length === 0 && lastPlacedToken === null ? (
                <div className="py-10 text-center text-xs text-[#9CA3AF]">
                  Tap <span className="font-bold text-white">+ Add</span> on any burger or combo to
                  test kiosk ordering.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {cartEntries.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">
                        {c.qty}× {c.name}
                      </span>
                      <span className="font-mono font-bold text-[#9CA3AF]">
                        ₹{c.price * c.qty}
                      </span>
                    </div>
                  ))}

                  {cartEntries.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUpsellAdded((v) => !v)}
                      className={`mt-2 flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition ${
                        upsellAdded
                          ? "border-[#FF7A3D] bg-[#FF7A3D]/15 text-white"
                          : "border-dashed border-[#7C3AED]/60 bg-[#171821] text-slate-200 hover:border-[#7C3AED]"
                      }`}
                    >
                      <div>
                        <div className="font-bold">Make it a Meal (+Fries &amp; Coke)</div>
                        <div className="text-[10px] text-[#9CA3AF]">Smart Kiosk Upsell</div>
                      </div>
                      <span className="font-mono font-extrabold text-[#FF7A3D]">
                        {upsellAdded ? "Added ✓" : "+ ₹89"}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {cartEntries.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-[#2A2D3A] pt-4">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#9CA3AF]">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#9CA3AF]">
                    <span>GST (5%)</span>
                    <span className="font-mono">₹{gst}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-white pt-1">
                    <span>Total Pay</span>
                    <span className="font-mono text-[#FF7A3D]">₹{grandTotal}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#7C3AED]/30 transition hover:bg-[#6D28D9]"
                >
                  <QrCode className="h-4 w-4" />
                  Pay ₹{grandTotal} &amp; Get Token #{nextToken}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCREEN 2: KITCHEN DISPLAY SYSTEM (KDS) */}
      {activeScreen === "kds" && (
        <div className="rounded-3xl border border-[#2A2D3A] bg-[#171821] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2D3A] pb-4">
            <div className="flex items-center gap-2.5">
              <ChefHat className="h-5 w-5 text-[#FF7A3D]" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Kitchen Display System (KDS) — Live Orders
                </h3>
                <p className="text-xs text-[#9CA3AF]">
                  Tap &ldquo;Mark Ready&rdquo; on any ticket to flash it on the Pickup TV screen.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen("tv")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white"
            >
              <Monitor className="h-3.5 w-3.5" />
              Open Pickup TV Board →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {orders.map((o) => (
              <div
                key={o.token}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  o.status === "READY"
                    ? "border-emerald-500/50 bg-emerald-500/10"
                    : "border-[#FF7A3D]/60 bg-[#0B0C12]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xl font-extrabold text-white">
                      #{o.token}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        o.status === "READY"
                          ? "bg-emerald-500 text-white"
                          : "bg-[#FF7A3D]/20 text-[#FF7A3D]"
                      }`}
                    >
                      {o.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-[#9CA3AF]">
                    <Utensils className="h-3 w-3" />
                    {o.mode} · {o.time}
                  </div>
                  <ul className="mt-3 space-y-1.5 border-t border-[#2A2D3A] pt-3 text-xs text-slate-200">
                    {o.items.map((it, idx) => (
                      <li key={idx} className="flex justify-between">
                        <span>
                          <strong className="text-white">{it.qty}×</strong> {it.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => toggleOrderReady(o.token)}
                  className={`mt-4 w-full rounded-xl py-2.5 text-xs font-extrabold text-white transition ${
                    o.status === "PREPARING"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "border border-[#2A2D3A] bg-[#171821] hover:border-[#FF7A3D]"
                  }`}
                >
                  {o.status === "PREPARING" ? "Mark Ready for Pickup ✅" : "Move Back to Preparing"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 3: LIVE PICKUP TOKEN DISPLAY BOARD (TV SCREEN) */}
      {activeScreen === "tv" && (
        <div className="overflow-hidden rounded-3xl border-4 border-[#2A2D3A] bg-[#0B0C12] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#2A2D3A] bg-[#171821] px-6 py-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-display text-lg font-bold text-white">
                ORDER PICKUP STATUS
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-[#9CA3AF]">
              POWERED BY VIKRAFT QSR
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#2A2D3A] md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Preparing */}
            <div className="p-6 sm:p-8">
              <div className="mb-4 text-xs font-extrabold uppercase tracking-widest text-[#FF7A3D]">
                Preparing ({preparingOrders.length})
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {preparingOrders.map((o) => (
                  <div
                    key={o.token}
                    className="rounded-2xl border border-[#2A2D3A] bg-[#171821] py-5 text-center"
                  >
                    <div className="font-mono text-3xl font-extrabold text-white">
                      #{o.token}
                    </div>
                    <div className="mt-1 text-[10px] font-bold text-[#9CA3AF]">{o.mode}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ready for Pickup */}
            <div className="bg-emerald-500/[0.06] p-6 sm:p-8">
              <div className="mb-4 text-xs font-extrabold uppercase tracking-widest text-emerald-400">
                Please Collect — Ready ({readyOrders.length})
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {readyOrders.map((o) => (
                  <div
                    key={o.token}
                    className="rounded-2xl border-2 border-emerald-500 bg-emerald-600 py-5 text-center shadow-lg shadow-emerald-600/25"
                  >
                    <div className="font-mono text-3xl font-extrabold text-white">
                      #{o.token}
                    </div>
                    <div className="mt-1 text-[10px] font-bold text-emerald-100">{o.mode}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
