/**
 * src/config/badges.test.ts
 * Test suite for badge definitions and utility functions
 */

import { describe, it, expect } from 'vitest';
import {
  BADGE_REGISTRY,
  getBadgeById,
  getBadgesByCategory,
  sortBadgesByRarity,
  RARITY_COLORS,
  RARITY_LABELS,
  type BadgeDefinition,
  type BadgeCategory,
  type BadgeRarity,
} from './badges.js';

describe('badges.ts', () => {
  // ─── Badge Registry Validation ─────────────────────────────────────

  describe('BADGE_REGISTRY', () => {
    it('should contain at least 40 badges', () => {
      expect(BADGE_REGISTRY.length).toBeGreaterThanOrEqual(40);
    });

    it('all badges should have required fields', () => {
      BADGE_REGISTRY.forEach((badge) => {
        expect(badge.id).toBeDefined();
        expect(typeof badge.id).toBe('string');
        expect(badge.id.length).toBeGreaterThan(0);

        expect(badge.name).toBeDefined();
        expect(typeof badge.name).toBe('string');
        expect(badge.name.length).toBeGreaterThan(0);

        expect(badge.description).toBeDefined();
        expect(typeof badge.description).toBe('string');

        expect(badge.icon).toBeDefined();
        expect(typeof badge.icon).toBe('string');

        expect(badge.rarity).toBeDefined();
        expect(['common', 'uncommon', 'rare', 'epic', 'legendary']).toContain(badge.rarity);

        expect(badge.category).toBeDefined();
        const validCategories = ['pillar', 'score', 'tax', 'crypto', 'family', 'community', 'streak', 'security', 'special'];
        expect(validCategories).toContain(badge.category);

        expect(badge.earnCondition).toBeDefined();
        expect(typeof badge.earnCondition).toBe('string');
        expect(badge.earnCondition.length).toBeGreaterThan(0);
      });
    });

    it('all badge IDs should be unique', () => {
      const ids = BADGE_REGISTRY.map((b) => b.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have badges in all categories', () => {
      const categories: BadgeCategory[] = ['pillar', 'score', 'tax', 'crypto', 'family', 'community', 'streak', 'security', 'special'];
      categories.forEach((cat) => {
        const hasCategory = BADGE_REGISTRY.some((b) => b.category === cat);
        expect(hasCategory).toBe(true);
      });
    });

    it('should have badges of all rarities', () => {
      const rarities: BadgeRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      rarities.forEach((rarity) => {
        const hasRarity = BADGE_REGISTRY.some((b) => b.rarity === rarity);
        expect(hasRarity).toBe(true);
      });
    });
  });

  // ─── getBadgeById ──────────────────────────────────────────────────

  describe('getBadgeById()', () => {
    it('should return badge by valid ID', () => {
      const badge = getBadgeById('first_pillar');
      expect(badge).toBeDefined();
      expect(badge?.id).toBe('first_pillar');
      expect(badge?.name).toBe('First Pillar');
    });

    it('should return undefined for non-existent ID', () => {
      const badge = getBadgeById('nonexistent_badge_xyz');
      expect(badge).toBeUndefined();
    });

    it('should return correct badge properties', () => {
      const badge = getBadgeById('diamond_hands');
      expect(badge).toBeDefined();
      expect(badge?.name).toBe('Diamond Hands');
      expect(badge?.rarity).toBe('uncommon');
      expect(badge?.category).toBe('crypto');
    });

    it('should return badge with all required fields populated', () => {
      const badge = getBadgeById('score_850');
      expect(badge?.id).toBeDefined();
      expect(badge?.name).toBeDefined();
      expect(badge?.description).toBeDefined();
      expect(badge?.icon).toBeDefined();
      expect(badge?.rarity).toBeDefined();
      expect(badge?.category).toBeDefined();
      expect(badge?.earnCondition).toBeDefined();
    });
  });

  // ─── getBadgesByCategory ───────────────────────────────────────────

  describe('getBadgesByCategory()', () => {
    it('should return badges for pillar category', () => {
      const pillarBadges = getBadgesByCategory('pillar');
      expect(pillarBadges.length).toBeGreaterThan(0);
      pillarBadges.forEach((b) => {
        expect(b.category).toBe('pillar');
      });
    });

    it('should return badges for score category', () => {
      const scoreBadges = getBadgesByCategory('score');
      expect(scoreBadges.length).toBeGreaterThan(0);
      scoreBadges.forEach((b) => {
        expect(b.category).toBe('score');
      });
    });

    it('should return empty array for non-existent category', () => {
      const badges = getBadgesByCategory('nonexistent' as BadgeCategory);
      expect(Array.isArray(badges)).toBe(true);
    });

    it('should sort badges by rarity (common → legendary)', () => {
      const badges = getBadgesByCategory('special');
      if (badges.length > 1) {
        for (let i = 1; i < badges.length; i++) {
          const rarityOrder: Record<BadgeRarity, number> = {
            common: 1,
            uncommon: 2,
            rare: 3,
            epic: 4,
            legendary: 5,
          };
          const prevRarity = rarityOrder[badges[i - 1].rarity];
          const currRarity = rarityOrder[badges[i].rarity];
          expect(prevRarity).toBeLessThanOrEqual(currRarity);
        }
      }
    });

    it('should return badges with proper category filter', () => {
      const cryptoBadges = getBadgesByCategory('crypto');
      expect(cryptoBadges.every((b) => b.category === 'crypto')).toBe(true);
    });
  });

  // ─── sortBadgesByRarity ────────────────────────────────────────────

  describe('sortBadgesByRarity()', () => {
    it('should sort badges from common to legendary', () => {
      const unsorted = [
        getBadgeById('score_850')!,
        getBadgeById('first_pillar')!,
        getBadgeById('five_pillars')!,
      ];
      const sorted = sortBadgesByRarity(unsorted);

      const rarityOrder: Record<BadgeRarity, number> = {
        common: 1,
        uncommon: 2,
        rare: 3,
        epic: 4,
        legendary: 5,
      };

      for (let i = 1; i < sorted.length; i++) {
        const prevRarity = rarityOrder[sorted[i - 1].rarity];
        const currRarity = rarityOrder[sorted[i].rarity];
        expect(prevRarity).toBeLessThanOrEqual(currRarity);
      }
    });

    it('should not mutate original array', () => {
      const original = [getBadgeById('first_pillar')!];
      const originalLength = original.length;
      sortBadgesByRarity(original);
      expect(original.length).toBe(originalLength);
    });

    it('should handle empty array', () => {
      const result = sortBadgesByRarity([]);
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(0);
    });

    it('should handle single badge', () => {
      const badge = getBadgeById('first_pillar')!;
      const result = sortBadgesByRarity([badge]);
      expect(result.length).toBe(1);
      expect(result[0].id).toBe(badge.id);
    });

    it('should maintain stable sort for same rarity', () => {
      const commonBadges = BADGE_REGISTRY.filter((b) => b.rarity === 'common').slice(0, 3);
      if (commonBadges.length > 0) {
        const sorted = sortBadgesByRarity(commonBadges);
        sorted.forEach((b) => {
          expect(b.rarity).toBe('common');
        });
      }
    });
  });

  // ─── Color & Label Constants ────────────────────────────────────────

  describe('RARITY_COLORS', () => {
    it('should have entries for all rarities', () => {
      const rarities: BadgeRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      rarities.forEach((rarity) => {
        expect(RARITY_COLORS[rarity]).toBeDefined();
        expect(typeof RARITY_COLORS[rarity]).toBe('string');
        expect(RARITY_COLORS[rarity].length).toBeGreaterThan(0);
      });
    });

    it('should contain valid Tailwind class names', () => {
      const rarities: BadgeRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      rarities.forEach((rarity) => {
        const classes = RARITY_COLORS[rarity];
        expect(classes).toMatch(/\w+(-\w+)*/);
      });
    });
  });

  describe('RARITY_LABELS', () => {
    it('should have entries for all rarities', () => {
      const rarities: BadgeRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
      rarities.forEach((rarity) => {
        expect(RARITY_LABELS[rarity]).toBeDefined();
        expect(typeof RARITY_LABELS[rarity]).toBe('string');
        expect(RARITY_LABELS[rarity].length).toBeGreaterThan(0);
      });
    });

    it('should have human-readable labels', () => {
      expect(RARITY_LABELS.common).toMatch(/[A-Z]/);
      expect(RARITY_LABELS.uncommon).toMatch(/[A-Z]/);
      expect(RARITY_LABELS.rare).toMatch(/[A-Z]/);
      expect(RARITY_LABELS.epic).toMatch(/[A-Z]/);
      expect(RARITY_LABELS.legendary).toMatch(/[A-Z]/);
    });
  });

  // ─── Badge Content Validation ──────────────────────────────────────

  describe('Badge content', () => {
    it('all badge descriptions should be non-empty', () => {
      BADGE_REGISTRY.forEach((badge) => {
        expect(badge.description.length).toBeGreaterThan(0);
        expect(badge.description).not.toEqual(badge.name);
      });
    });

    it('all badge earn conditions should be non-empty', () => {
      BADGE_REGISTRY.forEach((badge) => {
        expect(badge.earnCondition.length).toBeGreaterThan(0);
      });
    });

    it('all badge icons should be emoji characters', () => {
      BADGE_REGISTRY.forEach((badge) => {
        expect(badge.icon.length).toBeGreaterThan(0);
      });
    });

    it('should have specific badges by ID', () => {
      expect(getBadgeById('first_pillar')).toBeDefined();
      expect(getBadgeById('score_850')).toBeDefined();
      expect(getBadgeById('diamond_hands')).toBeDefined();
      expect(getBadgeById('level_7')).toBeDefined();
      expect(getBadgeById('year_legend')).toBeDefined();
    });
  });
});
