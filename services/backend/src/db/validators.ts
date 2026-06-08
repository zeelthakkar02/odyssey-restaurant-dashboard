import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import {
  menuItems,
  orders,
  customers,
  businessSettings,
  menuCategories,
} from "./schema";

export const insertMenuItemSchema = createInsertSchema(menuItems);
export const selectMenuItemSchema = createSelectSchema(menuItems);

export const insertOrderSchema = createInsertSchema(orders);
export const selectOrderSchema = createSelectSchema(orders);

export const selectCustomerSchema = createSelectSchema(customers);

export const insertMenuCategorySchema = createInsertSchema(menuCategories);
export const selectMenuCategorySchema = createSelectSchema(menuCategories);

export const updateBusinessSettingsSchema =
  createInsertSchema(businessSettings);

export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;

export type InsertOrder = z.infer<typeof insertOrderSchema>;

  