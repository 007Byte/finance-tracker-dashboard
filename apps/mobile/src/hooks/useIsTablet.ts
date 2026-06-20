/**
 * apps/mobile/src/hooks/useIsTablet.ts
 *
 * Detects whether the app is running on a tablet-sized screen (≥ 768px wide)
 * and re-computes on orientation change.
 *
 * Usage:
 *   const { isTablet, width, numColumns } = useIsTablet();
 *
 * numColumns — convenience helper for FlatList column counts:
 *   - phone  (< 768):  2
 *   - tablet (≥ 768):  3
 *   - largeTablet (≥ 1024): 4
 */
import { useWindowDimensions } from 'react-native';

export interface TabletInfo {
  /** True when window width ≥ 768px */
  isTablet: boolean;
  /** True when window width ≥ 1024px (large iPad / iPad Pro landscape) */
  isLargeTablet: boolean;
  /** Current window width in logical pixels */
  width: number;
  /** Current window height in logical pixels */
  height: number;
  /**
   * Recommended FlatList numColumns for badge / item grids:
   *   phone → 3, tablet → 4, largeTablet → 5
   */
  gridColumns: number;
  /**
   * Recommended FlatList numColumns for strategy / card grids:
   *   phone → 1, tablet → 2, largeTablet → 3
   */
  cardColumns: number;
  /** Horizontal content padding adjusted for tablet side margins */
  contentPadding: number;
  /** Max content width for centred single-column content on large screens */
  maxContentWidth: number;
}

export function useIsTablet(): TabletInfo {
  const { width, height } = useWindowDimensions();
  const isTablet      = width >= 768;
  const isLargeTablet = width >= 1024;

  return {
    isTablet,
    isLargeTablet,
    width,
    height,
    gridColumns:    isLargeTablet ? 5 : isTablet ? 4 : 3,
    cardColumns:    isLargeTablet ? 3 : isTablet ? 2 : 1,
    contentPadding: isTablet ? 40 : 20,
    maxContentWidth: isTablet ? Math.min(width - 80, 900) : width,
  };
}
