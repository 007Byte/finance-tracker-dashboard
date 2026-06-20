/**
 * src/components/ui/Tabs.tsx
 * Shared Tabs component for consistent tab navigation across WealthUp.
 *
 * Variants:
 * - "pill": bg-slate-100 dark:bg-slate-800/60 rounded-xl w-fit p-1
 * - "button": flex gap-2 overflow-x-auto pb-1, configurable active color
 *
 * Features:
 * - Full WCAG accessibility (role="tablist", role="tab", aria-selected, aria-controls)
 * - Keyboard navigation (arrow keys to switch tabs)
 * - Icon support with aria-hidden
 * - Badge/notification support
 * - Dark mode support
 * - Mobile scrollable for button variant
 */

import { type ComponentType, type ReactNode, useState, useRef, useEffect } from 'react';
import { cn } from './Card.js';

export interface TabItem {
  id: string;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  badge?: ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  variant?: 'pill' | 'button';
  activeColor?: string;
  ariaLabel: string;
  panelIdPrefix?: string;
  className?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onTabChange,
  variant = 'button',
  activeColor,
  ariaLabel,
  panelIdPrefix = 'panel',
  className,
}: TabsProps) {
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(0);

  // Sync focusedIndex with activeTab when it changes externally
  useEffect(() => {
    const activeIndex = tabs.findIndex((t) => t.id === activeTab);
    if (activeIndex !== -1) {
      setFocusedIndex(activeIndex);
    }
  }, [activeTab, tabs]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let newIndex = index;

    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        newIndex = index === 0 ? tabs.length - 1 : index - 1;
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        newIndex = index === tabs.length - 1 ? 0 : index + 1;
        break;
      case 'Home':
        e.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        newIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    setFocusedIndex(newIndex);
    tabsRef.current[newIndex]?.focus();
    onTabChange(tabs[newIndex].id);
  };

  const handleTabClick = (id: string, index: number) => {
    onTabChange(id);
    setFocusedIndex(index);
  };

  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cn(
          'bg-slate-100 dark:bg-slate-800/60 rounded-xl w-fit p-1 transition-colors',
          className,
        )}
      >
        <div className="flex gap-1">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;

            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabsRef.current[index] = el;
                }}
                role="tab"
                aria-selected={isActive}
                aria-controls={`${panelIdPrefix}-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => handleTabClick(tab.id, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 whitespace-nowrap',
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300',
                )}
              >
                {Icon && <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />}
                <span>{tab.label}</span>
                {tab.badge && <span className="ml-1">{tab.badge}</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // button variant
  const defaultActiveColor = 'bg-blue-600 text-white';
  const resolvedActiveColor = activeColor || defaultActiveColor;

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('flex gap-2 overflow-x-auto pb-1 scrollbar-hide', className)}
    >
      {tabs.map((tab, index) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabsRef.current[index] = el;
            }}
            role="tab"
            aria-selected={isActive}
            aria-controls={`${panelIdPrefix}-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => handleTabClick(tab.id, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200 flex-shrink-0',
              isActive
                ? resolvedActiveColor
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600',
            )}
          >
            {Icon && <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />}
            <span>{tab.label}</span>
            {tab.badge && <span className="ml-1">{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
