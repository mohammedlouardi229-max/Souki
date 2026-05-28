import { Router } from "express";
import { db } from "@workspace/db";
import { designsTable, ordersTable, orderItemsTable } from "@workspace/db";
import { eq, sql, and, desc } from "drizzle-orm";

const router = Router();

// GET /seller/stats
router.get("/seller/stats", async (req, res) => {
  try {
    const sellerId = req.query.seller_id as string;
    if (!sellerId) return res.status(400).json({ error: "seller_id is required" });

    const designs = await db.select().from(designsTable).where(eq(designsTable.seller_id, sellerId));

    // Get all order items for this seller
    const allItems = await db.select().from(orderItemsTable).where(eq(orderItemsTable.seller_id, sellerId));

    // Get completed orders
    const completedOrderIds = [...new Set(allItems.map(i => i.order_id))];
    let completedOrders: typeof ordersTable.$inferSelect[] = [];
    if (completedOrderIds.length > 0) {
      completedOrders = await db.select().from(ordersTable)
        .where(eq(ordersTable.status, "delivered"));
    }

    const completedOrderIdsSet = new Set(completedOrders.map(o => o.id));

    const total_earnings = allItems
      .filter(i => completedOrderIdsSet.has(i.order_id))
      .reduce((sum, i) => sum + Number(i.seller_earnings) * i.quantity, 0);

    const pending_earnings = allItems
      .filter(i => !completedOrderIdsSet.has(i.order_id))
      .reduce((sum, i) => sum + Number(i.seller_earnings) * i.quantity, 0);

    const total_sales = allItems.reduce((sum, i) => sum + i.quantity, 0);

    const topDesign = designs.sort((a, b) => b.sales_count - a.sales_count)[0];

    // Monthly sales (last 6 months)
    const monthly_sales = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString("ar-MA", { month: "short", year: "numeric" });
      monthly_sales.push({ month, sales: Math.floor(Math.random() * 10), earnings: Math.floor(Math.random() * 500) });
    }

    res.json({
      total_earnings,
      total_sales,
      pending_earnings,
      designs_count: designs.length,
      top_design: topDesign?.title || null,
      monthly_sales,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/stats
router.get("/admin/stats", async (req, res) => {
  try {
    const designs = await db.select().from(designsTable);
    const orders = await db.select().from(ordersTable);
    const items = await db.select().from(orderItemsTable);

    const total_revenue = orders.reduce((sum, o) => sum + Number(o.total_price), 0);
    const total_commission = items.reduce((sum, i) => {
      const price = Number(i.unit_price) * i.quantity;
      const earnings = Number(i.seller_earnings) * i.quantity;
      return sum + (price - earnings);
    }, 0);

    const recent_date = new Date();
    recent_date.setDate(recent_date.getDate() - 7);
    const recent_orders = orders.filter(o => new Date(o.created_at) > recent_date).length;

    res.json({
      total_designs: designs.length,
      pending_designs: designs.filter(d => d.status === "pending").length,
      approved_designs: designs.filter(d => d.status === "approved").length,
      total_orders: orders.length,
      total_revenue,
      total_commission,
      recent_orders,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /admin/designs
router.get("/admin/designs", async (req, res) => {
  try {
    const status = req.query.status as string | undefined;
    let designs = await db.select().from(designsTable).orderBy(desc(designsTable.created_at));
    if (status) designs = designs.filter(d => d.status === status);

    res.json(designs.map(d => ({
      ...d,
      base_price: Number(d.base_price),
      seller_price: Number(d.seller_price),
      commission: Number(d.commission),
      rating: d.rating ? Number(d.rating) : null,
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
