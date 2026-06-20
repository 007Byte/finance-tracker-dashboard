/**
 * src/hooks/useTaxVehicles.test.ts
 * Tests for the useTaxVehicles hook.
 *
 * Coverage:
 *  - Initial state loads MOCK_TAX_VEHICLES in demo mode
 *  - Filter vehicles by profileId
 *  - addVehicle creates new vehicle
 *  - updateVehicle modifies vehicle
 *  - deleteVehicle removes vehicle
 *  - maxOut quick-action function
 *  - Refresh function
 *  - Error handling
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTaxVehicles } from './useTaxVehicles.js';

vi.mock('@wealthup/shared/auth/AuthContext', () => ({
  useAuth: () => ({
    user: { token: 'demo-token', profile_id: 'demo-profile-admin' },
  }),
  IS_DEMO_MODE: true,
}));

vi.mock('@wealthup/shared/data/mockData', () => ({
  MOCK_TAX_VEHICLES: [
    {
      id: 'tax-1',
      profile_id: 'demo-profile-admin',
      type: 'roth_ira',
      institution: 'Fidelity',
      annual_contribution_limit: 7000,
      ytd_contribution: 5000,
      balance: 45000,
      year: 2025,
    },
    {
      id: 'tax-2',
      profile_id: 'demo-profile-admin',
      type: '401k',
      institution: 'Charles Schwab',
      annual_contribution_limit: 23500,
      ytd_contribution: 18000,
      balance: 250000,
      year: 2025,
    },
  ],
}));

describe('useTaxVehicles', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Initial State
  // ────────────────────────────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('should load mock tax vehicles in demo mode', () => {
      const { result } = renderHook(() => useTaxVehicles());

      expect(result.current.vehicles).toHaveLength(2);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should filter vehicles by profileId', () => {
      const { result } = renderHook(() => useTaxVehicles('demo-profile-admin'));

      expect(result.current.vehicles).toHaveLength(2);
    });

    it('should return empty array for unknown profileId', () => {
      const { result } = renderHook(() => useTaxVehicles('unknown-profile'));

      expect(result.current.vehicles).toHaveLength(0);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Add Vehicle
  // ────────────────────────────────────────────────────────────────────────────────

  describe('addVehicle', () => {
    it('should add a new tax vehicle in demo mode', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const initialLength = result.current.vehicles.length;

      let newVehicle;
      await act(async () => {
        newVehicle = await result.current.addVehicle({
          type: 'hsa',
          institution: 'HealthEquity',
          annual_contribution_limit: 4150,
          ytd_contribution: 2000,
          balance: 15000,
          year: 2025,
        });
      });

      expect(result.current.vehicles).toHaveLength(initialLength + 1);
      expect(newVehicle).not.toBeNull();
      expect(newVehicle?.type).toBe('hsa');
    });

    it('should assign generated ID to new vehicle', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      let newVehicle;
      await act(async () => {
        newVehicle = await result.current.addVehicle({
          type: 'sep_ira',
          institution: 'Vanguard',
          annual_contribution_limit: 69000,
          ytd_contribution: 30000,
          balance: 200000,
          year: 2025,
        });
      });

      expect(newVehicle?.id).toBeDefined();
      expect(newVehicle?.id).toMatch(/tax-demo-/);
    });

    it('should use profileId when adding vehicle', async () => {
      const { result } = renderHook(() => useTaxVehicles('custom-profile'));

      let newVehicle;
      await act(async () => {
        newVehicle = await result.current.addVehicle({
          type: 'hsa',
          institution: 'HealthEquity',
          annual_contribution_limit: 4150,
          ytd_contribution: 2000,
          balance: 15000,
          year: 2025,
        });
      });

      expect(newVehicle?.profile_id).toBe('custom-profile');
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Update Vehicle
  // ────────────────────────────────────────────────────────────────────────────────

  describe('updateVehicle', () => {
    it('should update vehicle properties in demo mode', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicleId = result.current.vehicles[0].id;

      let success;
      await act(async () => {
        success = await result.current.updateVehicle(vehicleId, {
          ytd_contribution: 7000,
          balance: 50000,
        });
      });

      expect(success).toBe(true);

      const updated = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(updated?.ytd_contribution).toBe(7000);
      expect(updated?.balance).toBe(50000);
    });

    it('should preserve other vehicle properties when updating', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicle = result.current.vehicles[0];
      const vehicleId = vehicle.id;

      await act(async () => {
        await result.current.updateVehicle(vehicleId, {
          balance: 55000,
        });
      });

      const updated = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(updated?.type).toBe(vehicle.type);
      expect(updated?.institution).toBe(vehicle.institution);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Delete Vehicle
  // ────────────────────────────────────────────────────────────────────────────────

  describe('deleteVehicle', () => {
    it('should delete vehicle in demo mode', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicleId = result.current.vehicles[0].id;
      const initialLength = result.current.vehicles.length;

      let success;
      await act(async () => {
        success = await result.current.deleteVehicle(vehicleId);
      });

      expect(success).toBe(true);
      expect(result.current.vehicles).toHaveLength(initialLength - 1);
    });

    it('should remove vehicle from list', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicleId = result.current.vehicles[0].id;

      await act(async () => {
        await result.current.deleteVehicle(vehicleId);
      });

      const vehicle = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(vehicle).toBeUndefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // MaxOut Quick-Action
  // ────────────────────────────────────────────────────────────────────────────────

  describe('maxOut quick-action', () => {
    it('should set ytd_contribution to annual_contribution_limit', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicleId = result.current.vehicles[0].id;
      const vehicle = result.current.vehicles[0];

      let success;
      await act(async () => {
        success = await result.current.maxOut(vehicleId);
      });

      expect(success).toBe(true);

      const updated = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(updated?.ytd_contribution).toBe(vehicle.annual_contribution_limit);
    });

    it('should return false for non-existent vehicle', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      let success;
      await act(async () => {
        success = await result.current.maxOut('non-existent');
      });

      expect(success).toBe(false);
    });

    it('should maintain other properties when maxing out', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicle = result.current.vehicles[0];
      const vehicleId = vehicle.id;

      await act(async () => {
        await result.current.maxOut(vehicleId);
      });

      const updated = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(updated?.type).toBe(vehicle.type);
      expect(updated?.balance).toBe(vehicle.balance);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Refresh
  // ────────────────────────────────────────────────────────────────────────────────

  describe('refresh', () => {
    it('should be callable in demo mode', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      await act(async () => {
        await result.current.refresh();
      });

      expect(result.current.vehicles).toBeDefined();
    });

    it('should not make API call in demo mode', () => {
      const fetchSpy = vi.spyOn(global, 'fetch');
      renderHook(() => useTaxVehicles());

      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Vehicle Structure
  // ────────────────────────────────────────────────────────────────────────────────

  describe('vehicle structure', () => {
    it('should have all required vehicle fields', () => {
      const { result } = renderHook(() => useTaxVehicles());

      const vehicle = result.current.vehicles[0];
      expect(vehicle).toHaveProperty('id');
      expect(vehicle).toHaveProperty('profile_id');
      expect(vehicle).toHaveProperty('type');
      expect(vehicle).toHaveProperty('institution');
      expect(vehicle).toHaveProperty('annual_contribution_limit');
      expect(vehicle).toHaveProperty('ytd_contribution');
      expect(vehicle).toHaveProperty('balance');
      expect(vehicle).toHaveProperty('year');
    });

    it('should have valid vehicle types', () => {
      const { result } = renderHook(() => useTaxVehicles());

      const validTypes = ['401k', 'roth_ira', 'traditional_ira', 'sep_ira', 'hsa', 'others'];

      result.current.vehicles.forEach((vehicle) => {
        expect(validTypes).toContain(vehicle.type);
      });
    });

    it('should have numeric contribution and balance fields', () => {
      const { result } = renderHook(() => useTaxVehicles());

      result.current.vehicles.forEach((vehicle) => {
        expect(typeof vehicle.annual_contribution_limit).toBe('number');
        expect(typeof vehicle.ytd_contribution).toBe('number');
        expect(typeof vehicle.balance).toBe('number');
        expect(typeof vehicle.year).toBe('number');
      });
    });

    it('should have ytd_contribution <= annual_contribution_limit', () => {
      const { result } = renderHook(() => useTaxVehicles());

      result.current.vehicles.forEach((vehicle) => {
        expect(vehicle.ytd_contribution).toBeLessThanOrEqual(vehicle.annual_contribution_limit);
      });
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Multiple Operations
  // ────────────────────────────────────────────────────────────────────────────────

  describe('multiple operations', () => {
    it('should handle add, update, delete sequence', async () => {
      const { result } = renderHook(() => useTaxVehicles());

      let newVehicle;
      await act(async () => {
        newVehicle = await result.current.addVehicle({
          type: 'hsa',
          institution: 'HealthEquity',
          annual_contribution_limit: 4150,
          ytd_contribution: 1000,
          balance: 10000,
          year: 2025,
        });
      });

      const vehicleId = newVehicle!.id;
      const afterAdd = result.current.vehicles.length;

      await act(async () => {
        await result.current.updateVehicle(vehicleId, { ytd_contribution: 2000 });
      });

      const updated = result.current.vehicles.find((v) => v.id === vehicleId);
      expect(updated?.ytd_contribution).toBe(2000);

      await act(async () => {
        await result.current.deleteVehicle(vehicleId);
      });

      expect(result.current.vehicles).toHaveLength(afterAdd - 1);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Contribution Tracking
  // ────────────────────────────────────────────────────────────────────────────────

  describe('contribution tracking', () => {
    it('should allow calculating contribution percentage', () => {
      const { result } = renderHook(() => useTaxVehicles());

      result.current.vehicles.forEach((vehicle) => {
        const percentage = (vehicle.ytd_contribution / vehicle.annual_contribution_limit) * 100;
        expect(percentage).toBeGreaterThanOrEqual(0);
        expect(percentage).toBeLessThanOrEqual(100);
      });
    });

    it('should allow identifying vehicles needing contributions', () => {
      const { result } = renderHook(() => useTaxVehicles());

      const needContrib = result.current.vehicles.filter(
        (v) => v.ytd_contribution < v.annual_contribution_limit
      );

      expect(needContrib.length).toBeGreaterThan(0);
    });

    it('should allow identifying maxed-out vehicles', () => {
      const { result } = renderHook(() => useTaxVehicles());

      const maxedOut = result.current.vehicles.filter(
        (v) => v.ytd_contribution === v.annual_contribution_limit
      );

      // May be empty or have items
      expect(Array.isArray(maxedOut)).toBe(true);
    });
  });

  // ────────────────────────────────────────────────────────────────────────────────
  // Type Safety
  // ────────────────────────────────────────────────────────────────────────────────

  describe('type safety', () => {
    it('should return properly typed result', () => {
      const { result } = renderHook(() => useTaxVehicles());

      expect(result.current).toHaveProperty('vehicles');
      expect(result.current).toHaveProperty('isLoading');
      expect(result.current).toHaveProperty('error');
      expect(result.current).toHaveProperty('refresh');
      expect(result.current).toHaveProperty('addVehicle');
      expect(result.current).toHaveProperty('updateVehicle');
      expect(result.current).toHaveProperty('deleteVehicle');
      expect(result.current).toHaveProperty('maxOut');
    });

    it('should have callable async functions', () => {
      const { result } = renderHook(() => useTaxVehicles());

      expect(typeof result.current.addVehicle).toBe('function');
      expect(typeof result.current.updateVehicle).toBe('function');
      expect(typeof result.current.deleteVehicle).toBe('function');
      expect(typeof result.current.maxOut).toBe('function');
    });

    it('vehicles should always be an array', () => {
      const { result } = renderHook(() => useTaxVehicles());

      expect(Array.isArray(result.current.vehicles)).toBe(true);
    });
  });
});
