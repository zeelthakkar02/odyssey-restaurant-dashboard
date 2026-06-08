import { OpenAPIHono } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import menuRouter from "./routes/menu";
import ordersRouter from "./routes/orders";
import customersRouter from "./routes/customers";
import settingsRouter from "./routes/settings";
import statsRouter from "./routes/stats";

const app = new OpenAPIHono<{ Bindings: { DATABASE_URL: string } }>();

// Enable CORS for frontend requests
app.use("*", cors());

app.get("/", (c) =>
  c.json({
    message: "Odyssey Restaurant Operations Backend running.",
  })
);

// Mount route routers
app.route("/menu-items", menuRouter);
app.route("/orders", ordersRouter);
app.route("/customers", customersRouter);
app.route("/settings", settingsRouter);
app.route("/stats", statsRouter);

// Serve OpenAPI contract spec
app.doc("/doc", {
  openapi: "3.0.0",
  info: {
    title: "Odyssey Restaurant API",
    version: "1.0.0",
  },
});

export default app;