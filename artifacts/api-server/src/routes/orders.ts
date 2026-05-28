import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, designsTable } from "@workspace/db";
import { eq, and, sql, desc } from "drizzle-orm";

const router = Router();

// GET /orders
router.get("/orders", async (req, res) => {
  try {
    const userId = req.query.user_id as string | undefined;
    const sellerId = req.query.seller_id as string | undefined;
    const status = req.query.status as string | undefined;

    let orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.created_at));

    if (userId) orders = orders.filter(o => o.user_id === userId);
    if (status) orders = orders.filter(o => o.status === status);

    // Fetch items for each order
    const ordersWithItems = await Promise.all(orders.map(async (order) => {
      let items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.order_id, order.id));
      if (sellerId) items = items.filter(i => i.seller_id === sellerId);
      return formatOrder(order, items);
    }));

    const result = sellerId
      ? ordersWithItems.filter(o => o.items.length > 0)
      : ordersWithItems;

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /orders
router.post("/orders", async (req, res) => {
  try {
    const { user_id, user_email, user_name, shipping_fee, shipping_address, notes, items } = req.body;
    if (!user_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const totalItems = items.reduce((sum: number, i: { unit_price: number; quantity: number }) =>
      sum + Number(i.unit_price) * Number(i.quantity), 0);
    const total_price = totalItems + Number(shipping_fee || 30);

    const [order] = await db.insert(ordersTable).values({
      user_id,
      user_email,
      user_name,
      shipping_fee: String(shipping_fee || 30),
      shipping_address,
      notes,
      total_price: String(total_price),
      status: "pending",
    }).returning();

    const insertedItems = await db.insert(orderItemsTable).values(
      items.map((item: {
        design_id: number; design_title: string; design_image: string;
        product_type: string; size: string; color: string; quantity: number;
        unit_price: number; seller_id: string; seller_earnings: number;
      }) => ({
        order_id: order.id,
        design_id: item.design_id,
        design_title: item.design_title,
        design_image: item.design_image,
        product_type: item.product_type,
        size: item.size,
        color: item.color,
        quantity: Number(item.quantity),
        unit_price: String(item.unit_price),
        seller_id: item.seller_id,
        seller_earnings: String(item.seller_earnings),
      }))
    ).returning();

    // Update sales count for each design
    for (const item of items as { design_id: number }[]) {
      await db.update(designsTable)
        .set({ sales_count: sql`${designsTable.sales_count} + 1` })
        .where(eq(designsTable.id, item.design_id));
    }

    res.status(201).json(formatOrder(order, insertedItems));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:id
router.get("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Order not found" });

    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.order_id, id));
    res.json(formatOrder(order, items));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /orders/:id
router.patch("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, notes } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required" });

    const updates: Record<string, unknown> = { status, updated_at: new Date() };
    if (notes) updates.notes = notes;

    const [order] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Order not found" });

    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.order_id, id));
    res.json(formatOrder(order, items));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatOrder(order: typeof ordersTable.$inferSelect, items: typeof orderItemsTable.$inferSelect[]) {
  return {
    ...order,
    total_price: Number(order.total_price),
    shipping_fee: Number(order.shipping_fee),
    items: items.map(i => ({
      ...i,
      unit_price: Number(i.unit_price),
      seller_earnings: Number(i.seller_earnings),
    })),
  };
}

export default router;
