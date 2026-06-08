import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { getDb } from "../db/client";
import { orders, orderItems, menuItems, customers } from "../db/schema";
// No database operators needed for pure array filter/reduce stats

const statsRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

const popularItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.string(),
  quantitySold: z.number(),
  revenueGenerated: z.string(),
});

const revenueTrendItemSchema = z.object({
  date: z.string(),
  revenue: z.string(),
  orderCount: z.number(),
});

const statsSchema = z.object({
  totalOrders: z.number(),
  totalRevenue: z.string(),
  pendingOrdersCount: z.number(),
  customerCount: z.number(),
  popularItems: z.array(popularItemSchema),
  revenueTrend: z.array(revenueTrendItemSchema),
}).openapi("StatsSummary");

const getStatsRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Stats"],
  summary: "Get restaurant operations statistics and KPIs",
  responses: {
    200: {
      description: "Stats summary object",
      content: {
        "application/json": {
          schema: statsSchema,
        },
      },
    },
  },
});

statsRouter.openapi(getStatsRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);

  // 1. Fetch data
  const allOrders = await db.select().from(orders);
  const allCustomers = await db.select().from(customers);
  const allOrderItems = await db.select().from(orderItems);
  const allMenuItems = await db.select().from(menuItems);

  // 2. Filter orders
  const nonCancelledOrders = allOrders.filter(o => o.status !== "cancelled");
  const pendingOrders = allOrders.filter(o => o.status === "pending");

  // 3. Basic KPIs
  const totalOrders = nonCancelledOrders.length;
  const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + parseFloat(o.total), 0).toFixed(2);
  const pendingOrdersCount = pendingOrders.length;
  const customerCount = allCustomers.length;

  // 4. Calculate popular items
  // Group order items by menuItemId
  const salesMap: Record<string, { quantity: number; revenue: number }> = {};
  for (const item of allOrderItems) {
    const parentOrder = allOrders.find(o => o.id === item.orderId);
    if (!parentOrder || parentOrder.status === "cancelled") continue;

    if (!salesMap[item.menuItemId]) {
      salesMap[item.menuItemId] = { quantity: 0, revenue: 0 };
    }
    salesMap[item.menuItemId].quantity += item.quantity;
    salesMap[item.menuItemId].revenue += parseFloat(item.lineTotal);
  }

  const popularItems = allMenuItems.map(mi => {
    const sales = salesMap[mi.id] || { quantity: 0, revenue: 0 };
    return {
      id: mi.id,
      name: mi.name,
      price: mi.price,
      quantitySold: sales.quantity,
      revenueGenerated: sales.revenue.toFixed(2),
    };
  });

  // Sort by quantity sold descending and take top 5
  popularItems.sort((a, b) => b.quantitySold - a.quantitySold);
  const topPopularItems = popularItems.slice(0, 5);

  // 5. Calculate Revenue Trend (Last 7 Days)
  const trendMap: Record<string, { revenue: number; count: number }> = {};
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  }).reverse();

  // Initialize dates
  for (const dateStr of last7Days) {
    trendMap[dateStr] = { revenue: 0, count: 0 };
  }

  // Populate data
  for (const o of nonCancelledOrders) {
    const dateStr = o.createdAt.toISOString().split("T")[0];
    if (trendMap[dateStr] !== undefined) {
      trendMap[dateStr].revenue += parseFloat(o.total);
      trendMap[dateStr].count += 1;
    }
  }

  const revenueTrend = last7Days.map(dateStr => {
    // Format date string for nicer UI display, e.g. "Jun 06"
    const [year, month, day] = dateStr.split("-");
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const formattedLabel = dateObj.toLocaleDateString("en-US", { month: "short", day: "2-digit" });

    return {
      date: formattedLabel,
      revenue: trendMap[dateStr].revenue.toFixed(2),
      orderCount: trendMap[dateStr].count,
    };
  });

  return c.json({
    totalOrders,
    totalRevenue,
    pendingOrdersCount,
    customerCount,
    popularItems: topPopularItems,
    revenueTrend,
  });
});

export default statsRouter;
