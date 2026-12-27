'use client';

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { articleHelp, type ArticleHelpKey } from '@/src/data/articleHelp';

type Target = { key: ArticleHelpKey; anchor: HTMLElement };
type Tooltip = Target & { left: number; top?: number; bottom?: number; width: number; height: number };
const HelpContext = createContext<{
  enter: (key: ArticleHelpKey, anchor: HTMLElement) => void;
  leave: (anchor: HTMLElement) => void;
  open: (key: ArticleHelpKey) => void;
} | null>(null);

function HelpCopy({ control }: { control: ArticleHelpKey }) {
  const [, purpose, instructions, reason] = articleHelp[control];
  return <div className="article-help-copy" lang="bn">
    <p><strong>এটি কী করে</strong>{purpose}</p>
    <p><strong>কীভাবে ব্যবহার করবেন</strong>{instructions}</p>
    <p><strong>কখন ও কেন ব্যবহার করবেন</strong>{reason}</p>
  </div>;
}

function HelpDialog({ control, close }: { control: ArticleHelpKey; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} className="article-help-dialog" aria-labelledby={titleId} onClose={close} lang="bn">
    <header><h2 id={titleId}>{articleHelp[control][0]}</h2><button type="button" autoFocus onClick={close} aria-label="Close Help">×</button></header>
    <HelpCopy control={control} />
  </dialog>;
}

export function ArticleHelpProvider({ children, enabled = true }: { children: ReactNode; enabled?: boolean }) {
  const [manual, setManual] = useState<ArticleHelpKey>();
  const [tooltip, setTooltip] = useState<Tooltip>();
  const target = useRef<Target | null>(null);
  const shown = useRef<Target | null>(null);
  const waiting = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const tooltipId = useId();

  const dismiss = useCallback(() => {
    clearTimeout(waiting.current);
    clearTimeout(closing.current);
    target.current = null;
    shown.current?.anchor.removeAttribute('aria-describedby');
    shown.current = null;
    setTooltip(undefined);
  }, []);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !target.current) return;
      if (shown.current) event.preventDefault();
      dismiss();
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      clearTimeout(waiting.current);
      clearTimeout(closing.current);
      target.current = null;
      shown.current?.anchor.removeAttribute('aria-describedby');
    };
  }, [dismiss]);
  const enter = (key: ArticleHelpKey, anchor: HTMLElement) => {
    if (target.current?.anchor === anchor) {
      clearTimeout(closing.current);
      return;
    }
    dismiss();
    const next = { key, anchor };
    target.current = next;
    waiting.current = setTimeout(() => {
      if (target.current !== next || !anchor.isConnected || !anchor.matches(':hover')) return;
      const box = anchor.getBoundingClientRect();
      const width = Math.min(380, window.innerWidth - 24);
      const availableAbove = box.top - 16;
      const availableBelow = window.innerHeight - box.bottom - 16;
      const above = availableBelow < 220 && availableAbove > availableBelow;
      const height = Math.min(300, above ? availableAbove : availableBelow);
      shown.current = next;
      anchor.setAttribute('aria-describedby', tooltipId);
      setTooltip({ ...next, width, height, ...(above ? { bottom: window.innerHeight - box.top + 6 } : { top: box.bottom + 6 }),
        left: Math.max(12, Math.min(box.left, window.innerWidth - width - 12)) });
    }, 2000);
  };
  const leave = (anchor: HTMLElement) => {
    if (target.current?.anchor !== anchor) return;
    if (shown.current?.anchor === anchor) closing.current = setTimeout(dismiss, 220);
    else dismiss();
  };
  const open = (key: ArticleHelpKey) => {
    dismiss();
    setManual(key);
  };
  useEffect(() => {
    if (enabled) return;
    const frame = requestAnimationFrame(() => { dismiss(); setManual(undefined); });
    return () => cancelAnimationFrame(frame);
  }, [enabled, dismiss]);
  return <HelpContext.Provider value={enabled ? { enter, leave, open } : null}>
    {children}
    {enabled && tooltip && createPortal(<div id={tooltipId} role="tooltip" className="article-hover-help"
      style={{ top: tooltip.top, bottom: tooltip.bottom, left: tooltip.left, width: tooltip.width, maxHeight: tooltip.height }}
      onPointerEnter={() => clearTimeout(closing.current)} onPointerLeave={dismiss} lang="bn">
      <h3>{articleHelp[tooltip.key][0]}</h3><HelpCopy control={tooltip.key} />
    </div>, tooltip.anchor.closest('dialog[open]') || document.body)}
    {enabled && manual && <HelpDialog control={manual} close={() => setManual(undefined)} />}
  </HelpContext.Provider>;
}

export function ArticleHelp({ control, children, className = '' }: { control: ArticleHelpKey; children: ReactNode; className?: string }) {
  const help = useContext(HelpContext);
  return <span className={`article-help-anchor ${className}`}
    onPointerEnter={event => { if (event.pointerType !== 'touch') help?.enter(control, event.currentTarget); }}
    onPointerLeave={event => help?.leave(event.currentTarget)}>
    {children}
    {help && <button type="button" className="article-help-button" lang="bn" aria-label={`${articleHelp[control][0]} সম্পর্কে সাহায্য`}
      onClick={event => { event.preventDefault(); help?.open(control); }}>?</button>}
  </span>;
}
