import { describe, it, expect, vi, beforeEach } from "vitest";
import app from "../index";
import { getDb } from "../db/client";

// Mock the DB client
vi.mock("../db/client", () => {
  const mockDb = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  return {
    getDb: () => mockDb,
  };
});

describe("Orders API Endpoints", () => {
  let db: any;

  beforeEach(() => {
    vi.restoreAllMocks();
    db = getDb("mock-url");
  });

  describe("POST /orders/status (Transitions)", () => {
    it("should reject invalid order status transitions", async () => {
      // Mock finding the order (currently completed)
      db.select.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: "ord-test",
              customerId: "cust-1",
              status: "completed", // current status is completed
              total: "32.97",
              createdAt: new Date(),
            },
          ]),
        }),
      });

      // Try transition from completed to cancelled (invalid)
      const res = await app.request("http://localhost/orders/ord-test/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      }, {
        DATABASE_URL: "mock-url",
      });

      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data).toHaveProperty("error");
      expect((data as any).error).toContain("Invalid transition");
    });

    it("should allow valid transitions (e.g., pending to accepted)", async () => {
      // Mock order retrieval (current pending)
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([
            {
              id: "ord-test",
              customerId: "cust-1",
              status: "pending", // current pending
              total: "30.00",
              createdAt: new Date(),
            },
          ]),
        }),
      });

      // Mock DB updates
      db.update.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue({}),
        }),
      });

      // Mock final order hydration fetches
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([
            {
              id: "ord-test",
              customerId: "cust-1",
              status: "accepted", // updated status
              total: "30.00",
              createdAt: new Date(),
            },
          ]),
        }),
      });
      // customer fetch mock
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([{ id: "cust-1", name: "John Doe" }]),
        }),
      });
      // items fetch mock
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([]),
        }),
      });

      const res = await app.request("http://localhost/orders/ord-test/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "accepted" }),
      }, {
        DATABASE_URL: "mock-url",
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty("status", "accepted");
    });
  });

  describe("POST /orders (Creation)", () => {
    it("should reject orders with unavailable/out-of-stock menu items", async () => {
      // Mock customer validation
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([{ id: "cust-1", name: "John Doe" }]),
        }),
      });
      // Mock settings validation
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([{ orderingEnabled: true, autoAcceptOrders: false }]),
        }),
      });
      // Mock item lookup: isAvailable: false (out of stock!)
      db.select.mockReturnValueOnce({
        from: vi.fn().mockReturnValueOnce({
          where: vi.fn().mockResolvedValueOnce([
            {
              id: "item-out",
              name: "Salmon Fillet",
              price: "28.50",
              isAvailable: false, // Out of Stock!
            },
          ]),
        }),
      });

      const res = await app.request("http://localhost/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: "cust-1",
          items: [{ menuItemId: "item-out", quantity: 1 }],
        }),
      }, {
        DATABASE_URL: "mock-url",
      });

      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data).toHaveProperty("error");
      expect((data as any).error).toContain("out of stock");
    });
  });
});
