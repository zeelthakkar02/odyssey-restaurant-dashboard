import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { getDb } from "../db/client";
import { orders, orderItems, menuItems, customers, businessSettings, orderStatuses } from "../db/schema";
import { eq, desc } from "drizzle-orm";

const ordersRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

// Zod schemas with OpenAPI

const orderDetailSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  status: z.string(),
  total: z.string(),
  createdAt: z.string(),
  customer: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
  }),
  items: z.array(z.object({
    id: z.string(),
    quantity: z.number(),
    unitPrice: z.string(),
    lineTotal: z.string(),
    menuItem: z.object({
      id: z.string(),
      name: z.string(),
      price: z.string(),
    }),
  })),
}).openapi("OrderDetail");

const createOrderInputSchema = z.object({
  customerId: z.string().optional().openapi({ description: "ID of an existing customer" }),
  customerDetails: z.object({
    name: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().optional(),
  }).optional().openapi({ description: "Details to create a new customer if customerId is not supplied" }),
  items: z.array(z.object({
    menuItemId: z.string().min(1),
    quantity: z.number().int().positive(),
  })).min(1).openapi({ description: "Order items list" }),
}).openapi("CreateOrderInput");

const transitionStatusInputSchema = z.object({
  status: z.enum(orderStatuses).openapi({ description: "Target status for transition" }),
}).openapi("TransitionStatusInput");

// Routes definition
const getOrdersRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Orders"],
  summary: "List all orders",
  request: {
    query: z.object({
      status: z.string().optional().openapi({ description: "Filter by order status" }),
      customerId: z.string().optional().openapi({ description: "Filter by customer ID" }),
    }),
  },
  responses: {
    200: {
      description: "List of orders",
      content: {
        "application/json": {
          schema: z.array(orderDetailSchema),
        },
      },
    },
  },
});

const getOrderByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Orders"],
  summary: "Get order details by ID",
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: "Order details",
      content: {
        "application/json": {
          schema: orderDetailSchema,
        },
      },
    },
    404: {
      description: "Order not found",
    },
  },
});

const createOrderRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Orders"],
  summary: "Create a new order",
  request: {
    body: {
      content: {
        "application/json": {
          schema: createOrderInputSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Created order detail",
      content: {
        "application/json": {
          schema: orderDetailSchema,
        },
      },
    },
    400: {
      description: "Validation error (unavailable item, invalid customer, empty items)",
    },
  },
});

const transitionOrderStatusRoute = createRoute({
  method: "post",
  path: "/{id}/status",
  tags: ["Orders"],
  summary: "Update order status via state machine",
  request: {
    params: z.object({
      id: z.string(),
    }),
    body: {
      content: {
        "application/json": {
          schema: transitionStatusInputSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Status transitioned successfully",
      content: {
        "application/json": {
          schema: orderDetailSchema,
        },
      },
    },
    400: {
      description: "Invalid state transition or order not found",
    },
  },
});

// Route Handlers
ordersRouter.openapi(getOrdersRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const { status, customerId } = c.req.valid("query");

  // Fetch all orders
  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));

  // Build filter checks
  let filtered = allOrders;
  if (status) {
    filtered = filtered.filter(o => o.status === status);
  }
  if (customerId) {
    filtered = filtered.filter(o => o.customerId === customerId);
  }

  // Hydrate order details
  const results = [];
  for (const o of filtered) {
    const cust = await db.select().from(customers).where(eq(customers.id, o.customerId));
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    const itemsHydrated = [];
    for (const item of items) {
      const menu = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
      itemsHydrated.push({
        id: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
        menuItem: {
          id: menu[0]?.id || "",
          name: menu[0]?.name || "Unknown Item",
          price: menu[0]?.price || "0.00",
        },
      });
    }

    results.push({
      id: o.id,
      customerId: o.customerId,
      status: o.status,
      total: o.total,
      createdAt: o.createdAt.toISOString(),
      customer: {
        id: cust[0]?.id || "",
        name: cust[0]?.name || "Anonymous",
        email: cust[0]?.email || null,
        phone: cust[0]?.phone || null,
      },
      items: itemsHydrated,
    });
  }

  return c.json(results);
});

ordersRouter.openapi(getOrderByIdRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const { id } = c.req.valid("param");

  const orderResult = await db.select().from(orders).where(eq(orders.id, id));
  if (orderResult.length === 0) {
    return c.json({ error: "Order not found" }, 404) as any;
  }
  const o = orderResult[0];

  const cust = await db.select().from(customers).where(eq(customers.id, o.customerId));
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
  const itemsHydrated = [];
  for (const item of items) {
    const menu = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
    itemsHydrated.push({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      menuItem: {
        id: menu[0]?.id || "",
        name: menu[0]?.name || "Unknown Item",
        price: menu[0]?.price || "0.00",
      },
    });
  }

  return c.json({
    id: o.id,
    customerId: o.customerId,
    status: o.status,
    total: o.total,
    createdAt: o.createdAt.toISOString(),
    customer: {
      id: cust[0]?.id || "",
      name: cust[0]?.name || "Anonymous",
      email: cust[0]?.email || null,
      phone: cust[0]?.phone || null,
    },
    items: itemsHydrated,
  });
});

ordersRouter.openapi(createOrderRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const body = c.req.valid("json");

  // 1. Resolve customer ID
  let resolvedCustomerId = "";
  if (body.customerId) {
    const cust = await db.select().from(customers).where(eq(customers.id, body.customerId));
    if (cust.length === 0) {
      return c.json({ error: "Provided customerId does not exist" }, 400) as any;
    }
    resolvedCustomerId = body.customerId;
  } else if (body.customerDetails) {
    // Check if customer email already exists
    if (body.customerDetails.email) {
      const existing = await db
        .select()
        .from(customers)
        .where(eq(customers.email, body.customerDetails.email));
      if (existing.length > 0) {
        resolvedCustomerId = existing[0].id;
      }
    }
    
    if (!resolvedCustomerId) {
      resolvedCustomerId = `cust-${Math.random().toString(36).substring(2, 9)}`;
      await db.insert(customers).values({
        id: resolvedCustomerId,
        name: body.customerDetails.name,
        email: body.customerDetails.email || null,
        phone: body.customerDetails.phone || null,
      });
    }
  } else {
    return c.json({ error: "Either customerId or customerDetails is required" }, 400) as any;
  }

  // 2. Load business settings to check availability & get auto-accept
  const settings = await db.select().from(businessSettings).where(eq(businessSettings.id, "default-settings"));
  const isOrderingEnabled = settings[0]?.orderingEnabled ?? true;
  if (!isOrderingEnabled) {
    return c.json({ error: "Ordering is currently disabled by the restaurant." }, 400) as any;
  }
  const autoAccept = settings[0]?.autoAcceptOrders ?? false;

  // 3. Process items, check availability, verify price, calculate totals
  let calculatedTotal = 0;
  const processedItems = [];

  for (const item of body.items) {
    const menuResult = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
    if (menuResult.length === 0) {
      return c.json({ error: `Menu item not found: ${item.menuItemId}` }, 400) as any;
    }
    const menuItem = menuResult[0];

    // Check item availability
    if (!menuItem.isAvailable) {
      return c.json({ error: `Menu item is out of stock: ${menuItem.name}` }, 400) as any;
    }

    const priceNum = parseFloat(menuItem.price);
    const lineTotalNum = priceNum * item.quantity;
    calculatedTotal += lineTotalNum;

    processedItems.push({
      menuItemId: menuItem.id,
      quantity: item.quantity,
      unitPrice: menuItem.price,
      lineTotal: lineTotalNum.toFixed(2),
      name: menuItem.name,
    });
  }

  // 4. Create order and insert items inside a transaction equivalent (in wrangler we can do sequence writes)
  const orderId = `ord-${Math.random().toString(36).substring(2, 9)}`;
  const status = autoAccept ? "accepted" : "pending";

  const newOrder = {
    id: orderId,
    customerId: resolvedCustomerId,
    status,
    total: calculatedTotal.toFixed(2),
    createdAt: new Date(),
  };

  await db.insert(orders).values(newOrder);

  for (const item of processedItems) {
    const itemId = `oi-${Math.random().toString(36).substring(2, 9)}`;
    await db.insert(orderItems).values({
      id: itemId,
      orderId,
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    });
  }

  // Hydrate output
  const finalCust = await db.select().from(customers).where(eq(customers.id, resolvedCustomerId));
  const finalItems = processedItems.map((pi, index) => ({
    id: `oi-${index}`,
    quantity: pi.quantity,
    unitPrice: pi.unitPrice,
    lineTotal: pi.lineTotal,
    menuItem: {
      id: pi.menuItemId,
      name: pi.name,
      price: pi.unitPrice,
    },
  }));

  return c.json({
    id: orderId,
    customerId: resolvedCustomerId,
    status,
    total: newOrder.total,
    createdAt: newOrder.createdAt.toISOString(),
    customer: {
      id: finalCust[0].id,
      name: finalCust[0].name,
      email: finalCust[0].email,
      phone: finalCust[0].phone,
    },
    items: finalItems,
  }, 201);
});

ordersRouter.openapi(transitionOrderStatusRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const { id } = c.req.valid("param");
  const { status: targetStatus } = c.req.valid("json");

  const orderResult = await db.select().from(orders).where(eq(orders.id, id));
  if (orderResult.length === 0) {
    return c.json({ error: "Order not found" }, 400) as any;
  }
  const currentOrder = orderResult[0];
  const currentStatus = currentOrder.status;

  // Validate state transitions
  let isValid = false;
  if (targetStatus === "cancelled") {
    // Can cancel pending or accepted orders
    isValid = currentStatus === "pending" || currentStatus === "accepted";
  } else if (targetStatus === "accepted") {
    isValid = currentStatus === "pending";
  } else if (targetStatus === "preparing") {
    isValid = currentStatus === "accepted";
  } else if (targetStatus === "ready") {
    isValid = currentStatus === "preparing";
  } else if (targetStatus === "completed") {
    isValid = currentStatus === "ready";
  }

  if (!isValid) {
    return c.json({
      error: `Invalid transition from status '${currentStatus}' to '${targetStatus}'`,
    }, 400) as any;
  }

  // Perform update
  await db.update(orders).set({ status: targetStatus }).where(eq(orders.id, id));

  // Get hydrated order to return
  const o = (await db.select().from(orders).where(eq(orders.id, id)))[0];
  const cust = await db.select().from(customers).where(eq(customers.id, o.customerId));
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
  const itemsHydrated = [];
  for (const item of items) {
    const menu = await db.select().from(menuItems).where(eq(menuItems.id, item.menuItemId));
    itemsHydrated.push({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      menuItem: {
        id: menu[0]?.id || "",
        name: menu[0]?.name || "Unknown Item",
        price: menu[0]?.price || "0.00",
      },
    });
  }

  return c.json({
    id: o.id,
    customerId: o.customerId,
    status: o.status,
    total: o.total,
    createdAt: o.createdAt.toISOString(),
    customer: {
      id: cust[0]?.id || "",
      name: cust[0]?.name || "Anonymous",
      email: cust[0]?.email || null,
      phone: cust[0]?.phone || null,
    },
    items: itemsHydrated,
  }, 200);
});

export default ordersRouter;
