export interface QsrStore {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  city: string;
  phone: string;
  gstin: string;
  fssai: string;
  gstRate: number;
  tokenPrefix: string;
  nextTokenNumber: number;
  accentColor: string;
}

export interface QsrMenuItem {
  id: string;
  storeId: string;
  name: string;
  category: string;
  price: number;
  description: string;
  emoji: string;
  isVeg: boolean;
  isAvailable: boolean;
  isUpsell: boolean;
  prepTimeMin: number;
  sortOrder: number;
}

export interface QsrOrderItem {
  name: string;
  qty: number;
  price: number;
  isVeg: boolean;
}

export interface QsrOrder {
  id: string;
  storeId: string;
  tokenNumber: number;
  orderNumber: string;
  channel: string;
  orderType: string;
  customerName: string;
  customerPhone: string;
  itemsJson: string;
  subtotal: number;
  discount: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  kitchenStatus: string;
  createdAt: string;
  readyAt: string | null;
  servedAt: string | null;
}

export type QsrView = "kiosk" | "pos" | "kds" | "tv" | "admin";

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parseOrderItems(itemsJson: string): QsrOrderItem[] {
  try {
    const parsed = JSON.parse(itemsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function printThermalReceipt(store: QsrStore, order: QsrOrder) {
  if (typeof window === "undefined") return;
  const items = parseOrderItems(order.itemsJson);
  const w = window.open("", "_blank", "width=380,height=640");
  if (!w) return;

  const rowsHtml = items
    .map(
      (it) => `
      <tr>
        <td style="padding:4px 0;">${it.qty}x ${it.name}</td>
        <td style="padding:4px 0;text-align:right;">₹${(it.price * it.qty).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Token ${store.tokenPrefix}${order.tokenNumber} - ${store.name}</title>
  <style>
    body { font-family: 'Courier New', monospace; width: 300px; margin: 16px auto; color: #111; font-size: 12px; }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .line { border-top: 1px dashed #333; margin: 8px 0; }
    .token { font-size: 28px; font-weight: 900; border: 2px solid #111; padding: 6px 12px; display: inline-block; margin: 6px 0; }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>
  <div class="center">
    <div class="bold" style="font-size:15px;">${store.name}</div>
    <div>${store.city}</div>
    <div>Ph: ${store.phone}</div>
    ${store.gstin ? `<div>GSTIN: ${store.gstin}</div>` : ""}
    ${store.fssai ? `<div>FSSAI: ${store.fssai}</div>` : ""}
    <div class="line"></div>
    <div>TOKEN NUMBER</div>
    <div class="token">${store.tokenPrefix}${order.tokenNumber}</div>
    <div>${order.orderType === "TAKEAWAY" ? "TAKEAWAY" : "DINE-IN"} • ${order.channel} • ${order.paymentMethod}</div>
  </div>
  <div class="line"></div>
  <div>Order: ${order.orderNumber}</div>
  <div>Guest: ${order.customerName}</div>
  <div>Time: ${new Date(order.createdAt).toLocaleString("en-IN")}</div>
  <div class="line"></div>
  <table>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="line"></div>
  <table>
    <tr><td>Subtotal</td><td style="text-align:right;">₹${order.subtotal.toFixed(2)}</td></tr>
    ${order.discount > 0 ? `<tr><td>Discount</td><td style="text-align:right;">-₹${order.discount.toFixed(2)}</td></tr>` : ""}
    <tr><td>GST (${store.gstRate}%)</td><td style="text-align:right;">₹${order.gstAmount.toFixed(2)}</td></tr>
    <tr class="bold" style="font-size:14px;"><td>TOTAL PAID</td><td style="text-align:right;">₹${order.totalAmount.toFixed(2)}</td></tr>
  </table>
  <div class="line"></div>
  <div class="center">Thank you! Watch TV Board for Token ${store.tokenPrefix}${order.tokenNumber}</div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  w.document.close();
}
