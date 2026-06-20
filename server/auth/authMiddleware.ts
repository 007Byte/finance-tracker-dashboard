/**
 * server/auth/authMiddleware.ts
 * Express middleware that validates JWT on every protected route.
 * Attaches verified user info to req.user.
 */

import { Request, Response, NextFunction } from 'express';
import { verifyToken, VerifiedToken } from './jwt.js';

// Extend Express Request type to include our auth user
declare global {
  namespace Express {
    interface Request {
      user?: VerifiedToken;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ ok: false, error: 'No authorization token provided' });
    return;
  }

  const token = authHeader.slice(7);
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Authentication failed';
    res.status(401).json({ ok: false, error: message });
  }
}

export function requireRole(role: 'admin' | 'contributor') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ ok: false, error: 'Not authenticated' });
      return;
    }
    const roleRank: Record<string, number> = {
      junior: 0,
      viewer: 1,
      contributor: 2,
      admin: 3,
    };
    if ((roleRank[req.user.role] ?? 0) < (roleRank[role] ?? 0)) {
      res.status(403).json({ ok: false, error: 'Insufficient permissions' });
      return;
    }
    next();
  };
}
