import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/src/utils/cn';

export function ReadActionContent({ children }: { children: ReactNode }) {
  return (
    <span className="read-action-content">
      <span className="read-action-label">{children}</span>
      <span className="read-action-arrow" aria-hidden="true"><ArrowRight size={14} strokeWidth={1.5} /></span>
    </span>
  );
}

export function ReadButton({ children, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cn('read-action', className)} {...props}><ReadActionContent>{children}</ReadActionContent></button>;
}
