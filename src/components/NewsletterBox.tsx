'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { cn } from '@/src/utils/cn';

interface NewsletterBoxProps {
  className?: string;
  variant?: 'inline' | 'card' | 'minimal';
}

export function NewsletterBox({ className, variant = 'inline' }: NewsletterBoxProps) {
  const [email, setEmail] = useState('');
  const [complete, setComplete] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (email.trim()) setComplete(true);
  };

  if (complete) {
    return (
      <div className={cn('p-4 border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2', className)}>
        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>Signup preview complete. This demo sends no emails.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn('relative w-full', className)}>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          aria-label="Email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="flex-grow bg-[var(--surface)] border border-neutral-300 dark:border-neutral-700 px-4 py-3 text-xs sm:text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-hidden focus:border-neutral-900 dark:focus:border-white transition-colors"
        />
        <button
          type="submit"
          className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[color:var(--on-accent)] text-xs font-semibold tracking-[0.16em] uppercase px-6 py-3 transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <span>Subscribe</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2">
        Every Thursday. Free to read. Unsubscribe anytime.
      </p>
    </form>
  );
}
