/**
 * src/components/ui/index.ts
 * Barrel export for the WealthUp shared UI component library.
 *
 * Usage:
 *   import { Card, Button, Input, Modal, Badge, cn } from '../ui';
 *   import { colors, tierColors, animation } from '../ui/tokens';
 */

export { Card, cn } from './Card.js';
export { Button } from './Button.js';
export { Input } from './Input.js';
export { Modal } from './Modal.js';
export { Badge } from './Badge.js';
export { ErrorBoundary } from './ErrorBoundary.js';
export { usePrefersReducedMotion, safeTransition, reducedMotionTransition } from './MotionPrefs.js';
export { Skeleton, SkeletonCard } from './Skeleton.js';
export { EmptyState } from './EmptyState.js';
export { Select, type SelectOption } from './Select.js';
export { ToastProvider, useToast, type Toast, type ToastType } from './Toast.js';
export { Tabs, type TabItem } from './Tabs.js';
export { ProgressBar } from './ProgressBar.js';
export { OfflineBanner } from './OfflineBanner.js';
export { Tooltip } from './Tooltip.js';
export { Avatar } from './Avatar.js';
export { VirtualList, type VirtualListProps } from './VirtualList.js';
export { Pagination, type PaginationProps } from './Pagination.js';
export { PageTransition } from './PageTransition.js';
export { PageSkeleton } from './PageSkeleton.js';
export { AnimatedCounter } from './AnimatedCounter.js';
export { ChartContainer } from './ChartContainer.js';
