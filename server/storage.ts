
import { db } from "./db";
import { gameState, withdrawals, type GameState, type InsertGameState, type Withdrawal, users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getGameState(userId: string): Promise<GameState | undefined>;
  createGameState(userId: string): Promise<GameState>;
  updateGameState(userId: string, updates: Partial<GameState>): Promise<GameState>;
  createWithdrawal(userId: string, data: { amount: number; ewallet: string; ewalletType: string }): Promise<Withdrawal>;
  getWithdrawals(userId: string): Promise<Withdrawal[]>;
  updateWithdrawal(withdrawalId: number, updates: Partial<Withdrawal>): Promise<Withdrawal>;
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
      .set({ ...updates, lastLogin: new Date() })
      .where(eq(gameState.userId, userId))
      .returning();
    return updated;
  }

  async createWithdrawal(userId: string, data: { amount: number; ewallet: string; ewalletType: string }): Promise<Withdrawal> {
    const [withdrawal] = await db.insert(withdrawals).values({
      userId,
      amount: data.amount,
      ewallet: data.ewallet,
      ewalletType: data.ewalletType,
      status: "pending",
    }).returning();
    return withdrawal;
  }

  async getWithdrawals(userId: string): Promise<Withdrawal[]> {
    return await db.select().from(withdrawals).where(eq(withdrawals.userId, userId));
  }

  async updateWithdrawal(withdrawalId: number, updates: Partial<Withdrawal>): Promise<Withdrawal> {
    const [updated] = await db.update(withdrawals)
      .set(updates)
      .where(eq(withdrawals.id, withdrawalId))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
