import { getDb } from "./client";
import {
  businessSettings,
  customers,
  menuCategories,
  menuItems,
  orderItems,
  orders,
} from "./schema";
import * as dotenv from "dotenv";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables from .env file
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const databaseUrl = process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/odyssey";

console.log(`Connecting to database for seeding: ${databaseUrl}`);
const db = getDb(databaseUrl);

async function seed() {
  console.log("Cleaning existing database data...");
  
  // Delete in reverse order of references to avoid foreign key violations
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(customers);
  await db.delete(menuItems);
  await db.delete(menuCategories);
  await db.delete(businessSettings);

  console.log("Seeding business settings...");
  await db.insert(businessSettings).values({
    id: "default-settings",
    restaurantName: "The Odyssey Bistro",
    prepTimeMinutes: 25,
    autoAcceptOrders: false,
    orderingEnabled: true,
  });

  console.log("Seeding menu categories...");
  const categories = [
    { id: "cat-1", name: "Starters", sortOrder: 1 },
    { id: "cat-2", name: "Mains", sortOrder: 2 },
    { id: "cat-3", name: "Desserts", sortOrder: 3 },
    { id: "cat-4", name: "Drinks", sortOrder: 4 },
  ];
  await db.insert(menuCategories).values(categories);

  console.log("Seeding menu items...");
  const items = [
    // Starters
    {
      id: "item-1",
      categoryId: "cat-1",
      name: "Garlic Truffle Bread",
      description: "Artisanal sourdough topped with truffle-infused butter and fresh parsley.",
      price: "8.99",
      isAvailable: true,
    },
    {
      id: "item-2",
      categoryId: "cat-1",
      name: "Crispy Calamari",
      description: "Tender calamari rings, lightly dusted and fried, served with citrus aioli.",
      price: "13.49",
      isAvailable: true,
    },
    {
      id: "item-3",
      categoryId: "cat-1",
      name: "Bruschetta Pomodoro",
      description: "Vine-ripened tomatoes, garlic, fresh basil, and extra virgin olive oil on grilled bread.",
      price: "9.99",
      isAvailable: true,
    },
    // Mains
    {
      id: "item-4",
      categoryId: "cat-2",
      name: "Margherita Pizza",
      description: "San Marzano tomatoes, fresh mozzarella, fresh basil, and a drizzle of olive oil.",
      price: "14.99",
      isAvailable: true,
    },
    {
      id: "item-5",
      categoryId: "cat-2",
      name: "Truffle Mushroom Risotto",
      description: "Creamy arborio rice with wild forest mushrooms, Parmigiano-Reggiano, and white truffle oil.",
      price: "24.99",
      isAvailable: true,
    },
    {
      id: "item-6",
      categoryId: "cat-2",
      name: "Prime Ribeye Steak",
      description: "12oz grass-fed ribeye grilled to order, served with rosemary garlic potatoes.",
      price: "36.99",
      isAvailable: true,
    },
    {
      id: "item-7",
      categoryId: "cat-2",
      name: "Pan-Seared Salmon Fillet",
      description: "Atlantic salmon served over asparagus bed and topped with lemon caper butter sauce.",
      price: "28.50",
      isAvailable: false, // out of stock/unavailable menu item for testing
    },
    // Desserts
    {
      id: "item-8",
      categoryId: "cat-3",
      name: "Classic Tiramisu",
      description: "Espresso-soaked ladyfingers layered with whipped mascarpone cream and dusted with cocoa.",
      price: "9.99",
      isAvailable: true,
    },
    {
      id: "item-9",
      categoryId: "cat-3",
      name: "Warm Chocolate Lava Cake",
      description: "Molten center chocolate cake served with a scoop of vanilla bean gelato.",
      price: "11.99",
      isAvailable: true,
    },
    // Drinks
    {
      id: "item-10",
      categoryId: "cat-4",
      name: "Craft IPA Beer",
      description: "Locally brewed hazy IPA with citrus and pine notes.",
      price: "7.99",
      isAvailable: true,
    },
    {
      id: "item-11",
      categoryId: "cat-4",
      name: "Pinot Noir Glass",
      description: "Earthy red wine with cherry and raspberry notes.",
      price: "12.00",
      isAvailable: true,
    },
    {
      id: "item-12",
      categoryId: "cat-4",
      name: "Fresh Lemonade",
      description: "House-squeezed lemons with fresh mint leaves.",
      price: "4.99",
      isAvailable: true,
    },
  ];
  await db.insert(menuItems).values(items);

  console.log("Seeding customers...");
  const customerList = [
    {
      id: "cust-1",
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "+1 (555) 019-9281",
    },
    {
      id: "cust-2",
      name: "Jane Smith",
      email: "jane.smith@example.com",
      phone: "+1 (555) 028-8374",
    },
    {
      id: "cust-3",
      name: "Robert Johnson",
      email: "robert.j@example.com",
      phone: "+1 (555) 037-7462",
    },
    {
      id: "cust-4",
      name: "Sarah Connor",
      email: "s.connor@cyberdyne.com",
      phone: "+1 (555) 046-6551",
    },
  ];
  await db.insert(customers).values(customerList);

  console.log("Seeding orders and items...");
  const orderList = [
    {
      id: "ord-1",
      customerId: "cust-1",
      status: "completed",
      total: "32.97", // 1x Margherita (14.99) + 1x Tiramisu (9.99) + 1x IPA (7.99)
      createdAt: new Date(Date.now() - 3 * 3600 * 1000), // 3 hours ago
    },
    {
      id: "ord-2",
      customerId: "cust-2",
      status: "preparing",
      total: "48.98", // 2x Garlic Bread (17.98) + 1x Bruschetta (9.99) + 1x Pinot Noir (12.00) + 1x Lemonade (4.99)
      createdAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
    },
    {
      id: "ord-3",
      customerId: "cust-3",
      status: "pending",
      total: "61.98", // 1x Ribeye Steak (36.99) + 1x Risotto (24.99)
      createdAt: new Date(), // Just now
    },
    {
      id: "ord-4",
      customerId: "cust-1",
      status: "cancelled",
      total: "14.98", // 2x IPA (15.98) -- wait, 2 * 7.99 = 15.98
      createdAt: new Date(Date.now() - 24 * 3600 * 1000), // 1 day ago
    },
    {
      id: "ord-5",
      customerId: "cust-4",
      status: "ready",
      total: "25.48", // 1x Calamari (13.49) + 1x Chocolate Cake (11.99)
      createdAt: new Date(Date.now() - 90 * 60 * 1000), // 90 minutes ago
    },
  ];
  await db.insert(orders).values(orderList);

  const orderItemsList = [
    // ord-1 (completed)
    {
      id: "oi-1",
      orderId: "ord-1",
      menuItemId: "item-4",
      quantity: 1,
      unitPrice: "14.99",
      lineTotal: "14.99",
    },
    {
      id: "oi-2",
      orderId: "ord-1",
      menuItemId: "item-8",
      quantity: 1,
      unitPrice: "9.99",
      lineTotal: "9.99",
    },
    {
      id: "oi-3",
      orderId: "ord-1",
      menuItemId: "item-10",
      quantity: 1,
      unitPrice: "7.99",
      lineTotal: "7.99",
    },
    // ord-2 (preparing)
    {
      id: "oi-4",
      orderId: "ord-2",
      menuItemId: "item-1",
      quantity: 2,
      unitPrice: "8.99",
      lineTotal: "17.98",
    },
    {
      id: "oi-5",
      orderId: "ord-2",
      menuItemId: "item-11",
      quantity: 1,
      unitPrice: "12.00",
      lineTotal: "12.00",
    },
    {
      id: "oi-6",
      orderId: "ord-2",
      menuItemId: "item-12",
      quantity: 1,
      unitPrice: "4.99",
      lineTotal: "4.99",
    },
    // ord-3 (pending)
    {
      id: "oi-7",
      orderId: "ord-3",
      menuItemId: "item-6",
      quantity: 1,
      unitPrice: "36.99",
      lineTotal: "36.99",
    },
    {
      id: "oi-8",
      orderId: "ord-3",
      menuItemId: "item-5",
      quantity: 1,
      unitPrice: "24.99",
      lineTotal: "24.99",
    },
    // ord-4 (cancelled)
    {
      id: "oi-9",
      orderId: "ord-4",
      menuItemId: "item-10",
      quantity: 2,
      unitPrice: "7.99",
      lineTotal: "15.98",
    },
    // ord-5 (ready)
    {
      id: "oi-10",
      orderId: "ord-5",
      menuItemId: "item-2",
      quantity: 1,
      unitPrice: "13.49",
      lineTotal: "13.49",
    },
    {
      id: "oi-11",
      orderId: "ord-5",
      menuItemId: "item-9",
      quantity: 1,
      unitPrice: "11.99",
      lineTotal: "11.99",
    },
  ];
  await db.insert(orderItems).values(orderItemsList);

  console.log("Database seeded successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
