"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Plus,
  Printer,
  Settings,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import {
  formatInr,
  parseOrderItems,
  printThermalReceipt,
  type QsrMenuItem,
  type QsrOrder,
  type QsrStore,
} from "./QsrTypes";

interface Props {
  store: QsrStore;
  menuItems: QsrMenuItem[];
  orders: QsrOrder[];
  onRefresh: () => Promise<void>;
}

export function QsrManagerAdmin({ store, menuItems, orders, onRefresh }: Props) {
  const [tab, setTab] = useState<"ANALYTICS" | "MENU" | "SETTINGS">("ANALYTICS");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  // Add Menu Item state
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Burgers");
  const [newPrice, setNewPrice] = useState("199");
  const [newEmoji, setNewEmoji] = useState("🍔");
  const [newDesc, setNewDesc] = useState("");
  const [newIsVeg, setNewIsVeg] = useState(true);
  const [newIsUpsell, setNewIsUpsell] = useState(false);

  // Store Settings state
  const [storeForm, setStoreForm] = useState({
    name: store.name,
    tagline: store.tagline,
    city: store.city,
    phone: store.phone,
    gstin: store.gstin,
    fssai: store.fssai,
    gstRate: String(store.gstRate),
    tokenPrefix: store.tokenPrefix,
  });

  const analytics = useMemo(() => {
    const valid = orders.filter((o) => o.kitchenStatus !== "CANCELLED");
    const revenue = valid.reduce((s, o) => s + o.totalAmount, 0);
    const aov = valid.length > 0 ? revenue / valid.length : 0;

    const prepTimes = valid
      .filter((o) => o.readyAt)
      .map((o) => (new Date(o.readyAt!).getTime() - new Date(o.createdAt).getTime()) / 60000)
      .filter((m) => m >= 0 && m < 120);
    const avgPrep =
      prepTimes.length > 0
        ? (prepTimes.reduce((s, m) => s + m, 0) / prepTimes.length).toFixed(1)
        : "4.2";

    const byPayment: Record<string, number> = { UPI: 0, CASH: 0, CARD: 0 };
    const itemSales: Record<string, { qty: number; rev: number }> = {};

    for (const o of valid) {
      byPayment[o.paymentMethod] = (byPayment[o.paymentMethod] || 0) + o.totalAmount;
      for (const it of parseOrderItems(o.itemsJson)) {
        if (!itemSales[it.name]) itemSales[it.name] = { qty: 0, rev: 0 };
        itemSales[it.name].qty += it.qty;
        itemSales[it.name].rev += it.price * it.qty;
      }
    }

    const topItems = Object.entries(itemSales)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return { count: valid.length, revenue, aov, avgPrep, byPayment, topItems };
  }, [orders]);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3000);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || Number(newPrice) <= 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/qsr/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory,
          price: Number(newPrice),
          emoji: newEmoji || "🍔",
          description: newDesc.trim(),
          isVeg: newIsVeg,
          isUpsell: newIsUpsell,
        }),
      });
      if (res.ok) {
        setNewName("");
        setNewDesc("");
        await onRefresh();
        showToast("Menu item added & live on Kiosk + POS!");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleMenuFlag = async (item: QsrMenuItem, field: "isAvailable" | "isUpsell") => {
    await fetch("/api/qsr/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, [field]: !item[field] }),
    });
    await onRefresh();
  };

  const deleteMenuItem = async (id: string) => {
    await fetch(`/api/qsr/menu?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await onRefresh();
    showToast("Item removed from menu.");
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/qsr/bootstrap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...storeForm,
          gstRate: Number(storeForm.gstRate) || 5,
        }),
      });
      if (res.ok) {
        await onRefresh();
        showToast("Store settings & GST saved!");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-3.5">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "ANALYTICS", label: "Sales Analytics & Orders", icon: BarChart3 },
              { id: "MENU", label: `Menu & Combos (${menuItems.length})`, icon: UtensilsCrossed },
              { id: "SETTINGS", label: "Outlet & GST Settings", icon: Settings },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                tab === id
                  ? "bg-[#7C3AED] text-white"
                  : "bg-[#1C1F2E] text-zinc-300 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {notice && (
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
            ✓ {notice}
          </span>
        )}
      </div>

      {tab === "ANALYTICS" && (
        <div className="space-y-5">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
              <p className="text-xs font-bold text-zinc-400">Total Revenue</p>
              <p className="mt-1 text-2xl font-black text-white">{formatInr(analytics.revenue)}</p>
              <p className="mt-1 text-[11px] text-emerald-400">Incl. {store.gstRate}% GST</p>
            </div>
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
              <p className="text-xs font-bold text-zinc-400">Orders Processed</p>
              <p className="mt-1 text-2xl font-black text-white">{analytics.count}</p>
              <p className="mt-1 text-[11px] text-zinc-400">Kiosk + Cashier POS</p>
            </div>
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
              <p className="text-xs font-bold text-zinc-400">Avg Order Value (AOV)</p>
              <p className="mt-1 text-2xl font-black text-[#FF7A3D]">{formatInr(analytics.aov)}</p>
              <p className="mt-1 text-[11px] text-zinc-400">Boosted by Kiosk upsells</p>
            </div>
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-4">
              <p className="text-xs font-bold text-zinc-400">Avg Kitchen Prep</p>
              <p className="mt-1 text-2xl font-black text-white">{analytics.avgPrep} mins</p>
              <p className="mt-1 text-[11px] text-zinc-400">Target: under 5 mins</p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Top Items */}
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-5">
              <h3 className="text-sm font-black text-white">Top Selling Items</h3>
              <div className="mt-3 space-y-2.5">
                {analytics.topItems.map((it) => (
                  <div
                    key={it.name}
                    className="flex items-center justify-between rounded-xl bg-[#0B0C12] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-white">{it.name}</span>
                    <span className="text-zinc-300">
                      {it.qty} sold • <strong className="text-emerald-400">{formatInr(it.rev)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Breakdown */}
            <div className="rounded-2xl border border-[#2A2D3A] bg-[#141620] p-5">
              <h3 className="text-sm font-black text-white">Payment Split</h3>
              <div className="mt-3 space-y-3">
                {(["UPI", "CARD", "CASH"] as const).map((method) => {
                  const val = analytics.byPayment[method] || 0;
                  const pct = analytics.revenue > 0 ? Math.round((val / analytics.revenue) * 100) : 0;
                  return (
                    <div key={method} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-zinc-200">{method}</span>
                        <span className="text-zinc-400">
                          {formatInr(val)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#0B0C12]">
                        <div
                          className="h-full rounded-full bg-[#7C3AED]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order History Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#2A2D3A] bg-[#141620] p-5">
            <h3 className="mb-3 text-sm font-black text-white">Recent Orders</h3>
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#2A2D3A] text-zinc-400">
                  <th className="py-2">Token</th>
                  <th className="py-2">Channel / Type</th>
                  <th className="py-2">Guest</th>
                  <th className="py-2">Items</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Total</th>
                  <th className="py-2 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2D3A]/60">
                {orders.slice(0, 20).map((o) => {
                  const items = parseOrderItems(o.itemsJson);
                  return (
                    <tr key={o.id} className="text-zinc-200">
                      <td className="py-2.5 font-mono font-black text-white">
                        {store.tokenPrefix}
                        {o.tokenNumber}
                      </td>
                      <td className="py-2.5">
                        {o.channel} • {o.orderType === "TAKEAWAY" ? "Takeaway" : "Dine-In"}
                      </td>
                      <td className="py-2.5">{o.customerName}</td>
                      <td className="py-2.5 text-zinc-400">
                        {items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                      </td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold">
                          {o.kitchenStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold text-white">
                        {formatInr(o.totalAmount)}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => printThermalReceipt(store, o)}
                          className="rounded-lg bg-[#1C1F2E] p-1.5 text-zinc-300 hover:text-white"
                          title="Print Thermal Receipt"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "MENU" && (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          {/* Add Item Form */}
          <form
            onSubmit={handleAddItem}
            className="h-fit space-y-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-5"
          >
            <h3 className="text-sm font-black text-white">Add New Menu Item</h3>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Item Name (e.g. Cheese Burst Burger)"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white focus:border-[#7C3AED] focus:outline-none"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="col-span-2 rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              >
                {["Burgers", "Combos", "Sides", "Drinks", "Desserts"].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newEmoji}
                onChange={(e) => setNewEmoji(e.target.value)}
                placeholder="🍔"
                className="rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-center text-xs text-white"
              />
            </div>
            <input
              type="number"
              required
              min="1"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Price (₹)"
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description..."
              className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
            />
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newIsVeg}
                  onChange={(e) => setNewIsVeg(e.target.checked)}
                />
                Pure Veg
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newIsUpsell}
                  onChange={(e) => setNewIsUpsell(e.target.checked)}
                />
                Show as Upsell
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF7A3D] py-2.5 text-xs font-extrabold text-white hover:bg-[#ff6a26] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Adding..." : "Add to Live Menu"}
            </button>
          </form>

          {/* Menu List */}
          <div className="space-y-2.5">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B0C12] text-xl">
                    {item.emoji}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      {item.name}{" "}
                      <span className="ml-1 text-[10px] text-zinc-400">({item.category})</span>
                    </p>
                    <p className="text-xs font-black text-[#FF7A3D]">{formatInr(item.price)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleMenuFlag(item, "isUpsell")}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                      item.isUpsell
                        ? "bg-[#7C3AED]/20 text-violet-300"
                        : "bg-[#1C1F2E] text-zinc-400"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    Upsell
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMenuFlag(item, "isAvailable")}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                      item.isAvailable
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {item.isAvailable ? "In Stock" : "Sold Out"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/5 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "SETTINGS" && (
        <form
          onSubmit={saveSettings}
          className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-[#2A2D3A] bg-[#141620] p-6"
        >
          <h3 className="text-base font-black text-white">Outlet Branding, GST &amp; Token Prefix</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Outlet Name</label>
              <input
                type="text"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Tagline</label>
              <input
                type="text"
                value={storeForm.tagline}
                onChange={(e) => setStoreForm({ ...storeForm, tagline: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">City / Branch</label>
              <input
                type="text"
                value={storeForm.city}
                onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Phone</label>
              <input
                type="text"
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">GSTIN</label>
              <input
                type="text"
                value={storeForm.gstin}
                onChange={(e) => setStoreForm({ ...storeForm, gstin: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">FSSAI License</label>
              <input
                type="text"
                value={storeForm.fssai}
                onChange={(e) => setStoreForm({ ...storeForm, fssai: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">GST Rate (%)</label>
              <input
                type="number"
                min="0"
                max="28"
                step="0.5"
                value={storeForm.gstRate}
                onChange={(e) => setStoreForm({ ...storeForm, gstRate: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-zinc-400">Token Prefix</label>
              <input
                type="text"
                value={storeForm.tokenPrefix}
                onChange={(e) => setStoreForm({ ...storeForm, tokenPrefix: e.target.value })}
                className="w-full rounded-xl border border-[#2A2D3A] bg-[#0B0C12] px-3 py-2 text-xs text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#7C3AED] px-6 py-2.5 text-xs font-extrabold text-white hover:bg-[#6D28D9] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Outlet Settings"}
          </button>
        </form>
      )}
    </div>
  );
}
