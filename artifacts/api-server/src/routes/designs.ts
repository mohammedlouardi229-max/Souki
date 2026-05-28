import { Router } from "express";
import { db } from "@workspace/db";
import { designsTable, reviewsTable, orderItemsTable, ordersTable } from "@workspace/db";
import { eq, desc, sql, and, inArray } from "drizzle-orm";

const router = Router();

const COMMISSION_RATE = 0.20;
const BASE_COST = 80; // Base production cost in MAD

// GET /designs/top-selling  ← must come before /:id
router.get("/designs/top-selling", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 8;
    const designs = await db
      .select()
      .from(designsTable)
      .where(eq(designsTable.status, "approved"))
      .orderBy(desc(designsTable.sales_count))
      .limit(limit);

    res.json(designs.map(formatDesign));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /designs/seller  ← must come before /:id
router.get("/designs/seller", async (req, res) => {
  try {
    const sellerId = req.query.seller_id as string;
    if (!sellerId) return res.status(400).json({ error: "seller_id is required" });

    const designs = await db
      .select()
      .from(designsTable)
      .where(eq(designsTable.seller_id, sellerId))
      .orderBy(desc(designsTable.created_at));

    res.json(designs.map(formatDesign));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /designs - list approved designs
router.get("/designs", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;
    const productType = req.query.product_type as string | undefined;
    const tag = req.query.tag as string | undefined;

    let query = db.select().from(designsTable).where(eq(designsTable.status, "approved"));

    const designs = await db
      .select()
      .from(designsTable)
      .where(eq(designsTable.status, "approved"))
      .orderBy(desc(designsTable.created_at))
      .limit(limit)
      .offset(offset);

    const filtered = designs.filter(d => {
      if (productType && !d.product_types.includes(productType)) return false;
      if (tag && !d.tags.includes(tag)) return false;
      return true;
    });

    res.json(filtered.map(formatDesign));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /designs/:id
router.get("/designs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [design] = await db.select().from(designsTable).where(eq(designsTable.id, id));
    if (!design) return res.status(404).json({ error: "Design not found" });
    res.json(formatDesign(design));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /designs
router.post("/designs", async (req, res) => {
  try {
    const { title, description, image_url, seller_id, seller_name, seller_avatar, product_types, seller_price, tags } = req.body;
    if (!title || !image_url || !seller_id || !seller_name || !product_types || !seller_price) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const sp = Number(seller_price);
    const commission = sp * COMMISSION_RATE;
    const base_price = sp + commission;

    const [design] = await db.insert(designsTable).values({
      title,
      description,
      image_url,
      seller_id,
      seller_name,
      seller_avatar,
      product_types,
      seller_price: String(sp),
      commission: String(commission),
      base_price: String(base_price),
      tags: tags || [],
      status: "pending",
    }).returning();

    res.status(201).json(formatDesign(design));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /designs/:id
router.patch("/designs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, description, product_types, seller_price, tags } = req.body;

    const updates: Record<string, unknown> = { updated_at: new Date() };
    if (title) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (product_types) updates.product_types = product_types;
    if (tags) updates.tags = tags;
    if (seller_price) {
      const sp = Number(seller_price);
      updates.seller_price = String(sp);
      updates.commission = String(sp * COMMISSION_RATE);
      updates.base_price = String(sp + sp * COMMISSION_RATE);
    }

    const [design] = await db.update(designsTable).set(updates).where(eq(designsTable.id, id)).returning();
    if (!design) return res.status(404).json({ error: "Design not found" });
    res.json(formatDesign(design));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /designs/:id
router.delete("/designs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(designsTable).where(eq(designsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /designs/:id/approve
router.patch("/designs/:id/approve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [design] = await db.update(designsTable)
      .set({ status: "approved", updated_at: new Date() })
      .where(eq(designsTable.id, id))
      .returning();
    if (!design) return res.status(404).json({ error: "Design not found" });
    res.json(formatDesign(design));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /designs/:id/reject
router.patch("/designs/:id/reject", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: "Reason is required" });

    const [design] = await db.update(designsTable)
      .set({ status: "rejected", rejection_reason: reason, updated_at: new Date() })
      .where(eq(designsTable.id, id))
      .returning();
    if (!design) return res.status(404).json({ error: "Design not found" });
    res.json(formatDesign(design));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /designs/:id/reviews
router.get("/designs/:id/reviews", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const reviews = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.design_id, id))
      .orderBy(desc(reviewsTable.created_at));
    res.json(reviews);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /designs/:id/reviews
router.post("/designs/:id/reviews", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { user_id, user_name, rating, comment } = req.body;
    if (!user_id || !user_name || !rating) return res.status(400).json({ error: "Missing required fields" });

    const [review] = await db.insert(reviewsTable).values({
      design_id: id,
      user_id,
      user_name,
      rating: Number(rating),
      comment,
    }).returning();

    // Update design rating
    const allReviews = await db.select().from(reviewsTable).where(eq(reviewsTable.design_id, id));
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await db.update(designsTable).set({
      rating: String(avg.toFixed(2)),
      review_count: allReviews.length,
    }).where(eq(designsTable.id, id));

    res.status(201).json(review);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function formatDesign(d: typeof designsTable.$inferSelect) {
  return {
    ...d,
    base_price: Number(d.base_price),
    seller_price: Number(d.seller_price),
    commission: Number(d.commission),
    rating: d.rating ? Number(d.rating) : null,
  };
}

export default router;
