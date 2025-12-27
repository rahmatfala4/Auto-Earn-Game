
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth"; // Import users from auth

// Game constants
export const BUSINESS_TYPES = [
  { id: "lemonade", name: "Lemonade Stand", baseCost: 10, baseRevenue: 1, duration: 1000 },
  { id: "newspaper", name: "Newspaper Delivery", baseCost: 100, baseRevenue: 5, duration: 3000 },
  { id: "carwash", name: "Car Wash", baseCost: 500, baseRevenue: 20, duration: 5000 },
  { id: "pizza", name: "Pizza Delivery", baseCost: 1000, baseRevenue: 50, duration: 10000 },
  { id: "donut", name: "Donut Shop", baseCost: 5000, baseRevenue: 200, duration: 20000 },
] as const;

export type BusinessType = typeof BUSINESS_TYPES[number];

// Game State Table
export const gameState = pgTable("game_state", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => users.id),
  balance: integer("balance").default(0).notNull(),
  clickPower: integer("click_power").default(1).notNull(),
  // Store business upgrades as JSON: { "lemonade": { level: 1, last collected: timestamp }, ... }
  businesses: jsonb("businesses").$type<Record<string, { level: number, lastCollected?: number }>>().default({}).notNull(),
  lastLogin: timestamp("last_login").defaultNow(),
});

// Schema for updating game state
export const updateGameStateSchema = createInsertSchema(gameState).omit({ 
  id: true, 
  userId: true, 
  lastLogin: true 
});

export type GameState = typeof gameState.$inferSelect;
export type InsertGameState = z.infer<typeof updateGameStateSchema>;

// Google AdMob Configuration
export const ADMOB_CONFIG = {
  publisherId: "pub-4097764438032261",
  appId: "ca-app-pub-4097764438032261~9793485063",
  rewardAdUnitId: "ca-app-pub-4097764438032261/2278791277",
  rewardAmount: 500, // Amount earned for watching a reward ad
};

export * from "./models/auth";
