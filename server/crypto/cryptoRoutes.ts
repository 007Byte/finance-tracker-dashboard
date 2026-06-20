/**
 * server/crypto/cryptoRoutes.ts
 * REST API for Crypto Wallet CRUD.
 *
 * SECURITY CRITICAL:
 *   - Only PUBLIC wallet addresses are accepted and stored.
 *   - Private keys and seed phrases must NEVER be transmitted or stored.
 *   - The CryptoWalletSchema enforces no private_key field via .strict().
 *
 * All routes are authenticated and row-level secured to household_id.
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import db from '../db/client.js';
import { requireAuth } from '../auth/authMiddleware.js';
import { sanitizeDisplayName as sanitizeText } from '../../src/utils/sanitize.js';
import { CryptoWalletSchema } from '../../src/utils/validation.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

type AuthUser = { household_id: string; profile_id: string };

// GET /api/crypto-wallets — list wallets for a profile
router.get('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const profileId = (req.query.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household (row-level security)
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    const wallets = db.prepare(
      'SELECT * FROM crypto_wallets WHERE profile_id = ? ORDER BY chain ASC'
    ).all(profileId);

    return res.json({ ok: true, data: wallets });
  } catch (err) {
    console.error('[CryptoRoutes] GET /api/crypto-wallets error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// POST /api/crypto-wallets — add a new wallet (public address only)
router.post('/', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;

    // SECURITY: CryptoWalletSchema uses .strict() — any extra field (including private_key)
    // will cause validation to fail. Private keys must never reach this handler.
    const parsed = CryptoWalletSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: 'Validation failed', details: parsed.error.flatten() });
    }

    const { nickname, chain, wallet_address } = parsed.data;
    const profileId = (req.body.profile_id as string) ?? user.profile_id;

    // Verify profile belongs to this household
    const profile = db.prepare(
      'SELECT id FROM profiles WHERE id = ? AND household_id = ?'
    ).get(profileId, user.household_id);

    if (!profile) {
      return res.status(403).json({ ok: false, error: 'Profile not found or access denied' });
    }

    // Check for duplicate address on the same chain for this profile
    const duplicate = db.prepare(
      'SELECT id FROM crypto_wallets WHERE profile_id = ? AND chain = ? AND wallet_address = ?'
    ).get(profileId, chain, wallet_address);

    if (duplicate) {
      return res.status(409).json({ ok: false, error: 'This wallet address is already tracked for this chain' });
    }

    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO crypto_wallets
        (id, profile_id, chain, wallet_address, nickname, balance_native, balance_usd, last_synced)
      VALUES
        (@id, @profile_id, @chain, @wallet_address, @nickname, 0, 0, NULL)
    `).run({
      id,
      profile_id:     profileId,
      chain,
      wallet_address: wallet_address.trim(),
      nickname:       sanitizeText(nickname),
    });

    const created = db.prepare('SELECT * FROM crypto_wallets WHERE id = ?').get(id);
    return res.status(201).json({ ok: true, data: created });
  } catch (err) {
    console.error('[CryptoRoutes] POST /api/crypto-wallets error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// PATCH /api/crypto-wallets/:id — update nickname or balance (synced externally)
router.patch('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const { id } = req.params;

    // Verify ownership via household join (row-level security)
    const existing = db.prepare(`
      SELECT cw.id FROM crypto_wallets cw
      JOIN profiles pr ON pr.id = cw.profile_id
      WHERE cw.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Wallet not found or access denied' });
    }

    const { nickname, balance_native, balance_usd } = req.body;
    const updates: string[] = [];
    const params: Record<string, unknown> = { id };

    if (nickname !== undefined) {
      updates.push('nickname = @nickname');
      params.nickname = sanitizeText(nickname as string);
    }
    if (balance_native !== undefined) {
      updates.push('balance_native = @balance_native');
      params.balance_native = Number(balance_native);
    }
    if (balance_usd !== undefined) {
      updates.push('balance_usd = @balance_usd');
      params.balance_usd = Number(balance_usd);
    }
    if (balance_native !== undefined || balance_usd !== undefined) {
      updates.push('last_synced = @last_synced');
      params.last_synced = new Date().toISOString();
    }

    if (updates.length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid fields to update' });
    }

    db.prepare(`UPDATE crypto_wallets SET ${updates.join(', ')} WHERE id = @id`).run(params);
    const updated = db.prepare('SELECT * FROM crypto_wallets WHERE id = ?').get(id);
    return res.json({ ok: true, data: updated });
  } catch (err) {
    console.error('[CryptoRoutes] PATCH /api/crypto-wallets error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

// DELETE /api/crypto-wallets/:id — remove a wallet
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const user = (req as Request & { user: AuthUser }).user;
    const { id } = req.params;

    const existing = db.prepare(`
      SELECT cw.id FROM crypto_wallets cw
      JOIN profiles pr ON pr.id = cw.profile_id
      WHERE cw.id = ? AND pr.household_id = ?
    `).get(id, user.household_id);

    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Wallet not found or access denied' });
    }

    db.prepare('DELETE FROM crypto_wallets WHERE id = ?').run(id);
    return res.json({ ok: true, data: { id } });
  } catch (err) {
    console.error('[CryptoRoutes] DELETE /api/crypto-wallets error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

export default router;
