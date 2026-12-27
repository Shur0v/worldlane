'use client';

import { useEffect, useRef } from 'react';

function layoutUnderline(title: HTMLElement, overlay: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(title);
  range.setEndBefore(overlay);
  const origin = overlay.getBoundingClientRect();
  let left = -Infinity;
  let right = Infinity;
  let bottom = Infinity;

  // Clamped headings still report rectangles for the hidden lines.
  for (let box = title.parentElement; box?.matches('a, button, h2, h3, h4'); box = box.parentElement) {
    const style = getComputedStyle(box);
    const rect = box.getBoundingClientRect();
    if (/hidden|clip/.test(style.overflowX)) {
      left = Math.max(left, rect.left);
      right = Math.min(right, rect.right);
    }
    if (/hidden|clip/.test(style.overflowY)) bottom = Math.min(bottom, rect.bottom);
  }

  const lines = new Map<number, { left: number; right: number }>();
  for (const rect of range.getClientRects()) {
    const start = Math.max(left, rect.left);
    const end = Math.min(right, rect.right);
    if (start >= end || rect.bottom > bottom + 1) continue;
    const line = lines.get(rect.bottom);
    lines.set(rect.bottom, { left: Math.min(start, line?.left ?? start), right: Math.max(end, line?.right ?? end) });
  }

  const ordered = [...lines].sort(([a], [b]) => a - b);
  const length = ordered.reduce((sum, [, line]) => sum + line.right - line.left, 0);
  let distance = 0;
  overlay.replaceChildren(...ordered.map(([y, line]) => {
    const stroke = document.createElement('span');
    const width = line.right - line.left;
    stroke.style.left = `${line.left - origin.left}px`;
    stroke.style.top = `${y - origin.top - 1}px`;
    stroke.style.width = `${width}px`;
    stroke.style.setProperty('--underline-line-start', String(distance / length));
    stroke.style.setProperty('--underline-line-scale', `${100 * length / width}%`);
    distance += width;
    return stroke;
  }));
  return ordered.length;
}

export function AnimatedTitle({ children, className = 'story-title' }: {
  children?: string;
  className?: 'story-title' | 'menu-link-title';
}) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const title = titleRef.current;
    const overlay = overlayRef.current;
    const parent = title?.parentElement;
    if (!title || !overlay || !parent || !window.CSS?.registerProperty || !overlay.animate) return;

    const card = title.closest<HTMLElement>('.story-card');
    const trigger = card ?? parent;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let hovered = matchMedia('(any-hover: hover)').matches && trigger.matches(':hover');
    let focused = trigger.matches(':focus-visible') || Boolean(card?.querySelector(':focus-visible'));
    let active = false;
    let animation: Animation | undefined;
    let observer: ResizeObserver | undefined;
    const measure = () => layoutUnderline(title, overlay);

    const clear = () => {
      observer?.disconnect();
      observer = undefined;
      document.fonts.removeEventListener('loadingdone', measure);
      animation?.cancel();
      animation = undefined;
      overlay.replaceChildren();
    };

    const update = () => {
      const next = hovered || focused;
      if (next === active) return;
      active = next;

      // Treat the wrapped lines as one continuous length. Erasing advances the
      // start of that length, while drawing advances the end.
      const style = getComputedStyle(overlay);
      let start = Number(style.getPropertyValue('--underline-start'));
      let end = Number(style.getPropertyValue('--underline-end'));
      if (start >= end) start = end = 0;
      animation?.cancel();

      if (!active && (end === 0 || motion.matches)) {
        clear();
        return;
      }

      const lines = active ? measure() : overlay.childElementCount;
      if (active && !observer) {
        observer = new ResizeObserver(measure);
        observer.observe(trigger);
        if (parent !== trigger) observer.observe(parent);
        document.fonts.addEventListener('loadingdone', measure);
      }
      const duration = Math.min(320, 160 + 45 * (lines - 1));
      const travel = active ? Math.max(start, 1 - end) : (end - start) * 0.8;
      const nextAnimation = overlay.animate([
        { '--underline-start': start, '--underline-end': end },
        { '--underline-start': active ? 0 : end, '--underline-end': active ? 1 : end },
      ], {
        duration: motion.matches ? 0 : duration * travel,
        easing: 'cubic-bezier(.25, .15, .65, 1)',
        fill: 'forwards',
      });
      animation = nextAnimation;
      if (!active) nextAnimation.onfinish = () => {
        if (animation === nextAnimation) clear();
      };
    };

    const pointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      hovered = event.type === 'pointerenter';
      update();
    };
    const focus = () => {
      focused = trigger.matches(':focus-visible') || Boolean(card?.querySelector(':focus-visible'));
      update();
    };
    const blur = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && trigger.contains(event.relatedTarget)) return;
      focused = false;
      update();
    };

    title.dataset.sequentialUnderline = '';
    trigger.addEventListener('pointerenter', pointer);
    trigger.addEventListener('pointerleave', pointer);
    trigger.addEventListener('focusin', focus);
    trigger.addEventListener('focusout', blur);
    update();

    return () => {
      trigger.removeEventListener('pointerenter', pointer);
      trigger.removeEventListener('pointerleave', pointer);
      trigger.removeEventListener('focusin', focus);
      trigger.removeEventListener('focusout', blur);
      delete title.dataset.sequentialUnderline;
      clear();
    };
  }, [children]);

  return (
    <span ref={titleRef} className={className}>
      {children}<span ref={overlayRef} className="title-underline" aria-hidden="true" />
    </span>
  );
}
