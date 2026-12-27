"use client";

import { AnimatedTitle } from './AnimatedTitle';

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SiteLink as Link } from "./SiteLink";
import { ImageCard } from "./ImageCard";
import { MAGAZINE_IMAGE } from "@/src/data/imagePositions";
import { X, ArrowRight } from "lucide-react";
import type { AudienceNavigation } from '@/src/hooks/useAudience';
import { countries } from '@/src/utils/countryNavigation';
import { COMPANY_NAV_ITEMS } from "@/src/data/menu";
import { useSite, useSitePathname } from "./SiteProvider";
import { ISSUES } from "@/src/data/issues";

interface MobileMenuDrawerProps {
  audience: AudienceNavigation;
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory?: (category: string) => void;
  onOpenSubscribe: () => void;
}

export function MobileMenuDrawer({
  audience,
  isOpen,
  onClose,
  onSelectCategory,
  onOpenSubscribe,
}: MobileMenuDrawerProps) {
  const site = useSite();
  const [alphabetical, setAlphabetical] = useState(false);
  const mainItems = alphabetical ? countries : audience.items;
  const companyItems = site ? site.menus.filter(menu => menu.group === 'Company') : COMPANY_NAV_ITEMS;
  const issue = site?.issues.find(issue => issue.status === 'Current');
  const issueRatio = MAGAZINE_IMAGE;
  const pathname = useSitePathname();
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousOverflow = useRef<string | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    if (previousOverflow.current === null) {
      previousOverflow.current = document.body.style.overflow;
      previousFocus.current = document.activeElement as HTMLElement;
    }
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const controls = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex="0"]');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);
  useEffect(() => {
    return () => {
      if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={() => {
      if (isOpen) return;
      if (previousOverflow.current !== null) document.body.style.overflow = previousOverflow.current;
      setAlphabetical(false);
      previousOverflow.current = null;
      if (previousFocus.current?.isConnected) previousFocus.current.focus();
    }}>
    {isOpen && <motion.div key="menu" className="fixed inset-0 z-50 flex" initial="closed" animate="open" exit="closed">
      {/* Backdrop */}
      <motion.div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
        transition={{ duration: reducedMotion ? 0 : 0.3 }}
        aria-hidden="true"
      />

      {/* Slide-out Menu Panel */}
      <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-label="Navigation menu" data-mode={audience.mode}
        variants={{ closed: { x: '-100%' }, open: { x: 0 } }}
        transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="country-drawer relative w-full max-w-md bg-[var(--paper)] text-neutral-900 dark:text-neutral-100 h-full overflow-y-auto p-6 sm:p-8 flex flex-col justify-between shadow-2xl z-10 border-r border-neutral-300 dark:border-neutral-800">
        <div>
          {/* Top Bar inside Menu */}
          <div className="flex items-center justify-between pb-6 border-b border-neutral-200 dark:border-neutral-800">
            <span
              className="font-serif text-3xl font-bold lowercase tracking-tight"
              style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}
            >
              worldlane
            </span>
            <button
              onClick={onClose}
              className="p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Close Menu"
            >
              <X className="w-6 h-6 stroke-[1.5]" />
            </button>
          </div>

          {/* Navigation Items */}
          <div className="py-6">
            <Link href={'/' + audience.query} onClick={onClose}
              className="menu-drawer-link block mb-5 font-serif text-xl sm:text-2xl">Home</Link>
            <Link href="/profile" onClick={onClose} className="menu-drawer-link block mb-5 font-serif text-xl sm:text-2xl">My profile</Link>
            <div className="country-heading">
              <Link onClick={onClose} href={'/opportunities'+audience.query}>Opportunities</Link>
              <Link onClick={onClose} href="/opportunities/?saved=1">Bookmarks</Link>
            </div>
            <div className="country-heading">
              <span>Countries</span>
              <button aria-controls="drawer-destinations" aria-pressed={alphabetical}
                onClick={() => setAlphabetical(value => !value)}>
                All countries {alphabetical && '(A-Z)'}
              </button>
            </div>
            <ul className="space-y-4" id="drawer-destinations">
              {mainItems.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href + audience.query}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    onClick={() => {
                      onSelectCategory?.(item.href.slice(1));
                      onClose();
                    }}
                    className="menu-drawer-link group flex items-center justify-between font-serif text-xl sm:text-2xl font-medium tracking-tight hover:text-[var(--nav-accent)] py-1"
                  >
                    <AnimatedTitle className="menu-link-title">{item.label}</AnimatedTitle>
                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-[var(--nav-accent)]" />
                  </Link>
                </li>
              ))}
              {companyItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="menu-drawer-link block py-1 font-serif text-xl sm:text-2xl hover:text-[var(--nav-accent)]"
                  >
                    <AnimatedTitle className="menu-link-title">{item.label}</AnimatedTitle>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/about"
                  onClick={onClose}
                  className="menu-drawer-link block py-1 font-serif text-xl sm:text-2xl hover:text-[var(--nav-accent)]"
                >
                  <AnimatedTitle className="menu-link-title">ABOUT WORLDLANE</AnimatedTitle>
                </Link>
              </li>
            </ul>
          </div>

          {/* Current Issue Card in Menu */}
          <div className="py-6 border-t border-neutral-200 dark:border-neutral-800">
            <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-neutral-400 font-semibold mb-3 block">
              Current Print Issue
            </span>
            <div className="flex gap-4 items-center bg-neutral-100 dark:bg-neutral-850 p-3 border border-neutral-200/80 dark:border-neutral-800">
              <div className="w-14 relative bg-stone-200 overflow-hidden shrink-0">
                <ImageCard
                  src={issue?.image || ISSUES[0].coverImage}
                  alt={issue?.title || ISSUES[0].title}
                  frame={issueRatio}
                  sizes="60px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] uppercase font-sans tracking-widest text-[var(--nav-accent)] font-semibold block">
                  {issue ? `Issue ${issue.fields.number} • ${issue.fields.season}` : 'Issue 14 • Monsoon 2026'}
                </span>
                <p className="font-serif text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
                  {issue?.title || "The Monsoon Edit"}
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onOpenSubscribe();
                  }}
                  className="text-xs font-serif italic text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white underline mt-0.5 inline-block cursor-pointer"
                >
                  Order Copy &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info in Menu */}
        <div className="pt-6 border-t border-neutral-200 dark:border-neutral-800">
          <button
            onClick={() => {
              onClose();
              onOpenSubscribe();
            }}
            className="w-full bg-[var(--nav-action)] hover:underline text-[var(--nav-on)] text-xs font-semibold tracking-[0.16em] uppercase py-3 text-center transition-colors mb-4 block"
          >
            Subscribe to Worldlane
          </button>

          <div className="flex items-center justify-between text-xs text-neutral-500 font-sans">
            <span>Dhaka • London • New York</span>
            <span>English Language</span>
          </div>
        </div>
      </motion.div>
    </motion.div>}
    </AnimatePresence>
  );
}
