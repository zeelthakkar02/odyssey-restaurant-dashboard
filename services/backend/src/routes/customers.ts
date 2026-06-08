import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { getDb } from "../db/client";
import { customers, orders } from "../db/schema";
import { eq, desc } from "drizzle-orm";

const customersRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

const customerAnalyticSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  createdAt: z.string(),
  orderCount: z.number(),
  totalSpend: z.string(),
  recentOrderDate: z.string().nullable(),
}).openapi("CustomerAnalytic");

const getCustomersRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["CRM"],
  summary: "Get CRM customer records with order history stats",
  responses: {
    200: {
      description: "List of customers with spend metrics",
      content: {
        "application/json": {
          schema: z.array(customerAnalyticSchema),
        },
      },
    },
  },
});

customersRouter.openapi(getCustomersRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);

  const allCustomers = await db.select().from(customers);
  const results = [];

  for (const cust of allCustomers) {
    // Fetch orders for this customer
    const custOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, cust.id))
      .orderBy(desc(orders.createdAt));

    // Exclude cancelled orders from spend calculation? 
    // Usually total spend represents completed/successful/ongoing orders. 
    // Let's include everything except cancelled to be business-accurate.
    const nonCancelled = custOrders.filter(o => o.status !== "cancelled");
    const totalSpendVal = nonCancelled.reduce((sum, o) => sum + parseFloat(o.total), 0);
    const recentOrderDate = custOrders.length > 0 ? custOrders[0].createdAt.toISOString() : null;

    results.push({
      id: cust.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone,
      createdAt: cust.createdAt.toISOString(),
      orderCount: custOrders.length,
      totalSpend: totalSpendVal.toFixed(2),
      recentOrderDate,
    });
  }

  // Sort by totalSpend descending
  results.sort((a, b) => parseFloat(b.totalSpend) - parseFloat(a.totalSpend));

  return c.json(results);
});

export default customersRouter;
