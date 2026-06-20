/**
 * src/lib/api.ts
 * Unified data access layer for WealthUp.
 *
 * PATTERN: Each function checks isCloudEnabled() and routes to either:
 *   - Supabase (cloud mode) — direct Postgres queries via RLS
 *   - Express API (local mode) — existing /api/* endpoints
 *
 * This allows the app to work in both modes during migration.
 * Once fully migrated, the Express fallback paths can be removed.
 */

import { supabase, isCloudEnabled } from './supabase.js';
import type { TableInsert, TableUpdate } from './database.types.js';
import type { CoachContext } from '../types/index.js';
import { apiRequest } from '../services/apiClient.js';

// ─────────────────────────────────────────────────────────
// In-memory JWT token (security: never persisted to localStorage)
// ─────────────────────────────────────────────────────────
let _authToken: string | null = null;

export function setAuthToken(token: string | null) {
  _authToken = token;
}

// ─────────────────────────────────────────────
// Express API fallback (local mode)
// ─────────────────────────────────────────────

async function expressGet<T>(path: string): Promise<T> {
  const response = await apiRequest<T>(path, { token: _authToken ?? undefined });
  if (!response.ok) throw new Error(response.error ?? 'API error');
  return response.data!;
}

async function expressPost<T>(path: string, body: unknown): Promise<T> {
  const response = await apiRequest<T>(path, { method: 'POST', body, token: _authToken ?? undefined });
  if (!response.ok) throw new Error(response.error ?? 'API error');
  return response.data!;
}

async function expressPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await apiRequest<T>(path, { method: 'PATCH', body, token: _authToken ?? undefined });
  if (!response.ok) throw new Error(response.error ?? 'API error');
  return response.data!;
}

async function expressDelete(path: string): Promise<void> {
  const response = await apiRequest<void>(path, { method: 'DELETE', token: _authToken ?? undefined });
  if (!response.ok) throw new Error(response.error ?? 'API error');
}

/** Throws if supabase client is null */
function sb() {
  if (!supabase) throw new Error('Supabase not configured');
  return supabase;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC API — Used by hooks and components
// ═══════════════════════════════════════════════════════════════════════════════

// ── Pillars ──────────────────────────────────────────────────────────────────

export async function fetchPillars(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('pillars')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/pillars');
}

export async function createPillar(pillar: TableInsert<'pillars'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('pillars')
      .insert(pillar)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/pillars', pillar);
}

export async function updatePillar(id: string, updates: TableUpdate<'pillars'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('pillars')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPatch(`/pillars/${id}`, updates);
}

export async function deletePillar(id: string) {
  if (isCloudEnabled()) {
    const { error } = await sb().from('pillars').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  return expressDelete(`/pillars/${id}`);
}

// ── Accounts ─────────────────────────────────────────────────────────────────

export async function fetchAccounts(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('accounts')
      .select('*')
      .eq('profile_id', profileId);
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/accounts');
}

// ── Tax Vehicles ─────────────────────────────────────────────────────────────

export async function fetchTaxVehicles(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('tax_vehicles')
      .select('*')
      .eq('profile_id', profileId);
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/tax-vehicles');
}

export async function createTaxVehicle(vehicle: TableInsert<'tax_vehicles'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('tax_vehicles')
      .insert(vehicle)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/tax-vehicles', vehicle);
}

export async function updateTaxVehicle(id: string, updates: TableUpdate<'tax_vehicles'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('tax_vehicles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPatch(`/tax-vehicles/${id}`, updates);
}

export async function deleteTaxVehicle(id: string) {
  if (isCloudEnabled()) {
    const { error } = await sb().from('tax_vehicles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  return expressDelete(`/tax-vehicles/${id}`);
}

// ── Crypto Wallets ───────────────────────────────────────────────────────────

export async function fetchCryptoWallets(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('crypto_wallets')
      .select('*')
      .eq('profile_id', profileId);
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/crypto-wallets');
}

export async function createCryptoWallet(wallet: TableInsert<'crypto_wallets'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('crypto_wallets')
      .insert(wallet)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/crypto-wallets', wallet);
}

export async function deleteCryptoWallet(id: string) {
  if (isCloudEnabled()) {
    const { error } = await sb().from('crypto_wallets').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  return expressDelete(`/crypto-wallets/${id}`);
}

// ── Goals ────────────────────────────────────────────────────────────────────

export async function fetchGoals(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('goals')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/goals');
}

export async function createGoal(goal: TableInsert<'goals'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('goals')
      .insert(goal)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/goals', goal);
}

export async function updateGoal(id: string, updates: TableUpdate<'goals'>) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('goals')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPatch(`/goals/${id}`, updates);
}

// ── Transactions ─────────────────────────────────────────────────────────────

export async function fetchTransactions(profileId: string, limit = 50) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('transactions')
      .select('*')
      .eq('profile_id', profileId)
      .order('date', { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet(`/transactions?limit=${limit}`);
}

// ── XP Events ────────────────────────────────────────────────────────────────

export async function fireXpEvent(eventType: string, description?: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('xp-event', {
      body: { event_type: eventType, description },
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/xp-events', { event_type: eventType, description });
}

export async function fetchGamificationSummary() {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('xp-event', {
      method: 'GET',
      body: null,
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/gamification/summary');
}

// ── Coach ────────────────────────────────────────────────────────────────────

/**
 * Send a message to the AI Wealth Coach.
 * @param context - Must be CoachContext (aggregated, anonymised data only).
 *                  Type constraint prevents PII from being passed to the Edge Function.
 */
export async function sendCoachMessage(message: string, context?: CoachContext) {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('ai-coach', {
      body: { message, context },
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/coach', { message, context });
}

export async function fetchCoachHistory() {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('ai-coach', {
      method: 'GET',
      body: null,
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/coach/history');
}

export async function clearCoachHistory() {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('ai-coach', {
      method: 'DELETE',
      body: null,
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressDelete('/coach/history');
}

// ── Community ────────────────────────────────────────────────────────────────

export async function fetchStrategies(params?: {
  tier?: string;
  category?: string;
  sort?: string;
  limit?: number;
}) {
  if (isCloudEnabled()) {
    let query = sb()
      .from('community_strategies')
      .select('*')
      .eq('is_active', true);

    if (params?.tier) query = query.eq('tier', params.tier as 'starter' | 'builder' | 'investor' | 'gold' | 'platinum' | 'diamond');
    if (params?.category) query = query.eq('category', params.category as 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection');

    switch (params?.sort) {
      case 'score_impact':
        query = query.order('avg_score_improvement', { ascending: false });
        break;
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      default:
        query = query.order('upvotes', { ascending: false });
    }

    query = query.limit(params?.limit ?? 20);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
  }

  const qs = new URLSearchParams();
  if (params?.tier) qs.set('tier', params.tier);
  if (params?.category) qs.set('category', params.category);
  if (params?.sort) qs.set('sort', params.sort);
  if (params?.limit) qs.set('limit', String(params.limit));

  return expressGet(`/community/strategies?${qs.toString()}`);
}

export async function submitStrategy(strategy: {
  title: string;
  description: string;
  category: string;
  tier: string;
  difficulty: string;
  time_to_results: string;
}) {
  if (isCloudEnabled()) {
    const { data, error } = await sb().functions.invoke('community-strategy', {
      body: strategy,
    });
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/community/strategies', strategy);
}

// ── Investments ──────────────────────────────────────────────────────────────

export async function fetchSavedInvestments(profileId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('user_saved_investments')
      .select('*')
      .eq('profile_id', profileId);
    if (error) throw new Error(error.message);
    return data;
  }
  return expressGet('/investments/saved');
}

export async function saveInvestment(profileId: string, investmentId: string) {
  if (isCloudEnabled()) {
    const { data, error } = await sb()
      .from('user_saved_investments')
      .insert({ profile_id: profileId, investment_id: investmentId })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
  return expressPost('/investments/saved', { investment_id: investmentId });
}

export async function unsaveInvestment(id: string) {
  if (isCloudEnabled()) {
    const { error } = await sb().from('user_saved_investments').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  return expressDelete(`/investments/saved/${id}`);
}

// ── Auth (Supabase Auth integration) ─────────────────────────────────────────

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await sb().auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await sb().auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function signOut() {
  if (isCloudEnabled()) {
    const { error } = await sb().auth.signOut();
    if (error) throw new Error(error.message);
    return;
  }
  return expressPost('/auth/logout', {});
}

export async function getCurrentUser() {
  if (isCloudEnabled()) {
    const { data: { user }, error } = await sb().auth.getUser();
    if (error) throw new Error(error.message);
    return user;
  }
  return expressGet('/auth/me');
}
