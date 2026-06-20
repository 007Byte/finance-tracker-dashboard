/**
 * src/components/ui/Pagination.tsx
 * Accessible pagination component with previous/next buttons and page numbers.
 *
 * Features:
 * - Previous/Next navigation with disabled states
 * - Numbered page buttons (shows max 5 with ellipsis)
 * - Item count display
 * - Full accessibility: nav role, aria-current="page"
 * - Dark mode support
 */

import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './Card.js';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  totalItems?: number;
  className?: string;
}

/**
 * Calculates which page numbers to display with ellipsis handling.
 * Shows max 5 page buttons. If more pages exist, shows ellipsis between groups.
 */
function getPageNumbers(
  currentPage: number,
  totalPages: number,
  maxButtons: number = 5
): (number | string)[] {
  if (totalPages <= maxButtons) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | string)[] = [];
  const leftSide = Math.max(1, currentPage - 2);
  const rightSide = Math.min(totalPages, currentPage + 2);

  // Always include page 1
  pages.push(1);

  // Add ellipsis and left group
  if (leftSide > 2) {
    pages.push('...');
  }

  // Add surrounding pages
  for (let i = leftSide; i <= rightSide; i++) {
    if (i > 1 && i < totalPages) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }
  }

  // Add ellipsis and right group
  if (rightSide < totalPages - 1) {
    pages.push('...');
  }

  // Always include last page
  if (totalPages > 1 && !pages.includes(totalPages)) {
    pages.push(totalPages);
  }

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  totalItems,
  className,
}: PaginationProps) {
  const pageNumbers = useMemo(
    () => getPageNumbers(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  // Calculate item range for display
  const startItem = (currentPage - 1) * (pageSize ?? 10) + 1;
  const endItem = Math.min(currentPage * (pageSize ?? 10), totalItems ?? 0);

  return (
    <nav
      aria-label="Pagination navigation"
      className={cn('flex items-center justify-between gap-4', className)}
    >
      {/* Left: Item count */}
      {totalItems !== undefined && pageSize !== undefined && (
        <div className="text-sm text-slate-500 dark:text-slate-400">
          {totalItems > 0 ? (
            <>
              Showing <span className="font-semibold">{startItem}</span> to{' '}
              <span className="font-semibold">{endItem}</span> of{' '}
              <span className="font-semibold">{totalItems}</span> items
            </>
          ) : (
            'No items to display'
          )}
        </div>
      )}

      {/* Center: Page buttons */}
      <div className="flex items-center gap-1.5">
        {/* Previous button */}
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={isFirstPage}
          aria-label="Previous page"
          className={cn(
            'p-2 rounded-lg transition-colors',
            isFirstPage
              ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Page number buttons */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((page, index) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="text-slate-400 dark:text-slate-500 px-1"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }

            const pageNum = page as number;
            const isCurrentPage = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                aria-current={isCurrentPage ? 'page' : undefined}
                aria-label={`Go to page ${pageNum}`}
                className={cn(
                  'min-w-[32px] h-8 rounded-lg text-sm font-medium transition-colors',
                  isCurrentPage
                    ? 'bg-emerald-500 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                )}
              >
                {pageNum}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={isLastPage}
          aria-label="Next page"
          className={cn(
            'p-2 rounded-lg transition-colors',
            isLastPage
              ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Spacer to balance layout */}
      <div className="w-40" />
    </nav>
  );
}

export default Pagination;
