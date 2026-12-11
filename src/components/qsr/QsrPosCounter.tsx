"use client";

import React, { useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  ShoppingBag,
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

export function QsrPosCounter({ store, menuItems, onOrderCreated }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [orderType, setOrderType] = useState<"DINE_IN" | "TAKEAWAY">("TAKEAWAY");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [discount, setDiscount] = useState<string>("0");
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<QsrOrder | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(menuItems.map((m) => m.category)))],
    [menuItems]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((m) => {
      if (category !== "All" && m.category !== category) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [menuItems, category, search]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = menuItems.find((m) => m.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter(Boolean) as { item: QsrMenuItem; qty: number }[];
  }, [cart, menuItems]);

  const subtotal = useMemo(
    () => cartEntries.reduce((s, e) => s + e.item.price * e.qty, 0),
    [cartEntries]
  );
  const numericDiscount = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const taxable = Math.max(0, subtotal - numericDiscount);
  const gstAmount = Math.round(taxable * (store.gstRate / 100) * 100) / 100;
  const totalAmount = Math.round((taxable + gstAmount) * 100) / 100;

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

  const settleOrder = async (method: "CASH" | "UPI" | "CARD") => {
    if (cartEntries.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/qsr/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "POS",
          orderType,
          customerName: customerName.trim() || "Counter Guest",
          customerPhone: customerPhone.trim(),
          discount: numericDiscount,
          paymentMethod: method,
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
        setLastOrder(data.order);
        onOrderCreated(data.order);
        setCart({});
        setCustomerName("");
        setCustomerPhone("");
        setDiscount("0");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_390px]">
      {/* Left: Fast POS Grid */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-3.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search burger, fries, coffee..."
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                  category === c
                    ? "bg-[#7C3AED] text-white"
                    : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!item.isAvailable}
                onClick={() => updateQty(item.id, 1)}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                  !item.isAvailable
                    ? "cursor-not-allowed border-[#2A2D3A]/50 bg-[#141620]/40 opacity-50"
                    : qty > 0
                      ? "border-[#7C3AED] bg-[#7C3AED]/15"
                      : "border-[#2A2D3A] bg-[#141620] hover:border-white/30"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.emoji}</span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        item.isVeg ? "bg-emerald-400" : "bg-rose-400"
                      }`}
                    />
                    <span className="truncate text-xs font-bold text-white">{item.name}</span>
                  </div>
                  <p className="mt-1 text-xs font-black text-[#FF7A3D]">
                    {item.isAvailable ? formatInr(item.price) : "Sold Out"}
                  </p>
                </div>
                {qty > 0 && (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-xs font-black text-white">
                    {qty}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Cashier Billing Register */}
      <div className="flex h-fit flex-col rounded-3xl border border-[#2A2D3A] bg-[#141620] p-5">
        <div className="flex items-center justify-between border-b border-[#2A2D3A] pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Cashier POS Register
            </p>
            <h2 className="text-base font-black text-white">Next Token: {store.tokenPrefix}{store.nextTokenNumber}</h2>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setOrderType("DINE_IN")}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                orderType === "DINE_IN" ? "bg-[#FF7A3D] text-white" : "bg-[#1C1F2E] text-zinc-400"
              }`}
            >
              <Utensils className="mr-1 inline h-3 w-3" />
              Dine-In
            </button>
            <button
              type="button"
              onClick={() => setOrderType("TAKEAWAY")}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                orderType === "TAKEAWAY" ? "bg-[#FF7A3D] text-white" : "bg-[#1C1F2E] text-zinc-400"
              }`}
            >
              <ShoppingBag className="mr-1 inline h-3 w-3" />
              Takeaway
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer Name"
            className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none"
          />
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        {/* Cart Items */}
        <div className="mt-3 max-h-[220px] space-y-2 overflow-y-auto pr-1">
          {cartEntries.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Click menu tiles on the left to build a bill.
            </p>
          ) : (
            cartEntries.map(({ item, qty }) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">{item.name}</p>
                  <p className="text-[11px] text-zinc-400">
                    {formatInr(item.price)} × {qty}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    className="rounded bg-[#1C1F2E] p-1 text-zinc-300 hover:text-white"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    className="rounded bg-[#1C1F2E] p-1 text-zinc-300 hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -qty)}
                    className="ml-1 rounded p-1 text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Discount & Summary */}
        <div className="mt-4 space-y-2 border-t border-[#2A2D3A] pt-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-zinc-400">Flat Discount (₹)</span>
            <input
              type="number"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-24 rounded-lg border border-[#2A2D3A] bg-[#0B0C12] px-2.5 py-1 text-right text-xs font-bold text-white focus:border-[#7C3AED] focus:outline-none"
            />
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatInr(subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>GST ({store.gstRate}%)</span>
            <span>{formatInr(gstAmount)}</span>
          </div>
          <div className="flex justify-between pt-1 text-base font-black text-white">
            <span>Net Payable</span>
            <span>{formatInr(totalAmount)}</span>
          </div>
        </div>

        {/* Tender Buttons */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={cartEntries.length === 0 || submitting}
            onClick={() => settleOrder("CASH")}
            className="flex flex-col items-center gap-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            <Banknote className="h-4 w-4" />
            Cash
          </button>
          <button
            type="button"
            disabled={cartEntries.length === 0 || submitting}
            onClick={() => settleOrder("UPI")}
            className="flex flex-col items-center gap-1 rounded-xl bg-[#7C3AED] py-2.5 text-xs font-extrabold text-white hover:bg-[#6D28D9] disabled:opacity-40"
          >
            <QrCode className="h-4 w-4" />
            UPI
          </button>
          <button
            type="button"
            disabled={cartEntries.length === 0 || submitting}
            onClick={() => settleOrder("CARD")}
            className="flex flex-col items-center gap-1 rounded-xl bg-[#FF7A3D] py-2.5 text-xs font-extrabold text-white hover:bg-[#ff6a26] disabled:opacity-40"
          >
            <CreditCard className="h-4 w-4" />
            Card
          </button>
        </div>

        {lastOrder && (
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5">
            <div>
              <p className="text-xs font-extrabold text-emerald-300">
                Token {store.tokenPrefix}
                {lastOrder.tokenNumber} Sent to Kitchen!
              </p>
              <p className="text-[11px] text-zinc-400">
                {formatInr(lastOrder.totalAmount)} • {lastOrder.paymentMethod}
              </p>
            </div>
            <button
              type="button"
              onClick={() => printThermalReceipt(store, lastOrder)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
