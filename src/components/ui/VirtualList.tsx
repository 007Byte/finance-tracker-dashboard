/**
 * src/components/ui/VirtualList.tsx
 * Generic virtualized list component for efficiently rendering large lists.
 * Uses @tanstack/react-virtual for optimal performance with variable-height items.
 *
 * Features:
 * - Dynamic height estimation with fallback
 * - Accessible: role="list" on container, role="listitem" on items
 * - Dark mode support
 * - Empty state support
 * - TypeScript generic for any item type
 */

import React, { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { cn } from './Card.js';

export interface VirtualListProps<T> {
  items: T[];
  estimateSize?: (index: number) => number; // Height estimator in pixels
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  containerClassName?: string;
  emptyState?: React.ReactNode;
  itemKey?: (item: T, index: number) => string | number;
}

/**
 * Generic virtualized list component.
 * Renders only visible items to the DOM for optimal performance with large datasets.
 *
 * @example
 * ```tsx
 * <VirtualList
 *   items={transactions}
 *   estimateSize={() => 48}
 *   renderItem={(tx) => <TransactionRow transaction={tx} />}
 *   emptyState={<p>No transactions yet. Add your first transaction to start tracking your spending.</p>}
 * />
 * ```
 */
export function VirtualList<T>({
  items,
  estimateSize = () => 48,
  renderItem,
  className,
  containerClassName,
  emptyState,
  itemKey,
}: VirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize,
    overscan: 5, // Render 5 extra items outside viewport for smoother scrolling
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalSize = virtualizer.getTotalSize();

  if (items.length === 0) {
    return emptyState ? (
      <div
        className={cn(
          'w-full py-12 text-center text-slate-400 dark:text-slate-500',
          className
        )}
        role="list"
      >
        {emptyState}
      </div>
    ) : null;
  }

  return (
    <div
      ref={parentRef}
      className={cn(
        'w-full overflow-y-auto overflow-x-hidden',
        containerClassName
      )}
      role="list"
      aria-label="Virtualized list"
    >
      <div
        style={{
          height: `${totalSize}px`,
          width: '100%',
          position: 'relative',
        }}
        className={className}
      >
        {virtualItems.map((virtualItem) => {
          const item = items[virtualItem.index];
          const key =
            itemKey?.(item, virtualItem.index) ?? virtualItem.index;

          return (
            <div
              key={key}
              data-index={virtualItem.index}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
              }}
              role="listitem"
            >
              {renderItem(item, virtualItem.index)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default VirtualList;
