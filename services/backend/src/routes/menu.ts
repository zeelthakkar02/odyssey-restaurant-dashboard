import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { getDb } from "../db/client";
import { menuCategories, menuItems } from "../db/schema";
import { eq } from "drizzle-orm";
import {
  selectMenuItemSchema,
  insertMenuItemSchema,
  selectMenuCategorySchema,
  insertMenuCategorySchema,
} from "../db/validators";

const menuRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

// Zod schemas with OpenAPI properties
const categorySchema = selectMenuCategorySchema
  .omit({ createdAt: true })
  .openapi("MenuCategory");

const menuItemSchema = selectMenuItemSchema
  .omit({ createdAt: true })
  .openapi("MenuItem");

const createMenuItemInputSchema = insertMenuItemSchema
  .omit({ id: true, createdAt: true })
  .extend({
    price: z.string().regex(/^\d+(\.\d{1,2})?$/).openapi({ example: "14.99" }),
  })
  .openapi("CreateMenuItemInput");

const updateMenuItemInputSchema = createMenuItemInputSchema.partial().openapi("UpdateMenuItemInput");

const createCategoryInputSchema = insertMenuCategorySchema
  .omit({ id: true, createdAt: true })
  .openapi("CreateCategoryInput");

// Routes definition
const getCategoriesRoute = createRoute({
  method: "get",
  path: "/categories",
  tags: ["Menu"],
  summary: "List menu categories",
  responses: {
    200: {
      description: "List of menu categories",
      content: {
        "application/json": {
          schema: z.array(categorySchema),
        },
      },
    },
  },
});

const createCategoryRoute = createRoute({
  method: "post",
  path: "/categories",
  tags: ["Menu"],
  summary: "Create a new menu category",
  request: {
    body: {
      content: {
        "application/json": {
          schema: createCategoryInputSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Created category",
      content: {
        "application/json": {
          schema: categorySchema,
        },
      },
    },
  },
});

const getMenuItemsRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Menu"],
  summary: "List all menu items",
  responses: {
    200: {
      description: "List of menu items",
      content: {
        "application/json": {
          schema: z.array(menuItemSchema),
        },
      },
    },
  },
});

const createMenuItemRoute = createRoute({
  method: "post",
  path: "/",
  tags: ["Menu"],
  summary: "Create a new menu item",
  request: {
    body: {
      content: {
        "application/json": {
          schema: createMenuItemInputSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Created menu item",
      content: {
        "application/json": {
          schema: menuItemSchema,
        },
      },
    },
    400: {
      description: "Invalid input or category not found",
    },
  },
});

const updateMenuItemRoute = createRoute({
  method: "put",
  path: "/{id}",
  tags: ["Menu"],
  summary: "Update an existing menu item",
  request: {
    params: z.object({
      id: z.string(),
    }),
    body: {
      content: {
        "application/json": {
          schema: updateMenuItemInputSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Updated menu item",
      content: {
        "application/json": {
          schema: menuItemSchema,
        },
      },
    },
    404: {
      description: "Menu item not found",
    },
  },
});

const deleteMenuItemRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Menu"],
  summary: "Delete a menu item",
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: "Item deleted successfully",
      content: {
        "application/json": {
          schema: z.object({ success: z.boolean() }),
        },
      },
    },
    404: {
      description: "Menu item not found",
    },
  },
});

// Route handlers
menuRouter.openapi(getCategoriesRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const result = await db.select().from(menuCategories);
  // sort by sortOrder
  result.sort((a, b) => a.sortOrder - b.sortOrder);
  return c.json(result);
});

menuRouter.openapi(createCategoryRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const body = c.req.valid("json");
  const id = `cat-${Math.random().toString(36).substring(2, 9)}`;
  const newCat = {
    id,
    name: body.name,
    sortOrder: body.sortOrder ?? 0,
    createdAt: new Date(),
  };
  await db.insert(menuCategories).values(newCat);
  return c.json(newCat, 201);
});

menuRouter.openapi(getMenuItemsRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const result = await db.select().from(menuItems);
  return c.json(result);
});

menuRouter.openapi(createMenuItemRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const body = c.req.valid("json");
  
  // Verify category exists
  const category = await db.select().from(menuCategories).where(eq(menuCategories.id, body.categoryId));
  if (category.length === 0) {
    return c.json({ error: "Invalid category_id. Category does not exist." }, 400) as any;
  }

  const id = `item-${Math.random().toString(36).substring(2, 9)}`;
  const newItem = {
    id,
    categoryId: body.categoryId,
    name: body.name,
    description: body.description ?? null,
    price: body.price,
    isAvailable: body.isAvailable ?? true,
    createdAt: new Date(),
  };

  await db.insert(menuItems).values(newItem);
  return c.json(newItem, 201);
});

menuRouter.openapi(updateMenuItemRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const { id } = c.req.valid("param");
  const body = c.req.valid("json");

  const existing = await db.select().from(menuItems).where(eq(menuItems.id, id));
  if (existing.length === 0) {
    return c.json({ error: "Menu item not found" }, 404) as any;
  }

  if (body.categoryId) {
    const category = await db.select().from(menuCategories).where(eq(menuCategories.id, body.categoryId));
    if (category.length === 0) {
      return c.json({ error: "Invalid category_id" }, 400) as any;
    }
  }

  await db.update(menuItems).set(body).where(eq(menuItems.id, id));
  const updated = await db.select().from(menuItems).where(eq(menuItems.id, id));
  return c.json(updated[0], 200);
});

menuRouter.openapi(deleteMenuItemRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const { id } = c.req.valid("param");

  const existing = await db.select().from(menuItems).where(eq(menuItems.id, id));
  if (existing.length === 0) {
    return c.json({ error: "Menu item not found" }, 404) as any;
  }

  await db.delete(menuItems).where(eq(menuItems.id, id));
  return c.json({ success: true }, 200);
});

export default menuRouter;