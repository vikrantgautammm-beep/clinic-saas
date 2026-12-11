"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  QrCode,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Utensils,
} from "lucide-react";
import {
  formatInr,
  printThermalReceipt,
  type QsrMenuItem,
  type QsrOrder,
  type QsrStore,
} from "./QsrTypes";

interface Props {
  store: QsrStore;
  menuItems: QsrMenuItem[];
  onOrderCreated: (order: QsrOrder) => void;
}

export function QsrTouchKiosk({ store, menuItems, onOrderCreated }: Props) {
  const [orderType, setOrderType] = useState<"DINE_IN" | "TAKEAWAY">("DINE_IN");
  const [dietFilter, setDietFilter] = useState<"ALL" | "VEG" | "NON_VEG">("ALL");
  const [category, setCategory] = useState<string>("All");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "CASH">("UPI");
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<QsrOrder | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(menuItems.map((m) => m.category)));
    return ["All", ...cats];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (dietFilter === "VEG" && !item.isVeg) return false;
      if (dietFilter === "NON_VEG" && item.isVeg) return false;
      return true;
    });
  }, [menuItems, category, dietFilter]);

  const upsellItems = useMemo(
    () => menuItems.filter((m) => m.isUpsell && m.isAvailable && !cart[m.id]).slice(0, 3),
    [menuItems, cart]
  );

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = menuItems.find((m) => m.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter(Boolean) as { item: QsrMenuItem; qty: number }[];
  }, [cart, menuItems]);

  const subtotal = useMemo(
    () => cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0),
    [cartEntries]
  );
  const gstAmount = Math.round(subtotal * (store.gstRate / 100) * 100) / 100;
  const totalAmount = Math.round((subtotal + gstAmount) * 100) / 100;
  const totalCount = cartEntries.reduce((s, e) => s + e.qty, 0);

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const placeOrder = async () => {
    if (cartEntries.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/qsr/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "KIOSK",
          orderType,
          customerName: customerName.trim() || "Kiosk Guest",
          paymentMethod,
          items: cartEntries.map(({ item, qty }) => ({
            name: item.name,
            qty,
            price: item.price,
            isVeg: item.isVeg,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setCompletedOrder(data.order);
        onOrderCreated(data.order);
        setCart({});
        setCustomerName("");
        setPaymentModal(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-500/40 bg-[#141620] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-400">
          Order Sent to Kitchen KDS
        </p>
        <div className="my-4 inline-block rounded-2xl border-2 border-[#FF7A3D] bg-[#FF7A3D]/10 px-8 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Your Pickup Token</p>
          <p className="font-mono text-5xl font-black text-white">
            {store.tokenPrefix}
            {completedOrder.tokenNumber}
          </p>
        </div>
        <p className="text-sm text-zinc-300">
          {completedOrder.orderType === "DINE_IN" ? "Dine-In" : "Takeaway"} • Paid{" "}
          <span className="font-bold text-white">{formatInr(completedOrder.totalAmount)}</span> via{" "}
          {completedOrder.paymentMethod}
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          Order ID: {completedOrder.orderNumber} • Watch the Pickup TV Board!
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => printThermalReceipt(store, completedOrder)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2A2D3A] bg-[#1C1F2E] px-5 py-3 text-sm font-bold text-white hover:border-white/30"
          >
            <Printer className="h-4 w-4 text-[#FF7A3D]" />
            Print Thermal Receipt
          </button>
          <button
            type="button"
            onClick={() => setCompletedOrder(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A3D] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/30 hover:bg-[#ff6a26]"
          >
            Start New Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      {/* Left: Kiosk Menu */}
      <div className="space-y-5">
        {/* Top Bar: Dine-In/Takeaway + Diet Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOrderType("DINE_IN")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                orderType === "DINE_IN"
                  ? "bg-[#FF7A3D] text-white shadow-md shadow-[#FF7A3D]/25"
                  : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
              }`}
            >
              <Utensils className="h-3.5 w-3.5" />
              Dine-In
            </button>
            <button
              type="button"
              onClick={() => setOrderType("TAKEAWAY")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                orderType === "TAKEAWAY"
                  ? "bg-[#FF7A3D] text-white shadow-md shadow-[#FF7A3D]/25"
                  : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Takeaway
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl bg-[#1C1F2E] p-1">
            {(["ALL", "VEG", "NON_VEG"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setDietFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  dietFilter === f
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {f === "ALL" ? "All Items" : f === "VEG" ? "🟢 Pure Veg" : "🔴 Non-Veg"}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${
                category === cat
                  ? "bg-[#7C3AED] text-white shadow-md shadow-[#7C3AED]/30"
                  : "border border-[#2A2D3A] bg-[#141620] text-zinc-300 hover:border-white/25"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredMenu.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  item.isAvailable
                    ? "border-[#2A2D3A] bg-[#141620] hover:border-[#FF7A3D]/50"
                    : "border-[#2A2D3A]/60 bg-[#141620]/50 opacity-60"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C1F2E] text-2xl">
                      {item.emoji}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        item.isVeg
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                          : "border-rose-500/40 bg-rose-500/10 text-rose-400"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          item.isVeg ? "bg-emerald-400" : "bg-rose-400"
                        }`}
                      />
                      {item.isVeg ? "VEG" : "NON-VEG"}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{item.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between pt-2">
                  <div>
                    <p className="text-base font-black text-white">{formatInr(item.price)}</p>
                    <p className="text-[10px] text-zinc-500">~{item.prepTimeMin} mins</p>
                  </div>

                  {!item.isAvailable ? (
                    <span className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-400">
                      Sold Out
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FF7A3D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#ff6a26]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-[#FF7A3D]/40 bg-[#FF7A3D]/15 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="rounded-lg p-1 text-white hover:bg-white/10"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[20px] text-center text-sm font-black text-white">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="rounded-lg p-1 text-white hover:bg-white/10"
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

      {/* Right: Touch Cart & Checkout */}
      <div className="flex h-fit flex-col rounded-3xl border border-[#2A2D3A] bg-[#141620] p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Your Kiosk Tray
            </p>
            <h2 className="text-lg font-black text-white">
              {totalCount} {totalCount === 1 ? "Item" : "Items"} •{" "}
              {orderType === "DINE_IN" ? "Dine-In" : "Takeaway"}
            </h2>
          </div>
          {totalCount > 0 && (
            <button
              type="button"
              onClick={() => setCart({})}
              className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-rose-400"
              title="Clear cart"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your Name (optional, e.g. Rahul)"
            className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF7A3D] focus:outline-none"
          />
        </div>

        {cartEntries.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-400">
            Tap any burger, combo, or drink to start your order.
          </div>
        ) : (
          <div className="mt-4 max-h-[260px] space-y-2.5 overflow-y-auto pr-1">
            {cartEntries.map(({ item, qty }) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {item.emoji} {item.name}
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {formatInr(item.price)} × {qty} ={" "}
                    <span className="font-bold text-white">{formatInr(item.price * qty)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    className="rounded-lg bg-[#1C1F2E] p-1 text-zinc-300 hover:text-white"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    className="rounded-lg bg-[#1C1F2E] p-1 text-zinc-300 hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Smart Upsell Strip */}
        {upsellItems.length > 0 && (
          <div className="mt-4 rounded-2xl border border-[#7C3AED]/30 bg-[#7C3AED]/10 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-violet-300">
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A3D]" />
              Complete Your Meal
            </p>
            <div className="mt-2 space-y-1.5">
              {upsellItems.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-zinc-200">
                    {u.emoji} {u.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(u.id, 1)}
                    className="shrink-0 rounded-lg bg-[#7C3AED] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#6D28D9]"
                  >
                    + {formatInr(u.price)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Totals */}
        <div className="mt-4 space-y-1.5 border-t border-[#2A2D3A] pt-3 text-xs">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatInr(subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>GST ({store.gstRate}%)</span>
            <span>{formatInr(gstAmount)}</span>
          </div>
          <div className="flex justify-between pt-1 text-base font-black text-white">
            <span>Payable Total</span>
            <span>{formatInr(totalAmount)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={cartEntries.length === 0}
          onClick={() => setPaymentModal(true)}
          className="mt-4 w-full rounded-2xl bg-[#FF7A3D] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#FF7A3D]/25 transition hover:bg-[#ff6a26] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Pay {formatInr(totalAmount)} & Get Token →
        </button>
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#2A2D3A] bg-[#141620] p-6 shadow-2xl">
            <h3 className="text-xl font-black text-white">Choose Payment Method</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Total Payable: <span className="font-bold text-white">{formatInr(totalAmount)}</span>
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "UPI", label: "UPI QR", icon: QrCode },
                  { id: "CARD", label: "Card Tap", icon: CreditCard },
                  { id: "CASH", label: "Pay at Counter", icon: Store },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-xs font-bold transition ${
                    paymentMethod === id
                      ? "border-[#FF7A3D] bg-[#FF7A3D]/15 text-white"
                      : "border-[#2A2D3A] bg-[#0B0C12] text-zinc-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-5 w-5 text-[#FF7A3D]" />
                  {label}
                </button>
              ))}
            </div>

            {paymentMethod === "UPI" && (
              <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#2A2D3A] bg-[#0B0C12] p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-black">
                  <QrCode className="h-11 w-11" />
                </div>
                <div className="text-xs text-zinc-300">
                  <p className="font-bold text-white">Instant UPI Scan</p>
                  <p className="mt-0.5 text-zinc-400">
                    Click Confirm below to simulate instant UPI payment verification &amp; print
                    your token.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setPaymentModal(false)}
                className="flex-1 rounded-xl border border-[#2A2D3A] py-3 text-xs font-bold text-zinc-300 hover:bg-white/5"
              >
                Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={placeOrder}
                className="flex-1 rounded-xl bg-emerald-600 py-3 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {submitting ? "Processing..." : `Confirm & Generate Token`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
