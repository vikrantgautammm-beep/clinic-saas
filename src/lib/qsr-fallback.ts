// Graceful in-memory fallback used ONLY if PostgreSQL/Supabase is unreachable (e.g. local SQLite .env)
export interface QsrStoreDTO {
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

export interface QsrMenuItemDTO {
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

export interface QsrOrderItemDTO {
  name: string;
  qty: number;
  price: number;
  isVeg: boolean;
}

export interface QsrOrderDTO {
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

const g = globalThis as unknown as {
  __vikraftQsrFallback?: {
    store: QsrStoreDTO;
    menuItems: QsrMenuItemDTO[];
    orders: QsrOrderDTO[];
  };
};

export function getQsrFallbackState() {
  if (!g.__vikraftQsrFallback) {
    const now = Date.now();
    const store: QsrStoreDTO = {
      id: "demo-store-1",
      slug: "vikraft-burger-demo",
      name: "VIKRAFT Burger House",
      tagline: "Flame-Grilled Burgers • Ready in 4 Mins",
      city: "Indiranagar, Bengaluru",
      phone: "+91 78283 76509",
      gstin: "29AAACV1234F1Z5",
      fssai: "11224334000912",
      gstRate: 5,
      tokenPrefix: "#",
      nextTokenNumber: 109,
      accentColor: "#FF7A3D",
    };

    const menuItems: QsrMenuItemDTO[] = [
      { id: "m1", storeId: store.id, name: "Crispy Maharaja Veg Burger", category: "Burgers", price: 169, description: "Double herb-potato patty, cheddar melt, jalapeños & smoky chipotle mayo.", emoji: "🍔", isVeg: true, isAvailable: true, isUpsell: false, prepTimeMin: 4, sortOrder: 1 },
      { id: "m2", storeId: store.id, name: "Double Smash Chicken Burger", category: "Burgers", price: 229, description: "2x crispy buttermilk chicken fillets, garlic aioli & pickled gherkins.", emoji: "🍗", isVeg: false, isAvailable: true, isUpsell: false, prepTimeMin: 5, sortOrder: 2 },
      { id: "m3", storeId: store.id, name: "Peri-Peri Paneer Crunch", category: "Burgers", price: 189, description: "Crispy peri-peri paneer slab, lettuce, red onion & mint-garlic glaze.", emoji: "🧀", isVeg: true, isAvailable: true, isUpsell: false, prepTimeMin: 4, sortOrder: 3 },
      { id: "m4", storeId: store.id, name: "Smoky BBQ Chicken Grill", category: "Burgers", price: 249, description: "Char-grilled chicken breast, caramelized onions & hickory BBQ sauce.", emoji: "🔥", isVeg: false, isAvailable: true, isUpsell: false, prepTimeMin: 6, sortOrder: 4 },
      { id: "m5", storeId: store.id, name: "Maharaja Meal Combo", category: "Combos", price: 269, description: "Crispy Maharaja Veg Burger + Medium Peri-Peri Fries + Chilled Cola.", emoji: "🍱", isVeg: true, isAvailable: true, isUpsell: false, prepTimeMin: 5, sortOrder: 5 },
      { id: "m6", storeId: store.id, name: "Bucket for 2 (Chicken)", category: "Combos", price: 449, description: "4 pcs Crispy Hot Wings + 2 Chicken Burgers + 2 Fries + 2 Cold Drinks.", emoji: "🪣", isVeg: false, isAvailable: true, isUpsell: false, prepTimeMin: 7, sortOrder: 6 },
      { id: "m7", storeId: store.id, name: "Peri-Peri Crinkle Fries (M)", category: "Sides", price: 99, description: "Golden crinkle-cut fries dusted with house peri-peri spice.", emoji: "🍟", isVeg: true, isAvailable: true, isUpsell: true, prepTimeMin: 3, sortOrder: 7 },
      { id: "m8", storeId: store.id, name: "Cheesy Loaded Nuggets (6 pcs)", category: "Sides", price: 139, description: "Crispy golden bites served with warm cheddar cheese dip.", emoji: "🧀", isVeg: true, isAvailable: true, isUpsell: true, prepTimeMin: 3, sortOrder: 8 },
      { id: "m9", storeId: store.id, name: "Crispy Hot Wings (4 pcs)", category: "Sides", price: 179, description: "Double-fried spiced chicken wings with ranch dip.", emoji: "🍗", isVeg: false, isAvailable: true, isUpsell: false, prepTimeMin: 5, sortOrder: 9 },
      { id: "m10", storeId: store.id, name: "Chilled Classic Cola (400ml)", category: "Drinks", price: 69, description: "Ice-cold fizzy cola served with lemon slice.", emoji: "🥤", isVeg: true, isAvailable: true, isUpsell: true, prepTimeMin: 1, sortOrder: 10 },
      { id: "m11", storeId: store.id, name: "Belgian Cold Coffee", category: "Drinks", price: 129, description: "Rich espresso blended with vanilla ice cream & dark cocoa.", emoji: "🧋", isVeg: true, isAvailable: true, isUpsell: false, prepTimeMin: 2, sortOrder: 11 },
      { id: "m12", storeId: store.id, name: "Choco Lava Crunch", category: "Desserts", price: 99, description: "Warm molten dark-chocolate cake with crispy edges.", emoji: "🍫", isVeg: true, isAvailable: true, isUpsell: true, prepTimeMin: 2, sortOrder: 12 },
    ];

    const orders: QsrOrderDTO[] = [
      {
        id: "o108",
        storeId: store.id,
        tokenNumber: 108,
        orderNumber: "QSR-108",
        channel: "KIOSK",
        orderType: "TAKEAWAY",
        customerName: "Kabir V.",
        customerPhone: "",
        itemsJson: JSON.stringify([{ name: "Bucket for 2 (Chicken)", qty: 1, price: 449, isVeg: false }]),
        subtotal: 449,
        discount: 0,
        gstAmount: 22.45,
        totalAmount: 471.45,
        paymentMethod: "UPI",
        paymentStatus: "PAID",
        kitchenStatus: "PREPARING",
        createdAt: new Date(now - 2 * 60_000).toISOString(),
        readyAt: null,
        servedAt: null,
      },
      {
        id: "o107",
        storeId: store.id,
        tokenNumber: 107,
        orderNumber: "QSR-107",
        channel: "KIOSK",
        orderType: "DINE_IN",
        customerName: "Rohan M.",
        customerPhone: "",
        itemsJson: JSON.stringify([
          { name: "Peri-Peri Paneer Crunch", qty: 1, price: 189, isVeg: true },
          { name: "Peri-Peri Crinkle Fries (M)", qty: 1, price: 99, isVeg: true },
          { name: "Belgian Cold Coffee", qty: 1, price: 129, isVeg: true },
        ]),
        subtotal: 417,
        discount: 0,
        gstAmount: 20.85,
        totalAmount: 437.85,
        paymentMethod: "UPI",
        paymentStatus: "PAID",
        kitchenStatus: "PREPARING",
        createdAt: new Date(now - 4 * 60_000).toISOString(),
        readyAt: null,
        servedAt: null,
      },
      {
        id: "o106",
        storeId: store.id,
        tokenNumber: 106,
        orderNumber: "QSR-106",
        channel: "POS",
        orderType: "TAKEAWAY",
        customerName: "Priya N.",
        customerPhone: "",
        itemsJson: JSON.stringify([
          { name: "Double Smash Chicken Burger", qty: 2, price: 229, isVeg: false },
          { name: "Chilled Classic Cola (400ml)", qty: 2, price: 69, isVeg: true },
        ]),
        subtotal: 596,
        discount: 0,
        gstAmount: 29.8,
        totalAmount: 625.8,
        paymentMethod: "CARD",
        paymentStatus: "PAID",
        kitchenStatus: "READY",
        createdAt: new Date(now - 9 * 60_000).toISOString(),
        readyAt: new Date(now - 2 * 60_000).toISOString(),
        servedAt: null,
      },
      {
        id: "o105",
        storeId: store.id,
        tokenNumber: 105,
        orderNumber: "QSR-105",
        channel: "KIOSK",
        orderType: "DINE_IN",
        customerName: "Aarav S.",
        customerPhone: "",
        itemsJson: JSON.stringify([
          { name: "Maharaja Meal Combo", qty: 1, price: 269, isVeg: true },
          { name: "Choco Lava Crunch", qty: 1, price: 99, isVeg: true },
        ]),
        subtotal: 368,
        discount: 0,
        gstAmount: 18.4,
        totalAmount: 386.4,
        paymentMethod: "UPI",
        paymentStatus: "PAID",
        kitchenStatus: "SERVED",
        createdAt: new Date(now - 22 * 60_000).toISOString(),
        readyAt: new Date(now - 17 * 60_000).toISOString(),
        servedAt: new Date(now - 15 * 60_000).toISOString(),
      },
    ];

    g.__vikraftQsrFallback = { store, menuItems, orders };
  }
  return g.__vikraftQsrFallback;
}
