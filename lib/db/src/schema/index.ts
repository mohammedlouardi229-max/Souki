import { pgTable, serial, text, integer, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatar_url: text("avatar_url"),
  role: text("role").notNull().default("buyer"),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const designsTable = pgTable("designs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  image_url: text("image_url").notNull(),
  seller_id: text("seller_id").notNull(),
  seller_name: text("seller_name").notNull(),
  seller_avatar: text("seller_avatar"),
  status: text("status").notNull().default("pending"),
  product_types: text("product_types").array().notNull().default([]),
  base_price: numeric("base_price", { precision: 10, scale: 2 }).notNull().default("0"),
  seller_price: numeric("seller_price", { precision: 10, scale: 2 }).notNull(),
  commission: numeric("commission", { precision: 10, scale: 2 }).notNull().default("0"),
  tags: text("tags").array().notNull().default([]),
  sales_count: integer("sales_count").notNull().default(0),
  rating: numeric("rating", { precision: 3, scale: 2 }),
  review_count: integer("review_count").notNull().default(0),
  rejection_reason: text("rejection_reason"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  design_id: integer("design_id").notNull(),
  user_id: text("user_id").notNull(),
  user_name: text("user_name").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  user_id: text("user_id").notNull(),
  user_email: text("user_email"),
  user_name: text("user_name"),
  status: text("status").notNull().default("pending"),
  total_price: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  shipping_fee: numeric("shipping_fee", { precision: 10, scale: 2 }).notNull().default("30"),
  shipping_address: text("shipping_address"),
  notes: text("notes"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const orderItemsTable = pgTable("order_items", {
  id: serial("id").primaryKey(),
  order_id: integer("order_id").notNull(),
  design_id: integer("design_id").notNull(),
  design_title: text("design_title").notNull(),
  design_image: text("design_image").notNull(),
  product_type: text("product_type").notNull(),
  size: text("size").notNull(),
  color: text("color").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unit_price: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  seller_id: text("seller_id").notNull(),
  seller_earnings: numeric("seller_earnings", { precision: 10, scale: 2 }).notNull(),
});

export const insertDesignSchema = createInsertSchema(designsTable).omit({ id: true, created_at: true, updated_at: true, sales_count: true, review_count: true, base_price: true, commission: true, rating: true });
export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, created_at: true, updated_at: true });
export const insertOrderItemSchema = createInsertSchema(orderItemsTable).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, created_at: true });

export type User = typeof usersTable.$inferSelect;
export type Design = typeof designsTable.$inferSelect;
export type Order = typeof ordersTable.$inferSelect;
export type OrderItem = typeof orderItemsTable.$inferSelect;
export type Review = typeof reviewsTable.$inferSelect;
