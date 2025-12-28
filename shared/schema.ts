import { pgTable, text, serial, integer, doublePrecision, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  balance: doublePrecision("balance").notNull().default(1000.0),
});

export const spins = pgTable("spins", {
  id: serial("id").primaryKey(),
  userId: integer("userId").references(() => users.id),
  bet: doublePrecision("bet").notNull(),
  win: doublePrecision("win").notNull(),
  result: text("result").array().notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  balance: true,
});

export const insertSpinSchema = createInsertSchema(spins).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Spin = typeof spins.$inferSelect;
export type InsertSpin = z.infer<typeof insertSpinSchema>;
