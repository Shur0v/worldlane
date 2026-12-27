import React from 'react';
import { cn } from '@/src/utils/cn';

interface CategoryLabelProps {
  label: string;
  className?: string;
  dotColor?: string;
}

/**
 * Editorial Category Kicker
 * Adheres strictly to Zero-Pill discipline: clean unboxed text with a subtle bullet separator
 * Example: "• COVER STORY", "• FASHION", "• RUNWAY"
 */
export function CategoryLabel({ label, className, dotColor = 'bg-neutral-900 dark:bg-neutral-100' }: CategoryLabelProps) {
  return (
    <div className={cn('inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.16em] uppercase text-neutral-800 dark:text-neutral-200', className)}>
      <span className={cn('w-1.5 h-1.5 rounded-full inline-block shrink-0', dotColor)} />
      <span>{label}</span>
    </div>
  );
}
