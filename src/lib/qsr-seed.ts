import { prisma } from "@/lib/prisma";

export const DEFAULT_QSR_SLUG = "vikraft-burger-demo";

let qsrSeedPromise: Promise<void> | null = null;

export async function ensureQsrSeeded(): Promise<void> {
  if (qsrSeedPromise) return qsrSeedPromise;

  qsrSeedPromise = (async () => {
    try {
      const existing = await prisma.qsrStore.count();
      if (existing > 0) return;

      const store = await prisma.qsrStore.create({
        data: {
          slug: DEFAULT_QSR_SLUG,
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
        },
      });

      const menuData = [
        {
          name: "Crispy Maharaja Veg Burger",
          category: "Burgers",
          price: 169,
          description: "Double herb-potato patty, cheddar melt, jalapeños & smoky chipotle mayo.",
          emoji: "🍔",
          isVeg: true,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 4,
          sortOrder: 1,
        },
        {
          name: "Double Smash Chicken Burger",
          category: "Burgers",
          price: 229,
          description: "2x crispy buttermilk chicken fillets, garlic aioli & pickled gherkins.",
          emoji: "🍗",
          isVeg: false,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 5,
          sortOrder: 2,
        },
        {
          name: "Peri-Peri Paneer Crunch",
          category: "Burgers",
          price: 189,
          description: "Crispy peri-peri paneer slab, lettuce, red onion & mint-garlic glaze.",
          emoji: "🧀",
          isVeg: true,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 4,
          sortOrder: 3,
        },
        {
          name: "Smoky BBQ Chicken Grill",
          category: "Burgers",
          price: 249,
          description: "Char-grilled chicken breast, caramelized onions & hickory BBQ sauce.",
          emoji: "🔥",
          isVeg: false,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 6,
          sortOrder: 4,
        },
        {
          name: "Maharaja Meal Combo",
          category: "Combos",
          price: 269,
          description: "Crispy Maharaja Veg Burger + Medium Peri-Peri Fries + Chilled Cola.",
          emoji: "🍱",
          isVeg: true,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 5,
          sortOrder: 5,
        },
        {
          name: "Bucket for 2 (Chicken)",
          category: "Combos",
          price: 449,
          description: "4 pcs Crispy Hot Wings + 2 Chicken Burgers + 2 Fries + 2 Cold Drinks.",
          emoji: "🪣",
          isVeg: false,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 7,
          sortOrder: 6,
        },
        {
          name: "Peri-Peri Crinkle Fries (M)",
          category: "Sides",
          price: 99,
          description: "Golden crinkle-cut fries dusted with house peri-peri spice.",
          emoji: "🍟",
          isVeg: true,
          isAvailable: true,
          isUpsell: true,
          prepTimeMin: 3,
          sortOrder: 7,
        },
        {
          name: "Cheesy Loaded Nuggets (6 pcs)",
          category: "Sides",
          price: 139,
          description: "Crispy golden bites served with warm cheddar cheese dip.",
          emoji: "🧀",
          isVeg: true,
          isAvailable: true,
          isUpsell: true,
          prepTimeMin: 3,
          sortOrder: 8,
        },
        {
          name: "Crispy Hot Wings (4 pcs)",
          category: "Sides",
          price: 179,
          description: "Double-fried spiced chicken wings with ranch dip.",
          emoji: "🍗",
          isVeg: false,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 5,
          sortOrder: 9,
        },
        {
          name: "Chilled Classic Cola (400ml)",
          category: "Drinks",
          price: 69,
          description: "Ice-cold fizzy cola served with lemon slice.",
          emoji: "🥤",
          isVeg: true,
          isAvailable: true,
          isUpsell: true,
          prepTimeMin: 1,
          sortOrder: 10,
        },
        {
          name: "Belgian Cold Coffee",
          category: "Drinks",
          price: 129,
          description: "Rich espresso blended with vanilla ice cream & dark cocoa.",
          emoji: "🧋",
          isVeg: true,
          isAvailable: true,
          isUpsell: false,
          prepTimeMin: 2,
          sortOrder: 11,
        },
        {
          name: "Choco Lava Crunch",
          category: "Desserts",
          price: 99,
          description: "Warm molten dark-chocolate cake with crispy edges.",
          emoji: "🍫",
          isVeg: true,
          isAvailable: true,
          isUpsell: true,
          prepTimeMin: 2,
          sortOrder: 12,
        },
      ];

      await prisma.qsrMenuItem.createMany({
        data: menuData.map((item) => ({
          ...item,
          storeId: store.id,
        })),
      });

      const now = Date.now();
      const seedOrders = [
        {
          tokenNumber: 105,
          orderNumber: "QSR-105",
          channel: "KIOSK",
          orderType: "DINE_IN",
          customerName: "Aarav S.",
          items: [
            { name: "Maharaja Meal Combo", qty: 1, price: 269, isVeg: true },
            { name: "Choco Lava Crunch", qty: 1, price: 99, isVeg: true },
          ],
          paymentMethod: "UPI",
          kitchenStatus: "SERVED",
          createdAt: new Date(now - 22 * 60_000),
          readyAt: new Date(now - 17 * 60_000),
          servedAt: new Date(now - 15 * 60_000),
        },
        {
          tokenNumber: 106,
          orderNumber: "QSR-106",
          channel: "POS",
          orderType: "TAKEAWAY",
          customerName: "Priya N.",
          items: [
            { name: "Double Smash Chicken Burger", qty: 2, price: 229, isVeg: false },
            { name: "Chilled Classic Cola (400ml)", qty: 2, price: 69, isVeg: true },
          ],
          paymentMethod: "CARD",
          kitchenStatus: "READY",
          createdAt: new Date(now - 9 * 60_000),
          readyAt: new Date(now - 2 * 60_000),
          servedAt: null,
        },
        {
          tokenNumber: 107,
          orderNumber: "QSR-107",
          channel: "KIOSK",
          orderType: "DINE_IN",
          customerName: "Rohan M.",
          items: [
            { name: "Peri-Peri Paneer Crunch", qty: 1, price: 189, isVeg: true },
            { name: "Peri-Peri Crinkle Fries (M)", qty: 1, price: 99, isVeg: true },
            { name: "Belgian Cold Coffee", qty: 1, price: 129, isVeg: true },
          ],
          paymentMethod: "UPI",
          kitchenStatus: "PREPARING",
          createdAt: new Date(now - 4 * 60_000),
          readyAt: null,
          servedAt: null,
        },
        {
          tokenNumber: 108,
          orderNumber: "QSR-108",
          channel: "KIOSK",
          orderType: "TAKEAWAY",
          customerName: "Kabir V.",
          items: [
            { name: "Bucket for 2 (Chicken)", qty: 1, price: 449, isVeg: false },
          ],
          paymentMethod: "UPI",
          kitchenStatus: "PREPARING",
          createdAt: new Date(now - 2 * 60_000),
          readyAt: null,
          servedAt: null,
        },
      ];

      for (const o of seedOrders) {
        const subtotal = o.items.reduce((s, it) => s + it.price * it.qty, 0);
        const gstAmount = Math.round(subtotal * 0.05 * 100) / 100;
        const totalAmount = Math.round((subtotal + gstAmount) * 100) / 100;
        await prisma.qsrOrder.create({
          data: {
            storeId: store.id,
            tokenNumber: o.tokenNumber,
            orderNumber: o.orderNumber,
            channel: o.channel,
            orderType: o.orderType,
            customerName: o.customerName,
            itemsJson: JSON.stringify(o.items),
            subtotal,
            discount: 0,
            gstAmount,
            totalAmount,
            paymentMethod: o.paymentMethod,
            paymentStatus: "PAID",
            kitchenStatus: o.kitchenStatus,
            createdAt: o.createdAt,
            readyAt: o.readyAt,
            servedAt: o.servedAt,
          },
        });
      }
    } catch (err) {
      qsrSeedPromise = null;
      throw err;
    }
  })();

  return qsrSeedPromise;
}
