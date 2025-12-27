
import { db } from "./db";
import { gameState, type GameState, type InsertGameState, users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getGameState(userId: string): Promise<GameState | undefined>;
  createGameState(userId: string): Promise<GameState>;
  updateGameState(userId: string, updates: Partial<GameState>): Promise<GameState>;
}

export class DatabaseStorage implements IStorage {
  async getGameState(userId: string): Promise<GameState | undefined> {
    const [state] = await db.select().from(gameState).where(eq(gameState.userId, userId));
    return state;
  }

  async createGameState(userId: string): Promise<GameState> {
    const [state] = await db.insert(gameState).values({
      userId,
      balance: 0,
      clickPower: 1,
      businesses: {},
    }).returning();
    return state;
  }

  async updateGameState(userId: string, updates: Partial<GameState>): Promise<GameState> {
    const [updated] = await db.update(gameState)
      .set({ ...updates, lastLogin: new Date() }) // Always update last login on state change
      .where(eq(gameState.userId, userId))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
