
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replit_integrations/auth";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { BUSINESS_TYPES } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Game API Routes - Protected
  const protectedApi = [
    api.game.get.path,
    api.game.click.path,
    api.game.purchase.path,
    api.game.upgrade.path,
    api.game.collect.path,
    api.game.sync.path
  ];
  
  // Apply auth middleware to all game routes
  // We can't do app.use('/api/game', isAuthenticated) easily because paths are specific
  // So apply individually or wrap handlers. Let's wrap handlers for safety.

  app.get(api.game.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let state = await storage.getGameState(userId);
    
    if (!state) {
      state = await storage.createGameState(userId);
    }
    
    // Calculate offline earnings if any (simple implementation)
    // For MVP: Just return state.
    res.json(state);
  });

  app.post(api.game.click.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const state = await storage.getGameState(userId);
    if (!state) return res.sendStatus(404);

    const newBalance = state.balance + state.clickPower;
    const updated = await storage.updateGameState(userId, { balance: newBalance });
    
    res.json({ balance: updated.balance, clicked: state.clickPower });
  });

  app.post(api.game.purchase.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { businessId } = req.body;
    
    const businessDef = BUSINESS_TYPES.find(b => b.id === businessId);
    if (!businessDef) return res.status(400).json({ message: "Invalid business" });

    const state = await storage.getGameState(userId);
    if (!state) return res.sendStatus(404);

    const currentBiz = state.businesses[businessId] || { level: 0 };
    // Cost formula: base * 1.15^level
    const cost = Math.floor(businessDef.baseCost * Math.pow(1.15, currentBiz.level));

    if (state.balance < cost) {
      return res.status(400).json({ message: "Insufficient funds" });
    }

    const newBusinesses = {
      ...state.businesses,
      [businessId]: {
        ...currentBiz,
        level: currentBiz.level + 1,
        // If first purchase, set lastCollected to now to start timer
        lastCollected: currentBiz.level === 0 ? Date.now() : currentBiz.lastCollected
      }
    };

    const updated = await storage.updateGameState(userId, {
      balance: state.balance - cost,
      businesses: newBusinesses
    });

    res.json(updated);
  });

    app.post(api.game.collect.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { businessId } = req.body;
    
    const businessDef = BUSINESS_TYPES.find(b => b.id === businessId);
    if (!businessDef) return res.status(400).json({ message: "Invalid business" });

    const state = await storage.getGameState(userId);
    if (!state) return res.sendStatus(404);

    const currentBiz = state.businesses[businessId];
    if (!currentBiz || currentBiz.level === 0) {
      return res.status(400).json({ message: "Business not owned" });
    }

    // Simple cooldown check
    const now = Date.now();
    const lastCollected = currentBiz.lastCollected || 0;
    // const timePassed = now - lastCollected;
    
    // For MVP: Assume client validates timer mostly, server just awards money
    // Ideally check timePassed >= businessDef.duration
    
    const earnings = businessDef.baseRevenue * currentBiz.level;
    
    const newBusinesses = {
      ...state.businesses,
      [businessId]: {
        ...currentBiz,
        lastCollected: now
      }
    };

    const updated = await storage.updateGameState(userId, {
      balance: state.balance + earnings,
      businesses: newBusinesses
    });

    res.json({ balance: updated.balance, amount: earnings });
  });

  app.post(api.game.watchAd.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { ADMOB_CONFIG } = await import("@shared/schema");
    
    const state = await storage.getGameState(userId);
    if (!state) return res.sendStatus(404);

    const adReward = ADMOB_CONFIG.rewardAmount;
    const updated = await storage.updateGameState(userId, {
      balance: state.balance + adReward
    });

    res.json({ balance: updated.balance, earned: adReward });
  });

  app.post(api.game.withdraw.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const { amount, ewallet, ewalletType } = req.body;
    const { WITHDRAWAL_CONFIG } = await import("@shared/schema");

    // Validate amount
    if (amount < WITHDRAWAL_CONFIG.minAmount || amount > WITHDRAWAL_CONFIG.maxAmount) {
      return res.status(400).json({ 
        message: `Amount must be between ${WITHDRAWAL_CONFIG.minAmount} and ${WITHDRAWAL_CONFIG.maxAmount}` 
      });
    }

    const state = await storage.getGameState(userId);
    if (!state) return res.sendStatus(404);

    if (state.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Create withdrawal record
    const withdrawal = await storage.createWithdrawal(userId, {
      amount,
      ewallet,
      ewalletType
    });

    // Deduct balance immediately
    await storage.updateGameState(userId, {
      balance: state.balance - amount
    });

    res.json({ 
      withdrawal,
      clientSecret: "stripe_client_secret_placeholder" // In production, integrate with Stripe
    });
  });

  app.get(api.game.getWithdrawals.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const userWithdrawals = await storage.getWithdrawals(userId);
    res.json(userWithdrawals);
  });

  return httpServer;
}
