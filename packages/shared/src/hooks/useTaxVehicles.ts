/**
 * src/hooks/useTaxVehicles.ts
 * CRUD hook for tax-advantaged vehicle records.
 * Demo mode: in-memory operations on MOCK_TAX_VEHICLES.
 * Live mode: REST calls to /api/tax-vehicles.
 */

import { useState, useCallback } from 'react';
import { useAuth, IS_DEMO_MODE } from '../auth/AuthContext.js';
import { MOCK_TAX_VEHICLES } from '../data/mockData.js';
import type { TaxVehicle, TaxVehicleType } from '../types/index.js';

export interface NewTaxVehicle {
  type: TaxVehicleType;
  institution: string;
  annual_contribution_limit: number;
  ytd_contribution: number;
  balance: number;
  year: number;
}

export function useTaxVehicles(profileId?: string) {
  const { user } = useAuth();

  const [vehicles, setVehicles] = useState<TaxVehicle[]>(() => {
    if (IS_DEMO_MODE) {
      return MOCK_TAX_VEHICLES.filter((v) => !profileId || v.profile_id === profileId);
    }
    return [];
  });
  const [isLoading, setIsLoading] = useState(!IS_DEMO_MODE);
  const [error, setError]         = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (IS_DEMO_MODE) return;
    if (!user) return;
    setIsLoading(true);
    try {
      const params = profileId ? `?profile_id=${profileId}` : '';
      const res = await fetch(`/api/tax-vehicles${params}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json();
      if (json.ok) setVehicles(json.data);
      else setError(json.error);
    } catch {
      setError('Failed to load tax vehicles');
    } finally {
      setIsLoading(false);
    }
  }, [user, profileId]);

  const addVehicle = useCallback(async (data: NewTaxVehicle): Promise<TaxVehicle | null> => {
    if (IS_DEMO_MODE) {
      const newVehicle: TaxVehicle = {
        id: `tax-demo-${Date.now()}`,
        profile_id: profileId ?? 'demo-profile-admin',
        ...data,
      };
      setVehicles((prev) => [...prev, newVehicle]);
      return newVehicle;
    }
    if (!user) return null;
    try {
      const res = await fetch('/api/tax-vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ ...data, profile_id: profileId }),
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return json.data; }
      setError(json.error);
      return null;
    } catch {
      setError('Failed to add vehicle');
      return null;
    }
  }, [user, profileId, refresh]);

  const updateVehicle = useCallback(async (id: string, updates: Partial<TaxVehicle>): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setVehicles((prev) => prev.map((v) => v.id === id ? { ...v, ...updates } : v));
      return true;
    }
    if (!user) return false;
    try {
      const res = await fetch(`/api/tax-vehicles/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return true; }
      setError(json.error);
      return false;
    } catch {
      setError('Failed to update vehicle');
      return false;
    }
  }, [user, refresh]);

  const deleteVehicle = useCallback(async (id: string): Promise<boolean> => {
    if (IS_DEMO_MODE) {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      return true;
    }
    if (!user) return false;
    try {
      const res = await fetch(`/api/tax-vehicles/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json();
      if (json.ok) { await refresh(); return true; }
      setError(json.error);
      return false;
    } catch {
      setError('Failed to delete vehicle');
      return false;
    }
  }, [user, refresh]);

  /** Quick-action: set YTD to the annual limit */
  const maxOut = useCallback(async (id: string): Promise<boolean> => {
    const vehicle = vehicles.find((v) => v.id === id);
    if (!vehicle) return false;
    return updateVehicle(id, { ytd_contribution: vehicle.annual_contribution_limit });
  }, [vehicles, updateVehicle]);

  return { vehicles, isLoading, error, refresh, addVehicle, updateVehicle, deleteVehicle, maxOut };
}
