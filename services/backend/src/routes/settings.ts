import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { getDb } from "../db/client";
import { businessSettings } from "../db/schema";
import { eq } from "drizzle-orm";
import { createSelectSchema } from "drizzle-zod";
import { updateBusinessSettingsSchema } from "../db/validators";

const settingsRouter = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

const settingsSchema = createSelectSchema(businessSettings).openapi("BusinessSettings");

const updateSettingsInputSchema = updateBusinessSettingsSchema
  .omit({ id: true })
  .partial()
  .openapi("UpdateSettingsInput");

const getSettingsRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Settings"],
  summary: "Get restaurant business settings",
  responses: {
    200: {
      description: "Business settings object",
      content: {
        "application/json": {
          schema: settingsSchema,
        },
      },
    },
  },
});

const updateSettingsRoute = createRoute({
  method: "put",
  path: "/",
  tags: ["Settings"],
  summary: "Update restaurant business settings",
  request: {
    body: {
      content: {
        "application/json": {
          schema: updateSettingsInputSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Updated settings object",
      content: {
        "application/json": {
          schema: settingsSchema,
        },
      },
    },
  },
});

const DEFAULT_SETTINGS_ID = "default-settings";

async function getOrCreateSettings(db: any) {
  const result = await db.select().from(businessSettings).where(eq(businessSettings.id, DEFAULT_SETTINGS_ID));
  if (result.length > 0) {
    return result[0];
  }

  // Insert default row if none exists
  const defaults = {
    id: DEFAULT_SETTINGS_ID,
    restaurantName: "The Odyssey Bistro",
    prepTimeMinutes: 25,
    autoAcceptOrders: false,
    orderingEnabled: true,
  };
  await db.insert(businessSettings).values(defaults);
  return defaults;
}

settingsRouter.openapi(getSettingsRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const current = await getOrCreateSettings(db);
  return c.json(current);
});

settingsRouter.openapi(updateSettingsRoute, async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const body = c.req.valid("json");

  // Ensure default settings exist first
  await getOrCreateSettings(db);

  await db
    .update(businessSettings)
    .set(body)
    .where(eq(businessSettings.id, DEFAULT_SETTINGS_ID));

  const updated = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.id, DEFAULT_SETTINGS_ID));

  return c.json(updated[0]);
});

export default settingsRouter;
