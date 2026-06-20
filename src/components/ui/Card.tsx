import { type ReactNode, type Key } from 'react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CardProps {
  key?: Key | null;
  className?: string;
  children: ReactNode;
  hover?: boolean;
}

export function Card({ className, children, hover = false }: CardProps) {
  const baseClasses = "bg-white dark:bg-slate-950 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors";
  
  const hoverClasses = hover
    ? "transition-all duration-200 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:-translate-y-0.5 hover:border-slate-200 dark:hover:border-slate-700"
    : "";

  const combinedClasses = cn(baseClasses, hoverClasses, className);

  if (hover) {
    return (
      <motion.div
        className={combinedClasses}
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={combinedClasses}>
      {children}
    </div>
  );
}
