
import { z } from 'zod';
import { gameState, withdrawals, updateGameStateSchema } from './schema';

// Error schemas
export const errorSchemas = {
  unauthorized: z.object({ message: z.string() }),
  notFound: z.object({ message: z.string() }),
  badRequest: z.object({ message: z.string() }),
};

export const api = {
  game: {
    get: {
      method: 'GET' as const,
      path: '/api/game/state',
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    click: {
      method: 'POST' as const,
      path: '/api/game/click',
      responses: {
        200: z.object({ 
          balance: z.number(),
          clicked: z.number()
        }),
        401: errorSchemas.unauthorized,
      },
    },
    purchase: {
      method: 'POST' as const,
      path: '/api/game/purchase',
      input: z.object({
        businessId: z.string(),
      }),
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
    upgrade: {
      method: 'POST' as const,
      path: 'api/game/upgrade',
       input: z.object({
        businessId: z.string(),
      }),
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
    collect: {
      method: 'POST' as const,
      path: '/api/game/collect',
      input: z.object({
        businessId: z.string(),
      }),
      responses: {
        200: z.object({ 
          balance: z.number(), 
          amount: z.number() 
        }),
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
    watchAd: {
      method: 'POST' as const,
      path: '/api/game/watch-ad',
      responses: {
        200: z.object({ 
          balance: z.number(), 
          earned: z.number()
        }),
        429: errorSchemas.badRequest, // Too many ads watched
        401: errorSchemas.unauthorized,
      },
    },
    sync: { // For offline earnings and general sync
      method: 'POST' as const,
      path: '/api/game/sync',
      responses: {
        200: z.custom<typeof gameState.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    withdraw: {
      method: 'POST' as const,
      path: '/api/game/withdraw',
      input: z.object({
        amount: z.number().int().min(50000).max(5000000),
        ewallet: z.string().min(1),
        ewalletType: z.enum(['OVO', 'DANA', 'GCash', 'GrabPay', 'LinkAja']),
      }),
      responses: {
        200: z.object({
          withdrawal: z.custom<typeof withdrawals.$inferSelect>(),
          clientSecret: z.string().optional(),
        }),
        400: errorSchemas.badRequest,
        401: errorSchemas.unauthorized,
      },
    },
    getWithdrawals: {
      method: 'GET' as const,
      path: '/api/game/withdrawals',
      responses: {
        200: z.array(z.custom<typeof withdrawals.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
